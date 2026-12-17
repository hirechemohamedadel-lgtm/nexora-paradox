const STORAGE_KEY = "nexora-paradox:v1:genomes";

export class LocalStore {
  constructor(storage = globalThis.localStorage) { this.storage = storage; }
  list() {
    try {
      const parsed = JSON.parse(this.storage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }
  get(id) { return this.list().find(item => item.id === id) ?? null; }
  save(genome) {
    if (!genome?.id) throw new Error("ملف الاختراع غير صالح.");
    const items = this.list();
    const index = items.findIndex(item => item.id === genome.id);
    if (index >= 0) items[index] = genome; else items.unshift(genome);
    this.storage.setItem(STORAGE_KEY, JSON.stringify(items));
    return genome;
  }
  delete(id) {
    const items = this.list().filter(item => item.id !== id);
    this.storage.setItem(STORAGE_KEY, JSON.stringify(items));
    return items.length;
  }
  clear() { this.storage.removeItem(STORAGE_KEY); }
}
