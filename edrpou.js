#!/usr/bin/env node
// Copyright (c) 2026 Ivan Dmytrenko (https://github.com/dmitrenkoivan/edrpou-validator-js)
// SPDX-License-Identifier: Apache-2.0
"use strict";

/**
 * Compute the 8th check digit for an 8-digit EDRPOU code.
 * @param {string} edrpou
 * @returns {number}
 */
function computeCheckDigit8(edrpou) {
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
 * Compute the 10th check digit for a 10-digit RNOKPP/IPN code (1994-1996+ FOP/individual).
 * @param {string} code
 * @returns {number}
 */
function computeCheckDigit10(code) {
  const w = [-1, 5, 7, 9, 4, 6, 10, 5, 7];
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(code[i]) * w[i];
  return ((sum % 11) + 11) % 11 % 10;
}

/**
 * Validate 8-digit EDRPOU, 10-digit RNOKPP/IPN, or 12-digit legacy (1993-1996) code.
 * @param {string} raw
 * @returns {{edrpou: string, type: string|null, isValid: boolean, checksumVerified: boolean, expectedCheckDigit: number|null, actualCheckDigit: number|null, error: string|null}}
 */
function validateEdrpou(raw) {
  if (typeof raw !== "string") {
    return { edrpou: "", type: null, isValid: false, checksumVerified: false, expectedCheckDigit: null, actualCheckDigit: null, error: "Code must be a string" };
  }
  const code = raw.trim();

  if (/^\d{8}$/.test(code)) {
    const expected = computeCheckDigit8(code);
    const actual = Number(code[7]);
    const isValid = expected === actual;
    return {
      edrpou: code,
      type: "edrpou-8",
      isValid,
      checksumVerified: true,
      expectedCheckDigit: expected,
      actualCheckDigit: actual,
      error: isValid ? null : `Invalid 8-digit check digit: expected ${expected}, got ${actual}`
    };
  }

  if (/^\d{10}$/.test(code)) {
    const expected = computeCheckDigit10(code);
    const actual = Number(code[9]);
    const isValid = expected === actual;
    return {
      edrpou: code,
      type: "rnokpp-10",
      isValid,
      checksumVerified: true,
      expectedCheckDigit: expected,
      actualCheckDigit: actual,
      error: isValid ? null : `Invalid 10-digit check digit: expected ${expected}, got ${actual}`
    };
  }

  if (/^\d{12}$/.test(code)) {
    return {
      edrpou: code,
      type: "legacy-12",
      isValid: true,
      checksumVerified: false,
      expectedCheckDigit: null,
      actualCheckDigit: null,
      error: null
    };
  }

  return {
    edrpou: code,
    type: null,
    isValid: false,
    checksumVerified: false,
    expectedCheckDigit: null,
    actualCheckDigit: null,
    error: "Expected 8, 10, or 12 ASCII digits"
  };
}

function isValidEdrpou(raw) {
  return validateEdrpou(raw).isValid;
}

if (typeof require !== "undefined" && require.main === module) {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");
  const inputs = args.filter(a => a !== "--json");
  const samples = inputs.length ? inputs : ["14360570", "00032112", "1234567890", "123456789012", "14360571"];
  const results = samples.map(validateEdrpou);

  if (asJson) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    for (const r of results) {
      const tag = r.type ? `[${r.type}]` : "";
      console.log(`${r.edrpou.padEnd(14)} ${r.isValid ? "VALID" : "INVALID"} ${tag}` + (r.error ? ` -> ${r.error}` : ""));
    }
  }
  process.exit(results.every(r => r.isValid) ? 0 : 1);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { computeCheckDigit: computeCheckDigit8, computeCheckDigit8, computeCheckDigit10, isValidEdrpou, validateEdrpou };
}
