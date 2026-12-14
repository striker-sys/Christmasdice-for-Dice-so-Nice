import {mkdirSync,writeFileSync} from "node:fs";
import {dirname} from "node:path";
import {fileURLToPath} from "node:url";
const build = (function build(){
const repo="striker-sys/Christmasdice-for-Dice-so-Nice", base="https://github.com/"+repo, raw="https://raw.githubusercontent.com/"+repo+"/main", id="christmas-dice", version="1.0.0";
const themes=[["classic","Classic Christmas","Klassische Weihnacht","#ffe9ae","#7a1428","#320c18","#cba04b","metal"],["ice","Ice Winter","Eiswinter","#f4fcff","#184d79","#08273d","#a4dbea","frosted"],["candy","Candy Cane","Zuckerstange","#650b20","#fff1d9","#fff5de","#bf1e35","pristine"],["ginger","Gingerbread","Lebkuchen","#fff5da","#8b431e","#4d220e","#d99a59","stone"],["aurora","Northern Lights","Nordlicht","#e9fff7","#102e42","#091321","#41bfa2","iridescent"],["gift","Gift Wrap","Geschenkpaket","#6b1023","#f6e1bb","#fff4d6","#c59b51","pristine"]];
function bytes(s){let a=[];for(const c of s){let n=c.codePointAt(0);if(n<128)a.push(n);else if(n<2048)a.push(192|(n>>6),128|(n&63));else if(n<65536)a.push(224|(n>>12),128|((n>>6)&63),128|(n&63));else a.push(240|(n>>18),128|((n>>12)&63),128|((n>>6)&63),128|(n&63))}return Uint8Array.from(a)}
function concat(...a){const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let p=0;for(const x of a){o.set(x,p);p+=x.length}return o}
function crc(a){let c=-1;for(const x of a){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^-1)>>>0}
function u32(n){return Uint8Array.of(n>>>24,n>>>16,n>>>8,n)}
function le(n,k){return Uint8Array.from({length:k},(_,i)=>(n>>>(8*i))&255)}
function b64(a){const s="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";let out="";for(let i=0;i<a.length;i+=3){let n=(a[i]<<16)|((a[i+1]||0)<<8)|(a[i+2]||0);out+=s[n>>18]+s[(n>>12)&63]+(i+1<a.length?s[(n>>6)&63]:"=")+(i+2<a.length?s[n&63]:"=")}return out}
function zlib(a){
let out=[],buf=0,nb=0;function bits(v,n){buf|=v<<nb;nb+=n;while(nb>=8){out.push(buf&255);buf>>>=8;nb-=8}}
function rev(v,n){let r=0;while(n--){r=(r<<1)|(v&1);v>>>=1}return r}
function sym(s){let c,n;if(s<144){c=0x30+s;n=8}else if(s<256){c=0x190+s-144;n=9}else if(s<280){c=s-256;n=7}else{c=0xc0+s-280;n=8}bits(rev(c,n),n)}
const lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],lx=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],db=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],dx=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
bits(3,3);const last=new Map(),key=i=>(a[i]<<16)|(a[i+1]<<8)|a[i+2];for(let i=0;i<a.length;){let j=i+2<a.length?last.get(key(i)):undefined,n=0,d=0;if(j!==undefined&&i-j<=32768){d=i-j;while(n<258&&i+n<a.length&&a[j+n]===a[i+n])n++}if(n>=3){let l=lb.findLastIndex(v=>v<=n),q=db.findLastIndex(v=>v<=d);sym(257+l);bits(n-lb[l],lx[l]);bits(rev(q,5),5);bits(d-db[q],dx[q]);for(let k=0;k<n;k++)if(i+k+2<a.length)last.set(key(i+k),i+k);i+=n}else{sym(a[i]);if(i+2<a.length)last.set(key(i),i);i++}}sym(256);if(nb)out.push(buf&255);
let s1=1,s2=0;for(const x of a){s1=(s1+x)%65521;s2=(s2+s1)%65521}return concat(Uint8Array.of(0x78,0x01),Uint8Array.from(out),u32((s2<<16)|s1))}
function png(pixels,palette){const chunk=(name,data)=>{const a=concat(bytes(name),data);return concat(u32(data.length),a,u32(crc(a)))};const scan=new Uint8Array(257*256);for(let y=0;y<256;y++)scan.set(pixels.subarray(y*256,(y+1)*256),y*257+1);return concat(Uint8Array.of(137,80,78,71,13,10,26,10),chunk("IHDR",concat(u32(256),u32(256),Uint8Array.of(8,3,0,0,0))),chunk("PLTE",Uint8Array.from(palette.flat())),chunk("IDAT",zlib(scan)),chunk("IEND",new Uint8Array()))}
function art(kind){
const p=new Uint8Array(65536),h=new Uint8Array(65536),palette=[],rgb=s=>s.match(/../g).map(x=>parseInt(x,16));
const ramps={classic:["370918","951d32","d6a64c","ffebad","0c4c35","bd3134"],ice:["0b2542","397da6","9fdbef","effbff","5ea2c8","d5eaf6"],candy:["dfc7a6","fff6e5","b61b39","f04450","fffaf0","edbbad"],ginger:["4f240f","b36c36","f0c27b","fff6db","d38c48","a8372c"],aurora:["080e22","1c3e55","15846e","a1ffe3","5a4090","206b92"],gift:["c6a576","fff0ce","9a1933","d84849","d8a54e","fdf0be"]};
const [lo,hi,...extra]=ramps[kind].map(rgb);for(let i=0;i<32;i++)palette.push(lo.map((v,j)=>Math.round(v+(hi[j]-v)*i/31)));palette.push(...extra);const A=32,B=33,C=34,D=35;
let seed=87341;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function put(x,y,c,r=170){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<256&&y<256){p[y*256+x]=c;h[y*256+x]=r}}
function disk(x,y,r,c,v=170){for(let a=Math.floor(x-r);a<=x+r;a++)for(let b=Math.floor(y-r);b<=y+r;b++)if((a-x)**2+(b-y)**2<=r*r)put(a,b,c,v)}
function line(x,y,X,Y,w,c,v=170){const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)));for(let i=0;i<=n;i++)disk(x+(X-x)*i/n,y+(Y-y)*i/n,w/2,c,v)}
function flake(x,y,r,c){for(let k=0;k<6;k++){let a=k*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a);line(x,y,x+r*dx,y+r*dy,2,c);for(let s of [-1,1]){let b=a+s*2.35;line(x+r*.68*dx,y+r*.68*dy,x+r*.68*dx+r*.28*Math.cos(b),y+r*.68*dy+r*.28*Math.sin(b),1.4,c)}}}
function star(x,y,r,c){line(x-r,y,x+r,y,1.5,c);line(x,y-r,x,y+r,1.5,c);line(x-r*.5,y-r*.5,x+r*.5,y+r*.5,1,c);line(x-r*.5,y+r*.5,x+r*.5,y-r*.5,1,c)}
function tree(x,y,r,c){for(let i=0;i<3;i++){let yy=y+i*r*.28,ww=r*(.23+i*.11);line(x,yy,x-ww,yy+r*.48,2,c);line(x,yy,x+ww,yy+r*.48,2,c);line(x-ww,yy+r*.48,x+ww,yy+r*.48,1,c)}line(x,y+r*.9,x,y+r*1.12,2,c)}
for(let y=0;y<256;y++)for(let x=0;x<256;x++){let q=Math.hypot(x-128,y-128)/181;let v=Math.round(24-14*q+3*Math.sin(x*.041+y*.027)+(kind==="ginger"?rand()*4:0));p[y*256+x]=Math.max(0,Math.min(31,v));h[y*256+x]=128}
const corners=[[50,50],[206,50],[50,206],[206,206]];
if(kind==="classic"){for(let [x,y] of corners){tree(x,y-16,30,A);star(x,y-21,4,B);disk(x,y+21,3,D)}for(let i=0;i<8;i++){let a=i*Math.PI/4;flake(128+88*Math.cos(a),128+88*Math.sin(a),i%2?10:21,A)}for(let i=0;i<16;i++){let a=i*Math.PI/8;star(128+70*Math.cos(a),128+70*Math.sin(a),2,B)}}
if(kind==="ice"){for(let [x,y] of corners)flake(x,y,29,B);flake(128,33,18,B);flake(128,223,18,B);for(let i=0;i<65;i++){let x=rand()*256,y=rand()*256;if(Math.hypot(x-128,y-128)>75)star(x,y,1+rand()*2,A)}}
if(kind==="candy"){for(let y=0;y<256;y++)for(let x=0;x<256;x++){let d=Math.hypot(x-128,y-128),t=(x+y)%48;if(d>72&&t<16)put(x,y,t<3?B:A,142);else if(d>72&&t<20)put(x,y,D,137)}for(let [x,y] of corners){disk(x,y,15,C);for(let k=0;k<6;k++){let a=k*Math.PI/3;line(x,y,x+14*Math.cos(a),y+14*Math.sin(a),4,A)}disk(x,y,3,B)}}
if(kind==="ginger"){for(let i=0;i<4;i++)for(let t=0;t<230;t+=2){let a=13+t,b=13+3*Math.sin(t*.12);if(i===0)disk(a,b,2,B,195);if(i===1)disk(a,255-b,2,B,195);if(i===2)disk(b,a,2,B,195);if(i===3)disk(255-b,a,2,B,195)}for(let [x,y] of corners){tree(x,y-17,30,B);disk(x,y+18,3,D,190)}for(let i=0;i<45;i++){let x=rand()*256,y=rand()*256;if(Math.hypot(x-128,y-128)>78)disk(x,y,1+rand(),A,145)}}
if(kind==="aurora"){for(let y=0;y<256;y++)for(let x=0;x<256;x++){if(Math.hypot(x-128,y-128)<68)continue;let z=Math.abs(y-(43+26*Math.sin(x*.027)+11*Math.cos(x*.054)));if(z<24)put(x,y,z<4?B:z<11?A:D,128);let q=Math.abs(y-(196+23*Math.sin(x*.026+2)));if(q<18)put(x,y,q<5?B:q<11?A:C,128)}for(let i=0;i<80;i++){let x=rand()*256,y=rand()*256;if(Math.hypot(x-128,y-128)>68)disk(x,y,1,B,128)}for(let x=10;x<250;x+=19){let hh=16+rand()*25;for(let k=0;k<4;k++){line(x,255-hh+k*6,x-5-k*2,255-hh+k*6+10,3,0,145);line(x,255-hh+k*6,x+5+k*2,255-hh+k*6+10,3,0,145)}}}
if(kind==="gift"){for(let y=0;y<256;y++)for(let x=0;x<256;x++){let e=Math.min(x,y,255-x,255-y);if(e>22&&e<40)put(x,y,e<25||e>37?C:A,165)}for(let [x,y] of corners){for(let side of [-1,1]){line(x,y,x+side*24,y-12,3,A);line(x+side*24,y-12,x+side*24,y+12,3,A);line(x+side*24,y+12,x,y,3,A);line(x,y,x+side*10,y+20,5,A)}disk(x,y,5,C,200)}for(let [x,y] of [[128,55],[128,201],[55,128],[201,128]])star(x,y,8,C)}
return {color:png(p,palette),bump:png(h,Array.from({length:256},(_,i)=>[i,i,i]))}}
function zip(files){let locals=[],central=[],offset=0;for(const [name,data] of Object.entries(files)){let n=bytes(name),c=crc(data),size=data.length;let a=concat(le(0x04034b50,4),le(20,2),le(0x800,2),le(0,2),le(0,2),le(0x5d8e,2),le(c,4),le(size,4),le(size,4),le(n.length,2),le(0,2),n,data);let b=concat(le(0x02014b50,4),le(20,2),le(20,2),le(0x800,2),le(0,2),le(0,2),le(0x5d8e,2),le(c,4),le(size,4),le(size,4),le(n.length,2),le(0,2),le(0,2),le(0,2),le(0,2),le(0,4),le(offset,4),n);locals.push(a);central.push(b);offset+=a.length}let cd=concat(...central),n=locals.length;return concat(...locals,cd,le(0x06054b50,4),le(0,2),le(0,2),le(n,2),le(n,2),le(cd.length,4),le(offset,4),le(0,2))}
const manifest={id,title:"Dice So Nice! – Christmas Collection",description:"Six festive 3D dice themes with original textures and surface relief for Dice So Nice!.",version,compatibility:{minimum:"14",maximum:"14"},authors:[{name:"striker-sys",url:"https://github.com/striker-sys"}],esmodules:["scripts/christmas.js"],languages:[{lang:"en",name:"English",path:"lang/en.json"},{lang:"de",name:"Deutsch",path:"lang/de.json"}],relationships:{requires:[{id:"dice-so-nice",type:"module",compatibility:{minimum:"6.4.6"},manifest:"https://gitlab.com/riccisi/foundryvtt-dice-so-nice/raw/master/module/module.json"}]},url:base,manifest:raw+"/module.json",download:raw+"/dist/christmas-dice-1.0.0.zip",readme:base+"#readme",bugs:base+"/issues",changelog:base+"/blob/main/CHANGELOG.md"};
const script=`// Original artwork; public Dice So Nice API.
export const THEMES = ${JSON.stringify(themes.map(([key,en,de,foreground,background,outline,edge,material])=>({key,foreground,background,outline,edge,material})),null,2)};
const ID = "christmas-dice";
export async function registerChristmasThemes(dice3d, localize = key => game.i18n.localize(key)) {
  const results = await Promise.allSettled(THEMES.map(async theme => {
    const name = ID + "-" + theme.key;
    const label = localize("CHRISTMASDICE." + theme.key);
    await dice3d.addTexture(name, {
      name: label, composite: "source-over",
      source: "modules/" + ID + "/textures/" + theme.key + ".png",
      bump: "modules/" + ID + "/textures/" + theme.key + "-bump.png"
    });
    dice3d.addColorset({
      name, description: label, category: localize("CHRISTMASDICE.category"),
      foreground: theme.foreground, background: theme.background,
      outline: theme.outline, edge: theme.edge, texture: name,
      material: theme.material, font: "Georgia"
    });
    return name;
  }));
  for (const [i, result] of results.entries()) {
    if (result.status === "rejected") console.error(ID + " | Failed to register " + THEMES[i].key, result.reason);
  }
  return results;
}
if (typeof Hooks !== "undefined") Hooks.once("diceSoNiceReady", async dice3d => {
  const results = await registerChristmasThemes(dice3d);
  console.info(ID + " | " + results.filter(r => r.status === "fulfilled").length + "/6 themes registered");
});
`;
const readme=`# Dice So Nice! – Christmas Collection 🎄

Six original Christmas-themed 3D dice appearances for Foundry VTT, using Dice So Nice!'s standard geometry and physics. Includes 12 local 256 × 256 PNG textures (six color maps and six relief maps). No external runtime assets, no altered rolls, no forced player settings.

**Target:** Foundry VTT 14.371 and Dice So Nice! 6.4.6. Live Foundry/WebGL testing is pending. This is a standalone community add-on, not an official Dice So Nice! product.

## Installation / Installation (DE)

1. Install Dice So Nice! 6.4.6 or newer.
2. In Foundry Setup → Add-on Modules → Install Module, paste:
   \`${manifest.manifest}\`
3. Enable both modules in your world.
4. Open Dice So Nice! settings → Appearance / Aussehen. Select standard dice presets and a theme from Christmas Collection / Weihnachtskollektion. Set texture to None / Auto (Theme) and material to Auto (Theme); reset individual die overrides if needed.
5. Save and roll \`/r 1d4+1d6+1d8+1d10+1d12+1d20+1d100\`.

Manual installation: download [the module ZIP](${manifest.download}) and extract its contents to \`Data/modules/christmas-dice/\`.

## Themes

| English | Deutsch | Material | Texture |
|---|---|---|---|
${themes.map(([key,en,de,f,b,o,e,m])=>`| ${en} | ${de} | ${m} | ![${en}](textures/${key}.png) |`).join("\n")}

These are textured 3D dice, not custom GLB meshes. Standard face numbering including percentile and d4 is preserved by Dice So Nice!. The designs are selectable under Theme, not Dice Preset. Actual shading depends on the Foundry client and Dice So Nice! settings.

## Development

Run \`node --test tests/module.test.mjs\` (Node 22+). Regenerate PNGs and installable ZIP with \`node tools/build.mjs\`. The checked-in versioned ZIP allows installation without a GitHub Release.

API: https://riccisi.gitlab.io/foundryvtt-dice-so-nice/api/customization/

## Deutsch

Sechs Weihnachtsdesigns mit eigenen Oberflächen und Reliefs. Unter Würfelkonfiguration → Aussehen → Thema die Weihnachtskollektion auswählen. Standard-Würfelmodell und automatische Material-/Texturauswahl verwenden. Keine Änderungen an Würfelergebnissen. Ein echter Test in Foundry steht noch aus.
`;
const test=`import test from "node:test";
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
`;
const textFiles={"module.json":JSON.stringify(manifest,null,2)+"\n","scripts/christmas.js":script,"lang/en.json":JSON.stringify({CHRISTMASDICE:{category:"Christmas Collection",...Object.fromEntries(themes.map(t=>[t[0],t[1]]))}},null,2),"lang/de.json":JSON.stringify({CHRISTMASDICE:{category:"Weihnachtskollektion",...Object.fromEntries(themes.map(t=>[t[0],t[2]]))}},null,2),"README.md":readme,"CHANGELOG.md":"# Changelog\n\n## 1.0.0 — 2026-12-14\n\n- Six festive themes, original color and bump textures.\n- English and German localization.\n- Target Foundry 14.371 / Dice So Nice! 6.4.6; live testing pending.\n","package.json":JSON.stringify({name:id,version,type:"module",private:true,scripts:{test:"node --test tests/module.test.mjs"}},null,2),"tests/module.test.mjs":test};
const files=Object.fromEntries(Object.entries(textFiles).map(([k,v])=>[k,bytes(v)]));
for(const [key] of themes){const a=art(key);files["textures/"+key+".png"]=a.color;files["textures/"+key+"-bump.png"]=a.bump;}
const install=Object.fromEntries(Object.entries(files).filter(([k])=>/^(module\.json|README\.md|CHANGELOG\.md|scripts\/|textures\/|lang\/)/.test(k)));
files["dist/christmas-dice-1.0.0.zip"]=zip(install);
return {textFiles,files,b64};
});
const {files} = build();
for(const [path,data] of Object.entries(files)) { const target=fileURLToPath(new URL("../"+path,import.meta.url)); mkdirSync(dirname(target),{recursive:true}); writeFileSync(target,data); }
console.log("Built "+Object.keys(files).length+" files");
