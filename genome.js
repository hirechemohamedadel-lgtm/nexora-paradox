export const SCHEMA_VERSION = 1;
export const STATUSES = ["idea", "hypothesis", "prototype", "tested", "archived"];

export function createGenome({ title, problem, domain = "أخرى", stage = "idea", constraints = "" }) {
  const cleanTitle = String(title ?? "").trim();
  const cleanProblem = String(problem ?? "").trim();
  if (!cleanTitle) throw new Error("اسم الاختراع مطلوب.");
  if (!cleanProblem) throw new Error("وصف المشكلة مطلوب.");
  const now = new Date().toISOString();
  return {
    id: makeId(), schemaVersion: SCHEMA_VERSION, title: cleanTitle,
    problem: cleanProblem, domain, constraints: String(constraints ?? "").trim(),
    status: STATUSES.includes(stage) ? stage : "idea",
    hypothesis: "", mechanism: "", components: [], priorArt: [],
    experiments: [], versions: [{ version: 1, note: "إنشاء ملف الاختراع", snapshot: { title: cleanTitle, problem: cleanProblem }, createdAt: now }],
    createdAt: now, updatedAt: now
  };
}

export function addExperiment(genome, { title, method, result, outcome = "unverified" }) {
  if (!String(title ?? "").trim()) throw new Error("عنوان التجربة مطلوب.");
  const allowed = ["unverified", "passed", "failed", "inconclusive"];
  const experiment = {
    id: makeId(), title: String(title).trim(), method: String(method ?? "").trim(),
    result: String(result ?? "").trim(), outcome: allowed.includes(outcome) ? outcome : "unverified",
    createdAt: new Date().toISOString()
  };
  return { ...genome, experiments: [...genome.experiments, experiment], updatedAt: experiment.createdAt };
}

export function addVersion(genome, note) {
  const now = new Date().toISOString();
  const version = {
    version: genome.versions.length + 1,
    note: String(note ?? "تحديث التصميم").trim(),
    snapshot: { title: genome.title, problem: genome.problem, hypothesis: genome.hypothesis, mechanism: genome.mechanism, components: [...genome.components] },
    createdAt: now
  };
  return { ...genome, versions: [...genome.versions, version], updatedAt: now };
}

export function updateGenome(genome, patch, versionNote = "تحديث ملف الاختراع") {
  const allowed = ["title", "problem", "domain", "constraints", "status", "hypothesis", "mechanism", "components", "priorArt"];
  const safePatch = {};
  for (const key of allowed) if (Object.hasOwn(patch, key)) safePatch[key] = patch[key];
  const updated = { ...genome, ...safePatch, updatedAt: new Date().toISOString() };
  return addVersion(updated, versionNote);
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `nx-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}
