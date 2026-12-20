const assert = require("assert");
const { buildURI, parseURI } = require("../zip321.js");
const UA = "u1exampleunifiedaddressexampleunifiedaddressexampleunifiedaddressexample0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000";

let uri = buildURI({ address: UA, amount: "0.25", label: "Kopi", memo: "terima kasih" });
assert(uri.startsWith("zcash:" + UA + "?amount=0.25"));
let parsed = parseURI(uri);
assert.strictEqual(parsed.amount, "0.25");
assert.strictEqual(parsed.label, "Kopi");
assert.strictEqual(parsed.memo, "terima kasih");
assert.strictEqual(buildURI({ address: UA }), "zcash:" + UA);
assert.throws(() => buildURI({ address: UA, amount: "0.123456789" }));
assert.throws(() => buildURI({ address: UA, amount: "0" }));
assert.throws(() => buildURI({ address: "bad address!" }));
assert.throws(() => parseURI("bitcoin:abc"));
console.log("all tests passed");
