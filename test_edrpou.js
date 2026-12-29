// Copyright (c) 2026 Ivan Dmytrenko (https://github.com/dmitrenkoivan/edrpou-validator-js)
// SPDX-License-Identifier: Apache-2.0
"use strict";

const assert = require("assert");
const { isValidEdrpou, validateEdrpou } = require("./edrpou.js");

// Valid real-world Ukrainian EDRPOU codes (PrivatBank, Ukreximbank, Naftogaz)
assert.strictEqual(isValidEdrpou("14360570"), true);
assert.strictEqual(isValidEdrpou("00032112"), true);
assert.strictEqual(isValidEdrpou(" 20077720 "), true);

// Invalid check digit
const bad = validateEdrpou("14360571");
assert.strictEqual(bad.isValid, false);
assert.strictEqual(bad.expectedCheckDigit, 0);
assert.strictEqual(bad.actualCheckDigit, 1);

// Invalid length / non-digits
assert.strictEqual(isValidEdrpou("1234567"), false);
assert.strictEqual(isValidEdrpou("1436057A"), false);

console.log("All EDRPOU unit tests passed!");
