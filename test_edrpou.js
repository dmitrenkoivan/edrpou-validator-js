// Copyright (c) 2026 Ivan Dmytrenko (https://github.com/dmitrenkoivan/edrpou-validator-js)
// SPDX-License-Identifier: Apache-2.0
"use strict";

const assert = require("assert");
const { isValidEdrpou, validateEdrpou } = require("./edrpou.js");

// Valid 8-digit head EDRPOU codes (PrivatBank, Ukreximbank, Naftogaz)
assert.strictEqual(isValidEdrpou("14360570"), true);
assert.strictEqual(isValidEdrpou("00032112"), true);
assert.strictEqual(isValidEdrpou(" 20077720 "), true);

// Invalid 8-digit check digit
const bad = validateEdrpou("14360571");
assert.strictEqual(bad.isValid, false);
assert.strictEqual(bad.expectedCheckDigit, 0);
assert.strictEqual(bad.actualCheckDigit, 1);

// 10-digit branch EDRPOU (8-digit head + 2-digit filial)
const f10 = validateEdrpou("1436057001");
assert.strictEqual(f10.isValid, true);
assert.strictEqual(f10.type, "edrpou-10");
assert.strictEqual(f10.headEdrpou, "14360570");
assert.strictEqual(f10.filialCode, "01");
assert.strictEqual(isValidEdrpou("1436057101"), false);

// 12-digit branch EDRPOU (8-digit head + 4-digit filial)
const f12 = validateEdrpou("143605700001");
assert.strictEqual(f12.isValid, true);
assert.strictEqual(f12.type, "edrpou-12");
assert.strictEqual(f12.headEdrpou, "14360570");
assert.strictEqual(f12.filialCode, "0001");
assert.strictEqual(isValidEdrpou("143605710001"), false);

// Missing leading zeros (Excel-stripped 5-digit -> 00032112)
const padded = validateEdrpou("32112");
assert.strictEqual(padded.isValid, true);
assert.strictEqual(padded.edrpou, "00032112");

// OCR / typo lookalikes (O -> 0, I/l -> 1) and surrounding text
assert.strictEqual(validateEdrpou("OOO32II2").edrpou, "00032112");
assert.strictEqual(isValidEdrpou("OOO32II2"), true);
assert.strictEqual(isValidEdrpou("ЄДРПОУ: 0003-2112"), true);

// Invalid length / too short
assert.strictEqual(isValidEdrpou("1"), false);
assert.strictEqual(isValidEdrpou("14360571"), false);

console.log("All EDRPOU unit tests passed!");
