import type { SavedVehicle, TicketData } from "./types";

// قائمة أرقام السيارات: every vehicle number with its recorded empty
// weight (الفاضي). The server registry is the source of truth — saving a
// ticket whose vehicle or tare changed re-stamps that vehicle's tare, so
// the list sticks to the last edit. Vehicles that only exist on old
// tickets (saved before the registry) still show, with the tare of their
// latest ticket, until their next save stamps them into the registry.
// Picking a vehicle fills its number and recorded tare instead of typing.
export interface FrequentVehicle {
  vehicleNo: string;
  count: number;
  tareWeight: number;
  customerName: string;
  trailerNo: string;
  vehicleType: string;
}

export const normalizeVehicleNo = (value: string) =>
  value
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[\s-]/g, "")
    .toLowerCase();

const serialOf = (t: TicketData) => {
  const match = t.ticketNo.match(/\d+$/);
  return match ? parseInt(match[0], 10) : 0;
};

export function vehicleList(
  tickets: TicketData[],
  savedVehicles: SavedVehicle[] = [],
  limit = 60,
): FrequentVehicle[] {
  const byVehicle = new Map<
    string,
    { latest: TicketData | null; count: number; saved: SavedVehicle | null }
  >();
  for (const ticket of tickets) {
    const vehicleNo = ticket.vehicleNo.trim();
    if (!vehicleNo) continue;
    const key = normalizeVehicleNo(vehicleNo);
    const existing = byVehicle.get(key);
    if (!existing) {
      byVehicle.set(key, { latest: ticket, count: 1, saved: null });
      continue;
    }
    existing.count += 1;
    // Latest = highest serial (numeric), falling back to entry date.
    if (
      existing.latest === null ||
      serialOf(ticket) > serialOf(existing.latest) ||
      (serialOf(ticket) === serialOf(existing.latest) &&
        (ticket.entryDate || "") > (existing.latest.entryDate || ""))
    ) {
      existing.latest = ticket;
    }
  }
  // The registry wins over the latest ticket: it holds the last edit,
  // which may be an older ticket whose tare was corrected afterwards.
  for (const saved of savedVehicles) {
    const key = normalizeVehicleNo(saved.vehicleNo.trim());
    if (!key) continue;
    const existing = byVehicle.get(key);
    if (existing) {
      existing.saved = saved;
    } else {
      byVehicle.set(key, { latest: null, count: 0, saved });
    }
  }
  return [...byVehicle.values()]
    .sort(
      (a, b) =>
        b.count - a.count ||
        (b.saved?.updatedAtMs ?? 0) - (a.saved?.updatedAtMs ?? 0) ||
        (b.latest?.entryDate || "").localeCompare(a.latest?.entryDate || ""),
    )
    .slice(0, limit)
    .map(({ latest, count, saved }) => ({
      vehicleNo: (saved?.vehicleNo ?? latest?.vehicleNo ?? "").trim(),
      count,
      tareWeight: saved?.tareWeight ?? latest?.tareWeight ?? 0,
      customerName: saved?.customerName || latest?.customerName || "",
      trailerNo: saved?.trailerNo || latest?.trailerNo || "",
      vehicleType: saved?.vehicleType || latest?.vehicleType || "",
    }));
}

// Backwards-compatible name for the frequent-vehicle pickers.
export function frequentVehicles(
  tickets: TicketData[],
  savedVehicles: SavedVehicle[] = [],
  limit = 12,
): FrequentVehicle[] {
  return vehicleList(tickets, savedVehicles, limit);
}
