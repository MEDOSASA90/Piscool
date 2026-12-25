// Export from the app itself, matching the original app's output:
// JPG at scale 3, thermal bon at scale 2, and A4 portrait PDF pages with
// each ticket fitted to the page width with 10mm margins. A multi-ticket
// export captures every selected ticket exactly as the app renders it
// (its own template and saved settings) and combines the pages into one PDF.
import { toJpeg } from "html-to-image";

interface CapturedTicket {
  dataUrl: string;
  width: number;
  height: number;
}

async function captureTicket(element: HTMLElement, pixelRatio: number): Promise<CapturedTicket> {
  const dataUrl = await toJpeg(element, {
    quality: 1.0,
    pixelRatio,
    backgroundColor: "#ffffff",
  });
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = dataUrl;
  });
  return { dataUrl, width: img.naturalWidth, height: img.naturalHeight };
}

// In the Android app a native bridge saves the file to Downloads; in a
// browser a normal anchor download is used.
declare global {
  interface Window {
    AndroidBridge?: {
      saveFile: (filename: string, base64: string, mime: string) => void;
      shareFile?: (filename: string, base64: string, mime: string, text: string) => boolean;
    };
  }
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  for (let i = 0; i < buf.length; i += 0x8000) {
    binary += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

// In the Android app the WebView has no navigator.share, so the file goes
// through the native bridge, which opens the real Android share sheet with
// the file attached (WhatsApp can be picked there). Returns false outside
// the app or when no app can receive the file, so the caller can fall back.
export async function shareFileNative(blob: Blob, filename: string, text: string): Promise<boolean> {
  const bridge = window.AndroidBridge;
  if (!bridge?.shareFile) return false;
  try {
    return bridge.shareFile(filename, await blobToBase64(blob), blob.type || "application/octet-stream", text);
  } catch {
    return false;
  }
}

export async function downloadBlob(blob: Blob, filename: string) {
  if (window.AndroidBridge) {
    window.AndroidBridge.saveFile(filename, await blobToBase64(blob), blob.type || "application/octet-stream");
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface ExportedFile {
  blob: Blob;
  filename: string;
  contentType: "application/pdf" | "image/jpeg";
}

export async function exportTicket(
  element: HTMLElement,
  ticketNo: string,
  format: "jpg" | "pdf" | "thermal",
): Promise<ExportedFile> {
  const captured = await captureTicket(element, format === "thermal" ? 2 : 3);

  if (format === "jpg" || format === "thermal") {
    const filename = format === "thermal" ? `بون-${ticketNo}.jpg` : `سند-${ticketNo}.jpg`;
    const blob = new Blob([jpegBytes(captured.dataUrl) as BlobPart], { type: "image/jpeg" });
    await downloadBlob(blob, filename);
    return {
      blob,
      filename,
      contentType: "image/jpeg",
    };
  }

  const pdf = jpegsToPdf([captured]);
  const filename = `سند-${ticketNo}.pdf`;
  await downloadBlob(pdf, filename);
  return { blob: pdf, filename, contentType: "application/pdf" };
}

// Captures one ticket as a PDF without downloading it, for sharing the
// file itself (e.g. to WhatsApp through the phone's share sheet).
export async function captureTicketPdf(element: HTMLElement, filename: string): Promise<ExportedFile> {
  const captured = await captureTicket(element, 3);
  return { blob: jpegsToPdf([captured]), filename, contentType: "application/pdf" };
}

// Captures each selected ticket from the app's own rendering, in the order
// given, as pages of a single combined PDF file (no download), so it can
// be shared directly (e.g. WhatsApp) exactly like a single ticket.
export async function captureTicketsPdf(elements: HTMLElement[], filename: string): Promise<ExportedFile> {
  if (elements.length === 0) {
    throw new Error("لا توجد سندات محددة للتصدير.");
  }
  const captured: CapturedTicket[] = [];
  for (const element of elements) {
    captured.push(await captureTicket(element, 3));
  }
  return { blob: jpegsToPdf(captured), filename, contentType: "application/pdf" };
}

export async function exportTicketsPdf(elements: HTMLElement[], filename: string): Promise<ExportedFile> {
  const file = await captureTicketsPdf(elements, filename);
  await downloadBlob(file.blob, filename);
  return file;
}

function jpegBytes(jpegDataUrl: string): Uint8Array {
  const base64 = jpegDataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const jpeg = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) jpeg[i] = binary.charCodeAt(i);
  return jpeg;
}

// Minimal multi-page PDF wrapping JPEGs, A4 portrait, each image fitted to
// the page width with 10mm margins (same layout as the original jsPDF export).
function jpegsToPdf(images: CapturedTicket[]): Blob {
  const pageW = 595.28;
  const pageH = 841.89;
  const margin = 28.35; // 10mm
  const maxW = pageW - margin * 2;
  const maxH = pageH - margin * 2;

  // Object layout: 1 = catalog, 2 = pages, then per page i:
  // page = 3 + i*3, image = 4 + i*3, content = 5 + i*3.
  const pageId = (i: number) => 3 + i * 3;
  const imageId = (i: number) => 4 + i * 3;
  const contentId = (i: number) => 5 + i * 3;
  const objectCount = 2 + images.length * 3;

  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (data: Uint8Array | string) => {
    const bytes = typeof data === "string" ? enc.encode(data) : data;
    parts.push(bytes);
    length += bytes.length;
  };
  const obj = (n: number, body: string) => {
    offsets[n] = length;
    push(`${n} 0 obj\n${body}\nendobj\n`);
  };

  push("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  const kids = images.map((_, i) => `${pageId(i)} 0 R`).join(" ");
  obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${images.length} >>`);

  images.forEach((image, i) => {
    const ratio = image.width / image.height;
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    const x = (pageW - w) / 2;
    const y = pageH - margin - h;

    obj(
      pageId(i),
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im1 ${imageId(i)} 0 R >> >> /Contents ${contentId(i)} 0 R >>`,
    );
    const jpeg = jpegBytes(image.dataUrl);
    offsets[imageId(i)] = length;
    push(
      `${imageId(i)} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    );
    push(jpeg);
    push("\nendstream\nendobj\n");
    const content = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im1 Do Q`;
    obj(contentId(i), `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });

  const xrefPos = length;
  let xref = `xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objectCount; i++) xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  push(xref);
  push(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}
