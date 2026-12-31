// Copyright (c) 2026 Ivan Dmytrenko (https://github.com/dmitrenkoivan/edrpou-validator-js)
// SPDX-License-Identifier: Apache-2.0
"use strict";

const assert = require("assert");
const { isValidEdrpou, validateEdrpou } = require("./edrpou.js");

// Valid real-world Ukrainian EDRPOU codes (PrivatBank, Ukreximbank, Naftogaz)
assert.strictEqual(isValidEdrpou("14360570"), true);
assert.strictEqual(isValidEdrpou("00032112"), true);
assert.strictEqual(isValidEdrpou(" 20077720 "), true);

// Invalid check digit (8-digit)
const bad = validateEdrpou("14360571");
assert.strictEqual(bad.isValid, false);
assert.strictEqual(bad.expectedCheckDigit, 0);
assert.strictEqual(bad.actualCheckDigit, 1);

// 10-digit RNOKPP/IPN (1994-1996+ FOP/individual)
assert.strictEqual(validateEdrpou("1234567890").type, "rnokpp-10");
assert.strictEqual(isValidEdrpou("1234567894"), false);

// 12-digit legacy (1993-1996) format-only check
const leg12 = validateEdrpou("123456789012");
assert.strictEqual(leg12.isValid, true);
assert.strictEqual(leg12.type, "legacy-12");
assert.strictEqual(leg12.checksumVerified, false);

// Invalid length / non-digits
assert.strictEqual(isValidEdrpou("1234567"), false);
assert.strictEqual(isValidEdrpou("1436057A"), false);

console.log("All EDRPOU unit tests passed!");
