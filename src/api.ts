// Local-only data layer for the standalone / Android build.
// No Firebase, no server, no account: tickets, entities, the vehicle
// registry and exported files live in this device's localStorage.
import type { TicketData } from "./piscool/types";

export interface VehicleRecord {
  entityName: string; vehicleNo: string; tareWeight: number;
  customerName: string; trailerNo: string; vehicleType: string; updatedAtMs: number;
}
interface ExportRecord {
  id: string; filename: string; contentType: string; size: number;
  ticketNos: string[]; createdAtMs: number; dataUrl: string;
}
interface Store { entities: string[]; tickets: TicketData[]; vehicles: VehicleRecord[]; exports: ExportRecord[]; }
const KEY = "piscool-standalone-v1";
const empty: Store = { entities: [], tickets: [], vehicles: [], exports: [] };
function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(empty);
    const p = JSON.parse(raw) as Partial<Store>;
    return { entities: p.entities ?? [], tickets: p.tickets ?? [], vehicles: p.vehicles ?? [], exports: p.exports ?? [] };
  } catch { return structuredClone(empty); }
}
function save(store: Store) { localStorage.setItem(KEY, JSON.stringify(store)); }
const vehicleKeyOf = (v: string) => v.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[\s-]/g, "").toLowerCase();
// Vehicle registry sticks to the last tare edit; other edits never re-stamp.
function upsertTicket(store: Store, ticket: TicketData) {
  const idx = store.tickets.findIndex((t) => t.id === ticket.id);
  const previous = idx >= 0 ? store.tickets[idx] : null;
  if (idx >= 0) store.tickets[idx] = ticket; else store.tickets.push(ticket);
  const entity = ticket.entityName.trim();
  if (entity && !store.entities.includes(entity)) store.entities.push(entity);
  const vehicleNo = ticket.vehicleNo.trim();
  const tareChanged = !previous || vehicleKeyOf(previous.vehicleNo.trim()) !== vehicleKeyOf(vehicleNo) || previous.tareWeight !== ticket.tareWeight || previous.entityName !== ticket.entityName;
  if (vehicleNo && ticket.tareWeight > 0 && tareChanged) {
    const rec: VehicleRecord = { entityName: ticket.entityName, vehicleNo, tareWeight: ticket.tareWeight, customerName: ticket.customerName, trailerNo: ticket.trailerNo, vehicleType: ticket.vehicleType, updatedAtMs: Date.now() };
    const vi = store.vehicles.findIndex((v) => v.entityName === rec.entityName && vehicleKeyOf(v.vehicleNo) === vehicleKeyOf(vehicleNo));
    if (vi >= 0) store.vehicles[vi] = rec; else store.vehicles.push(rec);
  }
}
const uploads = new Map<string, Map<number, string>>();
export const api = {
  async getState(_args: Record<string, never>) {
    const s = load();
    return { entities: s.entities, tickets: s.tickets, vehicles: [...s.vehicles].sort((a, b) => b.updatedAtMs - a.updatedAtMs) };
  },
  async addEntity(args: { name: string }) {
    const s = load(); const name = args.name.trim();
    if (name && !s.entities.includes(name)) s.entities.push(name);
    save(s); return { ok: true };
  },
  async saveTicket(args: { ticket: TicketData }) { const s = load(); upsertTicket(s, args.ticket); save(s); return { ok: true }; },
  async saveTickets(args: { tickets: TicketData[] }) { const s = load(); for (const t of args.tickets) upsertTicket(s, t); save(s); return { ok: true, count: args.tickets.length }; },
  async deleteTicket(args: { id: string }) { const s = load(); s.tickets = s.tickets.filter((t) => t.id !== args.id); save(s); return { ok: true }; },
  async restoreBackup(args: { entities: string[]; tickets: TicketData[] }) {
    const s = load();
    for (const name of args.entities) { const n = name.trim(); if (n && !s.entities.includes(n)) s.entities.push(n); }
    for (const ticket of args.tickets) {
      const idx = s.tickets.findIndex((t) => t.id === ticket.id);
      if (idx >= 0) s.tickets[idx] = ticket; else s.tickets.push(ticket);
      const e = ticket.entityName.trim(); if (e && !s.entities.includes(e)) s.entities.push(e);
    }
    save(s); return { entities: args.entities.length, tickets: args.tickets.length };
  },
  async saveExportChunk(args: { uploadId: string; idx: number; data: string }) {
    let parts = uploads.get(args.uploadId);
    if (!parts) { parts = new Map(); uploads.set(args.uploadId, parts); }
    parts.set(args.idx, args.data); return { ok: true };
  },
  async finishExport(args: { uploadId: string; chunkCount: number; filename: string; contentType: "application/pdf" | "image/jpeg"; ticketNos: string[] }) {
    const parts = uploads.get(args.uploadId);
    if (!parts || parts.size !== args.chunkCount) throw new Error("الملف ما وصلش كامل، جرّب التصدير تاني.");
    let base64 = "";
    for (let i = 0; i < args.chunkCount; i++) { const part = parts.get(i); if (part === undefined) throw new Error("الملف ما وصلش كامل، جرّب التصدير تاني."); base64 += part; }
    uploads.delete(args.uploadId);
    const dataUrl = `data:${args.contentType};base64,${base64}`;
    const size = Math.floor((base64.length * 3) / 4);
    const s = load();
    const record: ExportRecord = { id: crypto.randomUUID(), filename: args.filename, contentType: args.contentType, size, ticketNos: args.ticketNos, createdAtMs: Date.now(), dataUrl };
    s.exports = [record, ...s.exports].slice(0, 30);
    try { save(s); } catch { s.exports = [record]; save(s); }
    return { id: record.id, filename: record.filename, url: dataUrl, size };
  },
  async listExports(_args: Record<string, never>) {
    const s = load();
    return { exports: s.exports.map((e) => ({ id: e.id, filename: e.filename, contentType: e.contentType, size: e.size, ticketNos: e.ticketNos, createdAtMs: e.createdAtMs, url: e.dataUrl })) };
  },
  async deleteExport(args: { id: string }) { const s = load(); s.exports = s.exports.filter((e) => e.id !== args.id); save(s); return { ok: true }; },
};
