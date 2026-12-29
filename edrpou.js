#!/usr/bin/env node
// Copyright (c) 2026 Ivan Dmytrenko (https://github.com/dmitrenkoivan/edrpou-validator-js)
// SPDX-License-Identifier: Apache-2.0
"use strict";

/**
 * Compute the expected 8th check digit for a 7-digit (or 8-digit) EDRPOU string.
 * @param {string} edrpou
 * @returns {number}
 */
function computeCheckDigit(edrpou) {
  const num = Number(edrpou);
  const inMidRange = num >= 30000000 && num <= 60000000;
  const w1 = inMidRange ? [7, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7];
  const w2 = inMidRange ? [9, 3, 4, 5, 6, 7, 8] : [3, 4, 5, 6, 7, 8, 9];

  let sum = 0;
  for (let i = 0; i < 7; i++) sum += Number(edrpou[i]) * w1[i];
  let rem = sum % 11;

  if (rem === 10) {
    let sum2 = 0;
    for (let i = 0; i < 7; i++) sum2 += Number(edrpou[i]) * w2[i];
    rem = sum2 % 11;
    if (rem === 10) rem = 0;
  }
  return rem;
}

/**
 * Validate an 8-digit Ukrainian EDRPOU code.
 * @param {string} raw
 * @returns {{edrpou: string, isValid: boolean, expectedCheckDigit: number|null, actualCheckDigit: number|null, error: string|null}}
 */
function validateEdrpou(raw) {
  if (typeof raw !== "string") {
    return { edrpou: "", isValid: false, expectedCheckDigit: null, actualCheckDigit: null, error: "EDRPOU must be a string" };
  }
  const edrpou = raw.trim();
  if (!/^\d{8}$/.test(edrpou)) {
    return { edrpou, isValid: false, expectedCheckDigit: null, actualCheckDigit: null, error: "Expected exactly 8 ASCII digits" };
  }
  const expected = computeCheckDigit(edrpou);
  const actual = Number(edrpou[7]);
  const isValid = expected === actual;
  return {
    edrpou,
    isValid,
    expectedCheckDigit: expected,
    actualCheckDigit: actual,
    error: isValid ? null : `Invalid check digit: expected ${expected}, got ${actual}`
  };
}

/**
 * Return true if raw is a valid 8-digit Ukrainian EDRPOU code.
 * @param {string} raw
 * @returns {boolean}
 */
function isValidEdrpou(raw) {
  return validateEdrpou(raw).isValid;
}

if (typeof require !== "undefined" && require.main === module) {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");
  const inputs = args.filter(a => a !== "--json");
  const samples = inputs.length ? inputs : ["14360570", "00032112", "20077720", "14360571"];
  const results = samples.map(validateEdrpou);

  if (asJson) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    for (const r of results) {
      console.log(`${r.edrpou.padEnd(10)} ${r.isValid ? "VALID" : "INVALID"}` + (r.error ? ` -> ${r.error}` : ""));
    }
  }
  process.exit(results.every(r => r.isValid) ? 0 : 1);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { computeCheckDigit, isValidEdrpou, validateEdrpou };
}
