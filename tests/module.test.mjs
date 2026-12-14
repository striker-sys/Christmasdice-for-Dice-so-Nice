import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { registerChristmasThemes, THEMES } from "../scripts/christmas.js";
const read = p => readFileSync(new URL("../" + p, import.meta.url));
test("manifest and six theme registrations", async () => {
  const m = JSON.parse(read("module.json"));
  assert.equal(m.id, "christmas-dice");
  assert.equal(m.relationships.requires[0].id, "dice-so-nice");
  for (const p of [...m.esmodules, ...m.languages.map(l => l.path)]) assert.ok(read(p).length);
  const loaded = new Set(), colors = [];
  const api = {async addTexture(id, t) {
    for (const p of [t.source,t.bump]) assert.ok(read(p.replace("modules/christmas-dice/","")).length);
    loaded.add(id);
  }, addColorset(c) { assert.ok(loaded.has(c.texture)); colors.push(c); }};
  const results = await registerChristmasThemes(api, x => x);
  assert.equal(results.filter(r => r.status === "fulfilled").length, 6);
  assert.equal(new Set(colors.map(c=>c.name)).size, 6);
  for (const l of m.languages) {
    const dict=JSON.parse(read(l.path));
    for (const t of THEMES) assert.ok(dict.CHRISTMASDICE[t.key]);
  }
});
test("12 PNGs decode and have valid dimensions and palette indices", () => {
  for (const t of THEMES) for (const suffix of ["","-bump"]) {
    const b=read("textures/"+t.key+suffix+".png");
    assert.equal(b.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
    assert.equal(b.readUInt32BE(16),256); assert.equal(b.readUInt32BE(20),256);
    let pos=8, data=[],palette=0;
    while(pos<b.length){let n=b.readUInt32BE(pos),name=b.toString("ascii",pos+4,pos+8);if(name==="IDAT")data.push(b.subarray(pos+8,pos+8+n));if(name==="PLTE")palette=n/3;pos+=12+n;}
    const raw=inflateSync(Buffer.concat(data)); assert.equal(raw.length,256*257);
    for(let y=0;y<256;y++){assert.equal(raw[y*257],0);for(let x=1;x<257;x++)assert.ok(raw[y*257+x]<palette);}
  }
});
