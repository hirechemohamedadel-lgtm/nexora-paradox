import test from "node:test";
import assert from "node:assert/strict";
import { createGenome, addExperiment, addVersion, updateGenome } from "../src/genome.js";

test("createGenome creates required invention fields", () => {
  const g = createGenome({title:"اختبار", problem:"مشكلة"});
  assert.equal(g.title, "اختبار");
  assert.equal(g.problem, "مشكلة");
  assert.equal(g.versions.length, 1);
  assert.equal(g.experiments.length, 0);
});
test("createGenome rejects empty title or problem", () => {
  assert.throws(() => createGenome({title:"",problem:"مشكلة"}));
  assert.throws(() => createGenome({title:"اسم",problem:""}));
});
test("addExperiment appends an auditable experiment", () => {
  const g = createGenome({title:"اختبار",problem:"مشكلة"});
  const updated = addExperiment(g,{title:"تجربة 1",method:"طريقة",result:"ملاحظة",outcome:"failed"});
  assert.equal(updated.experiments.length,1);
  assert.equal(updated.experiments[0].outcome,"failed");
  assert.equal(g.experiments.length,0);
});
test("updateGenome creates a new version and ignores unknown keys", () => {
  const g = createGenome({title:"اختبار",problem:"مشكلة"});
  const updated = updateGenome(g,{hypothesis:"فرضية",unexpected:"bad"});
  assert.equal(updated.hypothesis,"فرضية");
  assert.equal(updated.unexpected,undefined);
  assert.equal(updated.versions.length,2);
});
test("addVersion increments version number", () => {
  const g = createGenome({title:"اختبار",problem:"مشكلة"});
  assert.equal(addVersion(g,"تعديل").versions[1].version,2);
});
