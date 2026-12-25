import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { TemplateId, type TicketData } from "./piscool/types";
import { DEFAULT_TICKET_DATA, DEFAULT_VISIBILITY } from "./piscool/constants";
import { todayDateString } from "./piscool/format";
import TicketEditor from "./components/TicketEditor";
import TicketList from "./components/TicketList";
import QuickEntry from "./components/QuickEntry";
import BulkConvert from "./components/BulkConvert";
import { vehicleList, type FrequentVehicle } from "./piscool/vehicles";
import AddEntityModal from "./components/AddEntityModal";
import TemplateWrapper from "./components/templates/TemplateWrapper";
import { captureTicketPdf, exportTicket, exportTicketsPdf, type ExportedFile } from "./piscool/export";

export function App() {
  const queryClient = useQueryClient();
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const exportsQuery = useQuery({ queryKey: ["exports"], queryFn: () => api.listExports({}) });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });
  const invalidateExports = () => queryClient.invalidateQueries({ queryKey: ["exports"] });

  const [selectedEntity, setSelectedEntity] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editingTicket, setEditingTicket] = useState<TicketData | null>(null);
  // Converting an empty ticket to net opens a focused screen with only
  // two fields (net value + exit date/time); every other way into the
  // editor is the full editor.
  const [convertingToNet, setConvertingToNet] = useState(false);
  const [quickInitial, setQuickInitial] = useState<TicketData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [exportingTicket, setExportingTicket] = useState<TicketData | null>(null);
  const [exportingTickets, setExportingTickets] = useState<TicketData[] | null>(null);
  const [selectedTicketIds, setSelectedTicketIds] = useState<string[]>([]);
  const [pendingDelete, setPendingDelete] = useState<TicketData | null>(null);
  // تراجع عن آخر حذف: the last deleted ticket is kept (also on this
  // device, so a refresh does not lose it) until it is restored or the
  // owner dismisses it.
  const [lastDeleted, setLastDeleted] = useState<TicketData | null>(() => {
    try {
      const raw = localStorage.getItem("piscool-last-deleted");
      if (!raw) return null;
      const parsed = JSON.parse(raw) as TicketData;
      return parsed && typeof parsed.id === "string" && typeof parsed.ticketNo === "string"
        ? parsed
        : null;
    } catch { return null; }
  });
  const [undoingDelete, setUndoingDelete] = useState(false);
  // تحويل مجموعة فاضي لصافي: the marked empty tickets being converted.
  const [bulkTickets, setBulkTickets] = useState<TicketData[] | null>(null);
  const [notice, setNotice] = useState("");
  const [exportingCopies, setExportingCopies] = useState<TicketData | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    filename: string;
    entities: string[];
    tickets: TicketData[];
  } | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [whatsAppTicket, setWhatsAppTicket] = useState<TicketData | null>(null);
  const [whatsAppPhone, setWhatsAppPhone] = useState("");
  const [whatsAppMessage, setWhatsAppMessage] = useState("");
  const [sharingPdf, setSharingPdf] = useState(false);
  const [sharingTicket, setSharingTicket] = useState<TicketData | null>(null);
  // Night mode for working after dark; remembered on this device, and
  // starts from the device setting. The printed ticket itself always
  // stays white (see theme.css .ticket-sheet).
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("piscool-dark");
      if (saved !== null) return saved === "1";
    } catch { /* storage unavailable */ }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  const toggleDark = () => {
    setDark((prev) => {
      try { localStorage.setItem("piscool-dark", prev ? "0" : "1"); } catch { /* ignore */ }
      return !prev;
    });
  };

  const entities = state.data?.entities ?? [];
  const allTickets = (state.data?.tickets ?? []) as TicketData[];
  const tickets = allTickets.filter((t) => t.entityName === selectedEntity);
  // قائمة أرقام السيارات for this entity: recorded tare per vehicle.
  const savedVehicles = (state.data?.vehicles ?? []).filter(
    (v) => v.entityName === selectedEntity,
  );
  const vehicles = vehicleList(tickets, savedVehicles);

  useEffect(() => {
    if (entities.length > 0 && !entities.includes(selectedEntity)) {
      setSelectedEntity(entities[0] ?? "");
    } else if (entities.length === 0 && selectedEntity) {
      setSelectedEntity("");
    }
  }, [entities, selectedEntity]);

  const saveTicket = useMutation({
    mutationFn: (ticket: TicketData) => api.saveTicket({ ticket }),
    onSuccess: () => {
      setIsCreating(false);
      setEditingTicket(null);
      setConvertingToNet(false);
      setNotice("تم حفظ السند.");
    },
    onError: () => setNotice("تعذّر حفظ السند، جرّب تاني."),
    onSettled: invalidate,
  });

  const addEntity = useMutation({
    mutationFn: (name: string) => api.addEntity({ name }),
    onSuccess: (_data, name) => {
      setSelectedEntity(name);
      setSelectedTicketIds([]);
      setIsModalOpen(false);
    },
    onError: () => setNotice("تعذّرت إضافة الجهة، جرّب تاني."),
    onSettled: invalidate,
  });

  const deleteTicket = useMutation({
    mutationFn: (ticket: TicketData) => api.deleteTicket({ id: ticket.id }),
    onSuccess: (_data, ticket) => {
      setPendingDelete(null);
      setSelectedTicketIds((ids) => ids.filter((selectedId) => selectedId !== ticket.id));
      setLastDeleted(ticket);
      try { localStorage.setItem("piscool-last-deleted", JSON.stringify(ticket)); } catch { /* ignore */ }
      setNotice(`تم حذف سند ${ticket.ticketNo}. لو غلطت، دوس «تراجع عن الحذف» وهيرجع زي ما كان.`);
    },
    onError: () => setNotice("تعذّر حذف السند، جرّب تاني."),
    onSettled: invalidate,
  });

  // Undo the last delete: the kept snapshot goes back through the backup
  // merge, which restores it exactly and never touches the vehicle
  // list's recorded tare.
  const handleUndoDelete = async () => {
    if (!lastDeleted || undoingDelete) return;
    setUndoingDelete(true);
    try {
      await api.restoreBackup({ entities: [], tickets: [lastDeleted] });
      await invalidate();
      setNotice(`رجع سند ${lastDeleted.ticketNo} لسيارة ${lastDeleted.vehicleNo || "-"} زي ما كان قبل الحذف.`);
      setLastDeleted(null);
      try { localStorage.removeItem("piscool-last-deleted"); } catch { /* ignore */ }
    } catch (e) {
      setNotice("تعذّر التراجع عن الحذف: " + (e as Error).message);
    } finally {
      setUndoingDelete(false);
    }
  };

  const dismissUndoDelete = () => {
    setLastDeleted(null);
    try { localStorage.removeItem("piscool-last-deleted"); } catch { /* ignore */ }
  };

  const deleteExport = useMutation({
    mutationFn: (id: string) => api.deleteExport({ id }),
    onSuccess: () => setNotice("تم حذف الملف المصدّر."),
    onError: () => setNotice("تعذّر حذف الملف، جرّب تاني."),
    onSettled: invalidateExports,
  });

  // Saves a copy of the file the app just exported into the app's own
  // storage, so it stays downloadable from «الملفات المصدّرة» below (and
  // reachable by the owner's agent) instead of only downloading once in
  // the browser. Returns false when the copy could not be saved; the
  // browser download already happened either way.
  const saveExportCopy = async (file: ExportedFile, ticketNos: string[]): Promise<boolean> => {
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file.blob);
      });
      // Sent in parts: a multi-ticket PDF is too large for one request.
      const base64 = dataUrl.split(",")[1] ?? "";
      const uploadId = crypto.randomUUID();
      const chunkSize = 600_000;
      const chunkCount = Math.max(1, Math.ceil(base64.length / chunkSize));
      for (let idx = 0; idx < chunkCount; idx++) {
        await api.saveExportChunk({
          uploadId,
          idx,
          data: base64.slice(idx * chunkSize, (idx + 1) * chunkSize),
        });
      }
      await api.finishExport({
        uploadId,
        chunkCount,
        filename: file.filename,
        contentType: file.contentType,
        ticketNos,
      });
      await invalidateExports();
      return true;
    } catch {
      return false;
    }
  };

  const handleEditTicket = (ticketId: string) => {
    const ticketToEdit = tickets.find((t) => t.id === ticketId);
    if (ticketToEdit) {
      setEditingTicket(ticketToEdit);
      setConvertingToNet(false);
      setIsCreating(true);
    }
  };

  // A new ticket inherits the last ticket's settings, clears the car and
  // weights, and bumps the serial by one.
  const buildNewTicket = (): TicketData => {
    let baseData: Omit<TicketData, "id"> = {
      ...DEFAULT_TICKET_DATA,
      fieldVisibility: { ...DEFAULT_VISIBILITY },
    };

    if (tickets.length > 0) {
      const latestTicket = [...tickets].sort((a, b) =>
        b.ticketNo.localeCompare(a.ticketNo, undefined, { numeric: true, sensitivity: "base" }),
      )[0];

      if (latestTicket) {
        const now = new Date();
        const formatForInput = (d: Date) => {
          const pad = (n: number) => n.toString().padStart(2, "0");
          return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        };
        const nowStr = formatForInput(now);

        let newTicketNo = latestTicket.ticketNo;
        const ticketNumMatch = newTicketNo.match(/\d+$/);
        if (ticketNumMatch) {
          const numPart = ticketNumMatch[0];
          const newNum = (parseInt(numPart, 10) + 1).toString();
          newTicketNo = newTicketNo.slice(0, -numPart.length) + newNum.padStart(numPart.length, "0");
        }

        const { id: _latestId, ...latestData } = latestTicket;
        baseData = {
          ...latestData,
          fieldVisibility: { ...DEFAULT_VISIBILITY, ...latestTicket.fieldVisibility },
          ticketNo: newTicketNo,
          // Cars follow each other by two or three minutes: the new ticket
          // starts at the last ticket's entry and exit times, and the
          // «+2 دقيقة» / «+3 دقايق» buttons in the editor step them on.
          entryDate: latestTicket.entryDate || nowStr,
          exitDate: latestTicket.exitDate || nowStr,
          // A new ticket prints today, not the previous ticket's print date.
          printDate: todayDateString(),
          vehicleNo: "",
          trailerNo: "",
          customerName: "",
          item: "",
          grossWeight: 0,
          tareWeight: 0,
          netWeight: 0,
          driverName: "",
        };
      }
    }

    return {
      ...baseData,
      id: crypto.randomUUID(),
      entityName: selectedEntity,
    };
  };

  const handleCreateNew = () => {
    setEditingTicket(buildNewTicket());
    setConvertingToNet(false);
    setIsCreating(true);
  };

  const handleQuickEntry = () => {
    setQuickInitial(buildNewTicket());
  };

  // Duplicate a ticket into the editor: same data, new id, and the next
  // serial after the highest in this entity. Nothing is saved until the
  // copy is edited (autosave) or «حفظ السند» is pressed.
  const handleDuplicateTicket = (ticketId: string) => {
    const original = tickets.find((t) => t.id === ticketId);
    if (!original) return;
    const maxSerial = tickets.reduce((max, t) => {
      const match = t.ticketNo.match(/\d+$/);
      return match ? Math.max(max, parseInt(match[0], 10)) : max;
    }, 0);
    const match = original.ticketNo.match(/\d+$/);
    const nextNo = match
      ? original.ticketNo.slice(0, -match[0].length) +
        (maxSerial + 1).toString().padStart(match[0].length, "0")
      : original.ticketNo;
    setEditingTicket({ ...original, id: crypto.randomUUID(), ticketNo: nextNo });
    setConvertingToNet(false);
    setIsCreating(true);
  };

  // The car came back: convert the same empty ticket to net on a focused
  // screen showing only two fields — the net value and the exit date/time.
  // Nothing is saved until the net is typed (autosave) or «حفظ الصافي» is
  // pressed; the exit time stays as saved, or becomes now when the ticket
  // has none. The second weighing is computed (الفاضي + الصافي), never typed.
  const handleConvertToNet = (ticketId: string) => {
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, "0");
    const nowStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    setEditingTicket({
      ...ticket,
      exitDate: ticket.exitDate || nowStr,
      fieldVisibility: {
        ...DEFAULT_VISIBILITY,
        ...ticket.fieldVisibility,
        tareWeight: true,
        entryDate: true,
        grossWeight: true,
        netWeight: true,
        exitDate: true,
      },
    });
    setConvertingToNet(true);
    setIsCreating(true);
    setNotice(`تحويل سند ${ticket.ticketNo} لصافي: اكتب قيمة الصافي ووقت وتاريخ الخروج بس واحفظ.`);
  };

  // تحويل مجموعة فاضي لصافي مرة واحدة: the marked empty tickets, in
  // serial order, open on one screen for their net values with
  // sequential exit times (+2 / +3 minutes).
  const handleBulkConvert = () => {
    const selected = tickets
      .filter((t) => selectedTicketIds.includes(t.id) && t.fieldVisibility?.netWeight === false)
      .sort((a, b) => a.ticketNo.localeCompare(b.ticketNo, undefined, { numeric: true, sensitivity: "base" }));
    if (selected.length === 0) return;
    setBulkTickets(selected);
  };

  const handleBulkConvertSave = async (converted: TicketData[]) => {
    await api.saveTickets({ tickets: converted });
    await invalidate();
    const convertedIds = new Set(converted.map((t) => t.id));
    setSelectedTicketIds((ids) => ids.filter((id) => !convertedIds.has(id)));
    setBulkTickets(null);
    setNotice(
      `اتحوّلت ${converted.length} سندات فاضي لصافي مرة واحدة (${converted.map((t) => t.ticketNo).join("، ")}) بأوقات خروج متتابعة، وظهرت في قسم صافي.`,
    );
  };

  // Picking a car from قائمة أرقام السيارات opens quick entry with its
  // number and recorded tare (last edit) already filled.
  const handlePickVehicle = (vehicle: FrequentVehicle) => {
    const base = buildNewTicket();
    setQuickInitial({
      ...base,
      vehicleNo: vehicle.vehicleNo,
      tareWeight: vehicle.tareWeight,
      customerName: vehicle.customerName,
      trailerNo: vehicle.trailerNo,
      vehicleType: vehicle.vehicleType || base.vehicleType,
    });
  };

  // Direct printing: one PDF with two pages of the same ticket, the
  // first stamped «أصل» and the second «صورة», ready to print.
  const handleExportCopies = async (ticketId: string) => {
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket || exportingCopies) return;
    setNotice("");
    setExportingCopies(ticket);
    try {
      await document.fonts.ready;
      await new Promise((resolve) => setTimeout(resolve, 150));
      const elements = ["original", "copy"]
        .map((kind) => document.querySelector<HTMLElement>(`[data-copy-kind="${kind}"]`))
        .filter((el): el is HTMLElement => el !== null);
      if (elements.length !== 2) throw new Error("تعذّر تجهيز الأصل والصورة.");
      const filename = `سند-${ticket.ticketNo}-أصل-وصورة.pdf`;
      const file = await exportTicketsPdf(elements, filename);
      const saved = await saveExportCopy(file, [ticket.ticketNo]);
      setNotice(
        saved
          ? `تم تجهيز أصل وصورة سند ${ticket.ticketNo} في ملف PDF واحد (صفحة أصل وصفحة صورة) جاهز للطباعة، واتحفظ في «الملفات المصدّرة» تحت.`
          : `تم تجهيز أصل وصورة سند ${ticket.ticketNo} في ملف PDF واحد جاهز للطباعة، بس ما اتحفظتش نسخة منه في التطبيق.`,
      );
    } catch (e) {
      setNotice("تعذر تجهيز الأصل والصورة: " + (e as Error).message);
    } finally {
      setExportingCopies(null);
    }
  };

  // Send the ticket to the client on WhatsApp: a ready message with the
  // ticket's numbers (فاضي or صافي by the same rule), opened in WhatsApp
  // for the client's number, or the ticket PDF itself through the
  // phone's share sheet. The client's number is remembered on this
  // device per vehicle/customer, so it is typed once.
  const whatsAppSummary = (ticket: TicketData): string => {
    const isEmpty = ticket.fieldVisibility?.netWeight === false;
    const fmtDateTime = (value: string) => {
      if (!value) return "";
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return value;
      return d.toLocaleString("ar-EG", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
      });
    };
    const lines = [
      `${ticket.weighbridgeName || "ميزان بسكول"} — سند وزن رقم ${ticket.ticketNo}`,
      `رقم السيارة: ${ticket.vehicleNo || "-"}`,
    ];
    if (ticket.customerName) lines.push(`العميل: ${ticket.customerName}`);
    lines.push(`الوزن الفاضي: ${ticket.tareWeight.toLocaleString()} كجم`);
    lines.push(`تاريخ ووقت الوزن الفاضي: ${fmtDateTime(ticket.entryDate)}`);
    if (!isEmpty) {
      const gross = ticket.tareWeight > 0 && ticket.netWeight > 0
        ? ticket.tareWeight + ticket.netWeight
        : ticket.grossWeight;
      lines.push(`الوزن التاني (إجمالي): ${gross.toLocaleString()} كجم`);
      lines.push(`الوزن الصافي: ${ticket.netWeight.toLocaleString()} كجم`);
      lines.push(`تاريخ ووقت الوزن التاني: ${fmtDateTime(ticket.exitDate)}`);
    }
    return lines.join("\n");
  };

  const phoneKey = (ticket: TicketData) =>
    `piscool-wa-phone:${ticket.customerName || ticket.vehicleNo}`;

  const handleWhatsApp = (ticketId: string) => {
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    let savedPhone = "";
    try { savedPhone = localStorage.getItem(phoneKey(ticket)) ?? ""; } catch { /* ignore */ }
    setWhatsAppPhone(savedPhone);
    setWhatsAppMessage(whatsAppSummary(ticket));
    setWhatsAppTicket(ticket);
  };

  // Egyptian numbers typed as 01xxxxxxxxx become 20xxxxxxxxxx for wa.me;
  // a number already carrying a country code is used as typed.
  const normalizedPhone = whatsAppPhone
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\D/g, "")
    .replace(/^0/, "20");
  const whatsAppUrl = normalizedPhone.length >= 11
    ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(whatsAppMessage)}`
    : "";

  const rememberPhone = () => {
    if (!whatsAppTicket || !whatsAppPhone.trim()) return;
    try { localStorage.setItem(phoneKey(whatsAppTicket), whatsAppPhone.trim()); } catch { /* ignore */ }
  };

  // Share the ticket PDF file itself (pick WhatsApp in the share sheet).
  // Where file sharing is unavailable, the PDF is saved to «الملفات
  // المصدّرة» and downloaded so it can be attached manually.
  const handleShareTicketPdf = async () => {
    if (!whatsAppTicket || sharingPdf) return;
    rememberPhone();
    setSharingPdf(true);
    setSharingTicket(whatsAppTicket);
    try {
      await document.fonts.ready;
      await new Promise((resolve) => setTimeout(resolve, 150));
      const element = document.getElementById("share-container");
      if (!element) throw new Error("تعذّر تجهيز ملف السند.");
      const file = await captureTicketPdf(element, `سند-${whatsAppTicket.ticketNo}.pdf`);
      const shareFile = new File([file.blob], file.filename, { type: "application/pdf" });
      if (navigator.canShare?.({ files: [shareFile] })) {
        await navigator.share({
          files: [shareFile],
          title: `سند وزن رقم ${whatsAppTicket.ticketNo}`,
          text: whatsAppMessage,
        });
        setNotice(`اتفتحت مشاركة سند ${whatsAppTicket.ticketNo}، اختار واتساب والعميل.`);
      } else {
        const saved = await saveExportCopy(file, [whatsAppTicket.ticketNo]);
        const url = URL.createObjectURL(file.blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setNotice(
          saved
            ? `المشاركة المباشرة مش متاحة على الجهاز ده، فنزّلت ملف سند ${whatsAppTicket.ticketNo} وحفظته في «الملفات المصدّرة» عشان تبعته واتساب بنفسك.`
            : `المشاركة المباشرة مش متاحة على الجهاز ده، فنزّلت ملف سند ${whatsAppTicket.ticketNo} عشان تبعته واتساب بنفسك.`,
        );
      }
      setWhatsAppTicket(null);
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setNotice("تعذّرت مشاركة ملف السند: " + (e as Error).message);
      }
    } finally {
      setSharingTicket(null);
      setSharingPdf(false);
    }
  };

  // Backup: download every entity and ticket as one JSON file; restore
  // merges a backup back in (never deletes), after a confirmation that
  // shows what the file holds.
  const handleDownloadBackup = () => {
    const backup = {
      app: "piscool-weighbridge",
      version: 1,
      exportedAt: new Date().toISOString(),
      entities,
      tickets: allTickets,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `نسخة-احتياطية-سندات-الميزان-${todayDateString()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(`اتنزّلت نسخة احتياطية فيها ${allTickets.length} سند و${entities.length} جهة. احفظ الملف في مكان آمن.`);
  };

  const handlePickBackupFile = async (file: File) => {
    setNotice("");
    try {
      const parsed = JSON.parse(await file.text()) as {
        entities?: unknown;
        tickets?: unknown;
      };
      const backupEntities = Array.isArray(parsed.entities)
        ? parsed.entities.filter((e): e is string => typeof e === "string" && e.trim().length > 0)
        : [];
      const backupTickets = Array.isArray(parsed.tickets)
        ? (parsed.tickets as TicketData[]).filter(
            (t) => t && typeof t.id === "string" && typeof t.ticketNo === "string",
          )
        : [];
      if (backupTickets.length === 0 && backupEntities.length === 0) {
        setNotice("الملف ده مش نسخة احتياطية من التطبيق، أو فاضي. اختار ملف النسخة الاحتياطية الصح.");
        return;
      }
      setPendingRestore({ filename: file.name, entities: backupEntities, tickets: backupTickets });
    } catch {
      setNotice("تعذّرت قراءة الملف. اختار ملف النسخة الاحتياطية اللي نزّلته من التطبيق.");
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore || restoring) return;
    setRestoring(true);
    try {
      const result = await api.restoreBackup({
        entities: pendingRestore.entities,
        tickets: pendingRestore.tickets,
      });
      await invalidate();
      setNotice(
        `تمت الاستعادة: ${result.tickets} سند و${result.entities} جهة اتدمجوا مع الموجود، وما اتحذفش أي سند.`,
      );
      setPendingRestore(null);
    } catch (e) {
      setNotice("تعذّرت الاستعادة: " + (e as Error).message);
    } finally {
      setRestoring(false);
    }
  };

  const handleAutoSave = async (ticket: TicketData) => {
    await api.saveTicket({ ticket });
    await invalidate();
  };

  const handleQuickSave = async (ticket: TicketData) => {
    await api.saveTicket({ ticket });
    await invalidate();
  };

  // Export a whole day (this entity) as one فاضي or صافي PDF, rendered
  // locally from the app templates. فاضي shows only the first weighing and
  // its date/time; صافي shows gross = tare + net, net, and exit date/time.
  // Labels stay fixed; only values are hidden or shown.
  const handleExportDay = async (mode: "empty" | "net", ticketNos: string[]) => {
    setNotice("");
    const selected = ticketNos
      .map((no) => tickets.find((t) => t.ticketNo === no && t.entityName === selectedEntity))
      .filter((t): t is TicketData => Boolean(t))
      .map((t) => ({
        ...t,
        grossWeight: t.tareWeight + t.netWeight,
        fieldVisibility: {
          ...(t.fieldVisibility ?? DEFAULT_VISIBILITY),
          tareWeight: true,
          entryDate: true,
          grossWeight: mode === "net",
          netWeight: mode === "net",
          exitDate: mode === "net",
        },
      }));
    if (selected.length === 0 || exportingTickets) return;
    setExportingTickets(selected);
    try {
      await document.fonts.ready;
      await new Promise((resolve) => setTimeout(resolve, 150));
      const elements = selected
        .map((t) => document.querySelector<HTMLElement>(`[data-export-ticket-id="${t.id}"]`))
        .filter((el): el is HTMLElement => el !== null);
      if (elements.length !== selected.length) throw new Error("تعذّر تجهيز كل السندات للتصدير.");
      const label = mode === "empty" ? "فاضي" : "صافي";
      const firstNo = selected[0]?.ticketNo ?? "";
      const lastNo = selected[selected.length - 1]?.ticketNo ?? "";
      const filename = firstNo !== lastNo ? `سندات-${firstNo}-${lastNo}-${label}.pdf` : `سندات-${firstNo}-${label}.pdf`;
      const file = await exportTicketsPdf(elements, filename);
      await saveExportCopy(file, selected.map((t) => t.ticketNo));
      await invalidateExports();
      setNotice(`تم تصدير ${selected.length} سندات ${label} في ملف ${filename}، واتحفظ في «الملفات المصدّرة» تحت.`);
    } catch (e) {
      setNotice("تعذر تصدير اليوم: " + (e as Error).message);
    } finally {
      setExportingTickets(null);
    }
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingTicket(null);
    setConvertingToNet(false);
  };

  const handleExport = async (ticketId: string, format: "jpg" | "pdf" | "thermal") => {
    const ticketToExport = tickets.find((t) => t.id === ticketId);
    if (!ticketToExport) return;
    setNotice("");
    setExportingTicket({
      ...ticketToExport,
      template: format === "thermal" ? TemplateId.Thermal : ticketToExport.template,
    });
    await new Promise((resolve) => setTimeout(resolve, 100));
    const element = document.getElementById("export-container");
    if (!element) {
      setExportingTicket(null);
      return;
    }
    try {
      const file = await exportTicket(element, ticketToExport.ticketNo, format);
      const saved = await saveExportCopy(file, [ticketToExport.ticketNo]);
      const label =
        format === "jpg" ? "الصورة JPG" : format === "thermal" ? "البون الحراري" : "ملف PDF";
      setNotice(
        saved
          ? `تم تصدير ${label}، واتحفظت نسخة منه في «الملفات المصدّرة» تحت عشان تنزّلها في أي وقت.`
          : `تم تصدير ${label}، بس ما اتحفظتش نسخة منه في التطبيق.`,
      );
    } catch (e) {
      setNotice("تعذر التصدير: " + (e as Error).message);
    }
    setExportingTicket(null);
  };

  const handleToggleTicketSelection = (ticketId: string) => {
    setSelectedTicketIds((ids) =>
      ids.includes(ticketId) ? ids.filter((id) => id !== ticketId) : [...ids, ticketId],
    );
  };

  // Select-all acts on the tickets currently shown (one section, or the
  // search results), leaving selections elsewhere untouched.
  const handleToggleSelectAll = (visibleIds: string[]) => {
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedTicketIds.includes(id));
    setSelectedTicketIds(
      allSelected
        ? selectedTicketIds.filter((id) => !visibleIds.includes(id))
        : [...new Set([...selectedTicketIds, ...visibleIds])],
    );
  };

  // Exports every marked ticket, in ticket-number order, as pages of one PDF.
  // Each ticket is rendered by the app itself with its own saved template and
  // settings, exactly like the single-ticket export.
  const handleExportSelected = async () => {
    const selected = tickets
      .filter((t) => selectedTicketIds.includes(t.id))
      .sort((a, b) => a.ticketNo.localeCompare(b.ticketNo, undefined, { numeric: true, sensitivity: "base" }));
    if (selected.length === 0 || exportingTickets) return;
    setNotice("");
    setExportingTickets(selected);
    try {
      await document.fonts.ready;
      await new Promise((resolve) => setTimeout(resolve, 150));
      const elements = selected
        .map((t) => document.querySelector<HTMLElement>(`[data-export-ticket-id="${t.id}"]`))
        .filter((el): el is HTMLElement => el !== null);
      if (elements.length !== selected.length) {
        throw new Error("تعذّر تجهيز كل السندات المحددة للتصدير.");
      }
      const safeNo = (no: string) => no.replace(/[/\\?%*:|"<>]/g, "-").trim();
      const firstNo = safeNo(selected[0]?.ticketNo ?? "");
      const lastNo = safeNo(selected[selected.length - 1]?.ticketNo ?? "");
      const filename =
        firstNo && lastNo && firstNo !== lastNo
          ? `سندات-${firstNo}-${lastNo}.pdf`
          : firstNo
            ? `سندات-${firstNo}.pdf`
            : "سندات-محددة.pdf";
      const file = await exportTicketsPdf(elements, filename);
      const saved = await saveExportCopy(
        file,
        selected.map((t) => t.ticketNo),
      );
      setNotice(
        saved
          ? `تم تصدير ${selected.length} سندات في ملف PDF واحد، واتحفظت نسخة منه في «الملفات المصدّرة» تحت عشان تنزّلها في أي وقت.`
          : `تم تصدير ${selected.length} سندات في ملف PDF واحد، بس ما اتحفظتش نسخة منه في التطبيق.`,
      );
    } catch (e) {
      setNotice("تعذر التصدير: " + (e as Error).message);
    } finally {
      setExportingTickets(null);
    }
  };

  return (
    <>
      <div className={`bg-slate-100 min-h-screen text-slate-800 ${dark ? "app-dark" : ""}`} dir="rtl" style={{ fontFamily: "Arial, sans-serif" }}>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {state.isPending ? (
            <p className="text-center py-12 text-slate-600">جاري التحميل…</p>
          ) : state.error ? (
            <div className="text-center py-12">
              <p className="mb-4 text-slate-700">تعذّر تحميل السندات.</p>
              <button
                type="button"
                onClick={() => state.refetch()}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : quickInitial ? (
            <QuickEntry
              initialData={quickInitial}
              existingTickets={tickets}
              savedVehicles={savedVehicles}
              onSave={handleQuickSave}
              onClose={() => setQuickInitial(null)}
            />
          ) : bulkTickets ? (
            <BulkConvert
              tickets={bulkTickets}
              onSave={handleBulkConvertSave}
              onClose={() => setBulkTickets(null)}
            />
          ) : isCreating || editingTicket ? (
            <TicketEditor
              key={`${editingTicket?.id ?? "new"}-${convertingToNet ? "convert" : "edit"}`}
              initialData={editingTicket}
              convertToNet={convertingToNet}
              onSave={(ticket) => saveTicket.mutate(ticket)}
              onCancel={handleCancel}
              existingTickets={tickets}
              savedVehicles={savedVehicles}
              onAutoSave={handleAutoSave}
            />
          ) : (
            <>
              <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-slate-900">سندات الميزان</h1>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="اختيار الجهة"
                    value={selectedEntity}
                    onChange={(e) => {
                      setSelectedEntity(e.target.value);
                      setSelectedTicketIds([]);
                    }}
                    className="p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={entities.length === 0}
                  >
                    {entities.length > 0 ? (
                      entities.map((entity) => (
                        <option key={entity} value={entity}>
                          {entity}
                        </option>
                      ))
                    ) : (
                      <option>أضف جهة أولاً</option>
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={toggleDark}
                    aria-pressed={dark}
                    className="min-h-[3rem] px-4 bg-slate-700 text-white text-sm font-bold rounded-md hover:bg-slate-800 transition-colors"
                  >
                    {dark ? "وضع نهاري ☀" : "وضع ليلي 🌙"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="px-3 py-2 bg-slate-700 text-white text-sm rounded-md hover:bg-slate-800 transition-colors"
                  >
                    إضافة جهة
                  </button>
                </div>
              </div>
              {notice && (
                <p role="status" className="mb-4 text-sm text-slate-700 bg-white border border-slate-200 rounded-md px-4 py-2">
                  {notice}
                </p>
              )}
              {lastDeleted && (
                <div className="mb-4 flex flex-wrap items-center gap-3 bg-amber-50 border border-amber-300 rounded-md px-4 py-3 text-sm text-amber-900">
                  <span>
                    آخر سند اتحذف: سند {lastDeleted.ticketNo} لسيارة {lastDeleted.vehicleNo || "-"}.
                  </span>
                  <button
                    type="button"
                    onClick={handleUndoDelete}
                    disabled={undoingDelete}
                    className="min-h-[2.75rem] px-4 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {undoingDelete ? "جاري الاسترجاع…" : "تراجع عن الحذف"}
                  </button>
                  <button
                    type="button"
                    onClick={dismissUndoDelete}
                    className="min-h-[2.75rem] px-4 bg-white border border-slate-300 text-slate-800 rounded-md hover:bg-slate-100"
                    aria-label="إخفاء تراجع عن الحذف"
                  >
                    خلاص، سيبه محذوف
                  </button>
                </div>
              )}
              {pendingDelete && (
                <div className="mb-4 flex flex-wrap items-center gap-3 bg-red-50 border border-red-200 rounded-md px-4 py-3 text-sm text-red-800">
                  <span>هل أنت متأكد من حذف هذا السند؟</span>
                  <button
                    type="button"
                    onClick={() => deleteTicket.mutate(pendingDelete)}
                    disabled={deleteTicket.isPending}
                    className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    نعم، احذف
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(null)}
                    className="px-3 py-1 bg-white border border-slate-300 text-slate-800 rounded-md hover:bg-slate-100"
                  >
                    إلغاء الحذف
                  </button>
                </div>
              )}
              <TicketList
                tickets={tickets}
                onEdit={handleEditTicket}
                onDuplicate={handleDuplicateTicket}
                onConvertToNet={handleConvertToNet}
                onBulkConvertToNet={handleBulkConvert}
                onExportCopies={handleExportCopies}
                onWhatsApp={handleWhatsApp}
                onDelete={(id) => setPendingDelete(tickets.find((t) => t.id === id) ?? null)}
                onAddNew={handleCreateNew}
                onQuickEntry={handleQuickEntry}
                onExportDay={handleExportDay}
                onExportJPG={(id) => handleExport(id, "jpg")}
                onExportPDF={(id) => handleExport(id, "pdf")}
                onExportThermal={(id) => handleExport(id, "thermal")}
                selectedTicketIds={selectedTicketIds}
                onToggleTicketSelection={handleToggleTicketSelection}
                onToggleSelectAll={handleToggleSelectAll}
                onExportSelectedPDF={handleExportSelected}
                isExportingSelected={exportingTickets !== null}
                isEntitySelected={!!selectedEntity}
              />
              <section className="bg-white p-6 rounded-lg shadow-md mt-6" aria-label="قائمة أرقام السيارات">
                <h2 className="text-xl font-semibold text-black mb-2">قائمة أرقام السيارات</h2>
                <p className="text-sm text-slate-600 mb-4">
                  كل عربية والفاضي المسجل لها. لو عدّلت الفاضي في أي سند وحفظت، القائمة بتثبت
                  على آخر تعديل. دوس «سند جديد» جنب العربية وهيتفتح الإدخال السريع برقمها
                  وفاضيها جاهزين.
                </p>
                {vehicles.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    لسه ما فيش عربيات مسجلة للجهة دي. أول سند تحفظه برقم عربية وفاضي، العربية
                    هتظهر هنا بفاضيها.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {vehicles.map((vehicle) => (
                      <li key={vehicle.vehicleNo} className="py-3 flex flex-wrap items-center gap-3 text-black">
                        <div className="flex-1 min-w-48">
                          <p className="font-bold">
                            سيارة {vehicle.vehicleNo}
                            {vehicle.customerName ? <span className="font-medium text-slate-600"> · {vehicle.customerName}</span> : null}
                          </p>
                          <p className="text-sm text-slate-600">
                            الفاضي المسجل:{" "}
                            <span className="font-bold text-slate-900">
                              {vehicle.tareWeight > 0 ? `${vehicle.tareWeight.toLocaleString()} كجم` : "مش مسجل"}
                            </span>
                            {vehicle.count > 0 ? ` · ${vehicle.count} ${vehicle.count === 1 ? "سند" : "سندات"}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handlePickVehicle(vehicle)}
                          className="min-h-[2.75rem] px-4 bg-blue-600 text-white text-sm font-bold rounded-md hover:bg-blue-700"
                          aria-label={`سند جديد لسيارة ${vehicle.vehicleNo} بالفاضي المسجل ${vehicle.tareWeight.toLocaleString()} كجم`}
                        >
                          سند جديد
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="bg-white p-6 rounded-lg shadow-md mt-6" aria-label="النسخة الاحتياطية">
                <h2 className="text-xl font-semibold text-black mb-2">النسخة الاحتياطية</h2>
                <p className="text-sm text-slate-600 mb-4">
                  نزّل كل السندات والجهات في ملف واحد واحفظه عندك. الاستعادة بتدمج الملف مع
                  الموجود (الجديد بيتضاف واللي بنفس الرقم بيتحدّث) ومش بتحذف أي سند.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="min-h-[3rem] px-5 bg-slate-700 text-white font-bold rounded-md hover:bg-slate-800 transition-colors"
                  >
                    تنزيل نسخة احتياطية ({allTickets.length} سند)
                  </button>
                  <label className="min-h-[3rem] px-5 inline-flex items-center bg-white border-2 border-slate-300 text-slate-800 font-bold rounded-md hover:border-blue-400 cursor-pointer">
                    استعادة من ملف…
                    <input
                      type="file"
                      accept="application/json,.json"
                      aria-label="اختيار ملف النسخة الاحتياطية للاستعادة"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) void handlePickBackupFile(file);
                      }}
                    />
                  </label>
                </div>
                {pendingRestore && (
                  <div className="mt-4 flex flex-wrap items-center gap-3 bg-amber-50 border border-amber-300 rounded-md px-4 py-3 text-sm text-amber-900">
                    <span>
                      الملف «{pendingRestore.filename}» فيه {pendingRestore.tickets.length} سند
                      و{pendingRestore.entities.length} جهة. الاستعادة هتدمجهم مع الموجود ومش
                      هتحذف حاجة. أكّد؟
                    </span>
                    <button
                      type="button"
                      onClick={handleConfirmRestore}
                      disabled={restoring}
                      className="min-h-[2.75rem] px-4 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                      {restoring ? "جاري الاستعادة…" : "نعم، استعيد"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingRestore(null)}
                      className="min-h-[2.75rem] px-4 bg-white border border-slate-300 text-slate-800 rounded-md hover:bg-slate-100"
                    >
                      إلغاء
                    </button>
                  </div>
                )}
              </section>
              <section className="bg-white p-6 rounded-lg shadow-md mt-6" aria-label="الملفات المصدّرة">
                <h2 className="text-xl font-semibold text-black mb-2">الملفات المصدّرة</h2>
                <p className="text-sm text-slate-600 mb-4">
                  كل ملف تصدّره من التطبيق بيتحفظ هنا، دوس «تنزيل» عشان تنزّله تاني في أي وقت.
                  التطبيق بيحتفظ بآخر 30 ملف مصدّر، والأقدم من كده بيتمسح لوحده.
                </p>
                {exportsQuery.isPending ? (
                  <p className="text-sm text-slate-600">جاري تحميل الملفات…</p>
                ) : exportsQuery.error ? (
                  <p className="text-sm text-slate-600">تعذّر تحميل الملفات المصدّرة.</p>
                ) : (exportsQuery.data?.exports.length ?? 0) === 0 ? (
                  <p className="text-sm text-slate-600">
                    لسه ما فيش ملفات مصدّرة. علّم على السندات ودوس «تصدير المحدد PDF واحد» وهتلاقي الملف هنا.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {exportsQuery.data?.exports.map((file) => (
                      <li key={file.id} className="py-3 flex flex-wrap items-center gap-3 text-black">
                        <div className="flex-1 min-w-48">
                          <p className="font-medium break-all">{file.filename}</p>
                          <p className="text-sm text-slate-600">
                            {file.ticketNos.length > 0
                              ? `سندات: ${file.ticketNos.join("، ")} · `
                              : ""}
                            {(file.size / 1024).toLocaleString("ar-EG", { maximumFractionDigits: 0 })} كيلوبايت ·{" "}
                            {new Date(file.createdAtMs).toLocaleString("ar-EG")}
                          </p>
                        </div>
                        <a
                          href={file.url}
                          download={file.filename}
                          className="px-4 py-2 bg-purple-600 text-white text-sm rounded-md hover:bg-purple-700"
                          aria-label={`تنزيل ${file.filename}`}
                        >
                          تنزيل
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteExport.mutate(file.id)}
                          disabled={deleteExport.isPending}
                          className="px-3 py-2 bg-red-50 text-red-700 text-sm rounded-md hover:bg-red-100"
                          aria-label={`حذف ${file.filename}`}
                        >
                          حذف
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </main>
      </div>
      <div className={dark ? "app-dark" : undefined}>
        <AddEntityModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAddEntity={(name) => addEntity.mutate(name)}
        />
      </div>
      {whatsAppTicket && (
        <div
          className={`fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-3 ${dark ? "app-dark" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={`إرسال سند ${whatsAppTicket.ticketNo} واتساب للعميل`}
          onClick={() => setWhatsAppTicket(null)}
        >
          <div
            className="bg-white rounded-lg shadow-xl w-full max-w-md p-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-black mb-1">
              إرسال سند {whatsAppTicket.ticketNo} واتساب
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              سيارة {whatsAppTicket.vehicleNo || "-"}
              {whatsAppTicket.customerName ? ` · ${whatsAppTicket.customerName}` : ""} — الرقم
              بيتحفظ على الجهاز ده للعميل ده، فتكتبه مرة واحدة بس.
            </p>
            <label htmlFor="whatsapp-phone" className="block text-sm font-medium text-slate-600 mb-1">
              رقم واتساب العميل
            </label>
            <input
              id="whatsapp-phone"
              value={whatsAppPhone}
              onChange={(e) => setWhatsAppPhone(e.target.value)}
              inputMode="tel"
              placeholder="01xxxxxxxxx"
              aria-label="رقم واتساب العميل"
              className="w-full min-h-[3.25rem] px-3 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-green-500 text-lg"
            />
            <label htmlFor="whatsapp-message" className="block text-sm font-medium text-slate-600 mt-4 mb-1">
              نص الرسالة
            </label>
            <textarea
              id="whatsapp-message"
              value={whatsAppMessage}
              onChange={(e) => setWhatsAppMessage(e.target.value)}
              rows={7}
              aria-label="نص رسالة واتساب"
              className="w-full px-3 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-green-500"
            />
            <div className="flex flex-col gap-2 mt-4">
              {whatsAppUrl ? (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => { rememberPhone(); setWhatsAppTicket(null); }}
                  className="min-h-[3.25rem] inline-flex items-center justify-center px-5 bg-green-600 text-white text-base font-bold rounded-md hover:bg-green-700"
                >
                  فتح واتساب وإرسال الرسالة
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="min-h-[3.25rem] px-5 bg-slate-400 text-white text-base font-bold rounded-md cursor-not-allowed"
                >
                  اكتب رقم العميل الأول
                </button>
              )}
              <button
                type="button"
                onClick={handleShareTicketPdf}
                disabled={sharingPdf}
                className="min-h-[3.25rem] px-5 bg-slate-700 text-white text-base font-bold rounded-md hover:bg-slate-800 disabled:opacity-50"
              >
                {sharingPdf ? "جاري تجهيز ملف السند…" : "مشاركة ملف السند PDF (اختار واتساب)"}
              </button>
              <button
                type="button"
                onClick={() => setWhatsAppTicket(null)}
                className="min-h-[3rem] px-5 bg-slate-200 text-slate-800 font-bold rounded-md hover:bg-slate-300"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
      {sharingTicket && (
        <div
          style={{
            position: "absolute",
            left: "-9999px",
            top: "-9999px",
            width: sharingTicket.template === TemplateId.Thermal ? "320px" : "800px",
            padding: sharingTicket.template === TemplateId.Thermal ? "0" : "1rem",
          }}
          aria-hidden="true"
        >
          <div id="share-container" className="bg-white" style={{ fontFamily: "Arial, sans-serif" }}>
            <TemplateWrapper data={sharingTicket} templateId={sharingTicket.template} />
          </div>
        </div>
      )}
      {exportingTicket && (
        <div
          style={{
            position: "absolute",
            left: "-9999px",
            top: "-9999px",
            width: exportingTicket.template === TemplateId.Thermal ? "320px" : "800px",
            padding: exportingTicket.template === TemplateId.Thermal ? "0" : "1rem",
          }}
        >
          <div id="export-container" className="bg-white" style={{ fontFamily: "Arial, sans-serif" }}>
            <TemplateWrapper data={exportingTicket} templateId={exportingTicket.template} />
          </div>
        </div>
      )}
      {exportingCopies && (
        <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }} aria-hidden="true">
          {([
            { kind: "original", label: "أصل", color: "#1d4ed8" },
            { kind: "copy", label: "صورة", color: "#b91c1c" },
          ] as const).map(({ kind, label, color }) => (
            <div
              key={kind}
              style={{
                width: exportingCopies.template === TemplateId.Thermal ? "320px" : "800px",
                padding: exportingCopies.template === TemplateId.Thermal ? "0" : "1rem",
              }}
            >
              <div
                data-copy-kind={kind}
                className="bg-white"
                style={{ fontFamily: "Arial, sans-serif", position: "relative" }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "10px",
                    left: "10px",
                    zIndex: 10,
                    border: `4px solid ${color}`,
                    color,
                    backgroundColor: "#ffffff",
                    borderRadius: "8px",
                    padding: "2px 18px",
                    fontSize: "34px",
                    fontWeight: 800,
                    lineHeight: 1.3,
                    transform: "rotate(-6deg)",
                  }}
                >
                  {label}
                </div>
                <TemplateWrapper data={exportingCopies} templateId={exportingCopies.template} />
              </div>
            </div>
          ))}
        </div>
      )}
      {exportingTickets && (
        <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }} aria-hidden="true">
          {exportingTickets.map((ticket) => (
            <div
              key={ticket.id}
              style={{
                width: ticket.template === TemplateId.Thermal ? "320px" : "800px",
                padding: ticket.template === TemplateId.Thermal ? "0" : "1rem",
              }}
            >
              <div
                data-export-ticket-id={ticket.id}
                className="bg-white"
                style={{ fontFamily: "Arial, sans-serif" }}
              >
                <TemplateWrapper data={ticket} templateId={ticket.template} />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
