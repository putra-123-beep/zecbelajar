// ZecBelajar — ZIP-321 payment URI builder/parser (client-side only, no keys, no network).
// Spec: https://zips.z.cash/zip-0321
(function (global) {
  "use strict";
  var ADDRESS_RE = /^[A-Za-z0-9]{26,300}$/;

  function b64urlEncode(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = "";
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64urlDecode(s) {
    var b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    var bin = atob(b64);
    var bytes = Uint8Array.from(bin, function (c) { return c.charCodeAt(0); });
    return new TextDecoder().decode(bytes);
  }

  function validateAmount(amount) {
    if (amount === undefined || amount === null || amount === "") return null;
    var s = String(amount);
    if (!/^\d+(\.\d{1,8})?$/.test(s)) throw new Error("Amount must be a decimal with at most 8 decimal places");
    if (parseFloat(s) <= 0) throw new Error("Amount must be greater than zero");
    if (parseFloat(s) > 21000000) throw new Error("Amount exceeds maximum ZEC supply");
    return s;
  }

  function buildURI(opts) {
    if (!opts || !ADDRESS_RE.test(opts.address || ""))
      throw new Error("Address looks invalid (expected a Zcash address string)");
    var params = [];
    var amount = validateAmount(opts.amount);
    if (amount) params.push("amount=" + amount);
    if (opts.label) params.push("label=" + encodeURIComponent(opts.label));
    if (opts.message) params.push("message=" + encodeURIComponent(opts.message));
    if (opts.memo) {
      var enc = b64urlEncode(opts.memo);
      if (enc.length > 684) throw new Error("Memo too long (512 bytes max)");
      params.push("memo=" + enc);
    }
    return "zcash:" + opts.address + (params.length ? "?" + params.join("&") : "");
  }

  function parseURI(uri) {
    if (typeof uri !== "string" || uri.indexOf("zcash:") !== 0)
      throw new Error("URI must start with zcash:");
    var rest = uri.slice(6);
    var q = rest.indexOf("?");
    var address = q === -1 ? rest : rest.slice(0, q);
    if (!ADDRESS_RE.test(address)) throw new Error("Address looks invalid");
    var out = { address: address };
    if (q !== -1) {
      rest.slice(q + 1).split("&").forEach(function (pair) {
        var i = pair.indexOf("=");
        if (i === -1) return;
        var k = pair.slice(0, i), v = pair.slice(i + 1);
        if (k === "amount") out.amount = validateAmount(v);
        else if (k === "memo") out.memo = b64urlDecode(v);
        else if (k === "label" || k === "message") out[k] = decodeURIComponent(v);
      });
    }
    return out;
  }

  var api = { buildURI: buildURI, parseURI: parseURI };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.ZecBelajarZIP321 = api;
})(typeof window !== "undefined" ? window : globalThis);
