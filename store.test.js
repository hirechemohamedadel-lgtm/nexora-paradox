import test from "node:test";
import assert from "node:assert/strict";
import { LocalStore } from "../src/store.js";

class MemoryStorage {
  data = new Map();
  getItem(k){ return this.data.has(k) ? this.data.get(k) : null; }
  setItem(k,v){ this.data.set(k,String(v)); }
  removeItem(k){ this.data.delete(k); }
}
const sample = {id:"one",title:"اختراع",experiments:[],versions:[]};

test("store saves and reads an item", () => {
  const s = new LocalStore(new MemoryStorage());
  s.save(sample);
  assert.equal(s.get("one").title,"اختراع");
});
test("store updates rather than duplicates", () => {
  const s = new LocalStore(new MemoryStorage());
  s.save(sample); s.save({...sample,title:"نسخة"});
  assert.equal(s.list().length,1);
  assert.equal(s.get("one").title,"نسخة");
});
test("store deletes an item", () => {
  const s = new LocalStore(new MemoryStorage());
  s.save(sample); s.delete("one");
  assert.equal(s.get("one"),null);
});
test("store handles malformed JSON safely", () => {
  const memory = new MemoryStorage(); memory.setItem("nexora-paradox:v1:genomes","{");
  assert.deepEqual(new LocalStore(memory).list(),[]);
});
