/**
 * v0.1 deterministic workflow coordinator.
 * This is NOT an autonomous scientific AI model yet. It manages explicit,
 * auditable stages and never fabricates experimental evidence.
 */
export class CoreOrchestrator {
  constructor(store) { this.store = store; }
  create(input, createGenome) {
    const genome = createGenome(input);
    this.store.save(genome);
    return genome;
  }
  recordExperiment(id, input, addExperiment) {
    const genome = this.store.get(id);
    if (!genome) throw new Error("لم يتم العثور على الاختراع.");
    const updated = addExperiment(genome, input);
    this.store.save(updated);
    return updated;
  }
  update(id, patch, updateGenome) {
    const genome = this.store.get(id);
    if (!genome) throw new Error("لم يتم العثور على الاختراع.");
    const updated = updateGenome(genome, patch);
    this.store.save(updated);
    return updated;
  }
  summary() {
    const items = this.store.list();
    return {
      total: items.length,
      active: items.filter(x => !["tested", "archived"].includes(x.status)).length,
      experiments: items.reduce((sum, x) => sum + (x.experiments?.length || 0), 0),
      versions: items.reduce((sum, x) => sum + (x.versions?.length || 0), 0)
    };
  }
}
