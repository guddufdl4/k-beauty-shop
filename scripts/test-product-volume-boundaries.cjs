const fs = require("node:fs");
const assert = require("node:assert/strict");
const ts = require("typescript");

const loaded = { exports: {} };
const productCopy = { exports: {} };
new Function(
  "module",
  "exports",
  ts.transpileModule(fs.readFileSync("src/lib/store/product-copy.ts", "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText,
)(productCopy, productCopy.exports);
const source = fs.readFileSync(
  "src/lib/store/localized-product-name.ts",
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;
new Function("require", "module", "exports", compiled)(
  (name) => {
    assert.ok(
      [
        "@/lib/store/product-copy",
        "@/lib/store/verified-product-descriptions",
        "@/lib/store/hangul-product-english",
      ].includes(name),
      `Unexpected runtime dependency: ${name}`,
    );
    return name === "@/lib/store/product-copy" ? productCopy.exports : {};
  },
  loaded,
  loaded.exports,
);
const extract = loaded.exports.extractProductVolume;

// These words were accepted as grams/litres merely because their first letter
// looked like a unit. Check both supplier/stored labels and name fallback.
for (const word of [
  "70 GLOW",
  "70GLOW",
  "100MADE",
  "8MGLOW",
  "100 LOTION",
  "30mlotion",
  "20kgold",
  "15ozone",
  "2fl.ozone",
  "3pcsheet",
  "10eagle",
]) {
  assert.equal(
    extract({ name: "Serum", short_description: word }),
    null,
    `Stored label: ${word}`,
  );
  assert.equal(
    extract({ name: "Serum", source_row: { Volume: word } }),
    null,
    `Supplier label: ${word}`,
  );
  assert.equal(extract({ name: `Serum ${word}` }), null, `Name: ${word}`);
}

assert.equal(
  extract({
    name: "ANUA RICE 70 GLOW MILKY TONER",
    short_description: "70 GLOW",
  }),
  null,
);
assert.equal(
  extract({
    name: "ANUA RICE 70 GLOW MILKY TONER 250ml",
    short_description: "70 GLOW",
  }),
  "250ml",
);
assert.equal(
  extract({
    name: "ANUA RICE 70 GLOW MILKY TONER",
    source_row: { Volume: "70 GLOW" },
    name_en: "Rice Milky Toner 250ml",
  }),
  "250ml",
);

// Recognized supplier units and pack expressions retain their exact labels.
for (const label of [
  "30ml",
  "50 g",
  "0.5g",
  "0,5g",
  "1kg",
  "100mg",
  "1.7 fl. oz",
  "2oz",
  "10ℓ",
  "50㎖",
  "10ea",
  "5pcs",
  "5g*10",
  "5g×10",
  "5gx10",
  "5gX10",
  "5g x 10",
  "50ml미스트",
]) {
  assert.equal(
    extract({ name: "Serum", short_description: label }),
    label,
    `Stored valid unit: ${label}`,
  );
  assert.equal(
    extract({ name: "Serum", source_row: { Volume: label } }),
    label,
    `Supplier valid unit: ${label}`,
  );
}

for (const [name, size] of [
  ["Serum 30ml", "30ml"],
  ["Cream 50 g", "50 g"],
  ["Mask 5g*10", "5g"],
  ["Mask 5gx10", "5g"],
  ["Mist 50㎖", "50㎖"],
  ["Cleanser 1ℓ", "1ℓ"],
  ["50ml미스트", "50ml"],
])
  assert.equal(extract({ name }), size, name);

assert.equal(extract({ name: "Serum", short_description: "30" }), "30ml");
assert.equal(extract({ name: "Serum", source_row: { 용량: "50" } }), "50ml");
assert.equal(
  extract({ name: "Serum", source_row: { Volume: "-", Volume__2: "30ml" } }),
  "30ml",
);
assert.equal(
  extract({ name: "Serum 30ml", source_row: { "IN BOX": "50" } }),
  "30ml",
);
assert.equal(
  extract({ name: "Serum", short_description: "50밀리" }),
  null,
  "Do not infer a unit from an unsupported abbreviation",
);

const importedRiceToner = {
  name: "ANUA RICE 70 GLOW MILKY TONER",
  short_description: "70 G",
  brand: "ANUA",
};
assert.equal(
  extract({
    ...importedRiceToner,
    name_ko: "아누아 라이스 70 글로우 밀키 토너 150ml",
  }),
  "150ml",
);
assert.equal(
  extract({
    ...importedRiceToner,
    source_row: {
      "PRODUCT NAME(KR)": "아누아 라이스 70 글로우 밀키 토너 150ml",
    },
  }),
  "150ml",
);
assert.equal(
  extract({
    ...importedRiceToner,
    short_description: null,
    source_row: {
      Volume: "70 G",
      "PRODUCT NAME(KR)": "아누아 라이스 70 글로우 밀키 토너 150ml",
    },
  }),
  "150ml",
);
assert.equal(
  extract(importedRiceToner),
  "70 G",
  "A word prefix without another explicit size does not justify guessing",
);
assert.equal(
  extract({ ...importedRiceToner, name_ko: "크림 70g 150ml" }),
  "70 G",
  "Explicit 70g in a name corroborates the stored value",
);
assert.equal(
  extract({ ...importedRiceToner, name_ko: "세트 150ml + 30ml" }),
  "70 G",
  "Conflicting alternative sizes are not silently selected",
);
assert.equal(
  extract({
    ...importedRiceToner,
    name: "ANUA RICE 170 GLOW TONER",
    name_ko: "토너 150ml",
  }),
  "70 G",
  "70 must not match a 170 word prefix",
);
assert.equal(
  extract({
    ...importedRiceToner,
    name: "Mask 70gx2",
    name_ko: "마스크 150ml",
  }),
  "70 G",
  "Compact pack notation is a valid unit boundary",
);
assert.equal(
  extract({
    ...importedRiceToner,
    short_description: "70",
    name_ko: "토너 150ml",
  }),
  "70ml",
  "Bare numbers retain the existing supplier interpretation",
);
assert.equal(
  extract({
    ...importedRiceToner,
    short_description: "70g*2",
    name_ko: "토너 150ml",
  }),
  "70g*2",
  "Existing pack labels are not rewritten by the repair guard",
);

console.log(
  "PASS product volume word boundaries, supplier/name fallback, units and pack labels",
);
