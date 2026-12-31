#!/usr/bin/env node
// Copyright (c) 2026 Ivan Dmytrenko (https://github.com/dmitrenkoivan/edrpou-validator-js)
// SPDX-License-Identifier: Apache-2.0
"use strict";

/**
 * Compute the 8th check digit for an 8-digit head EDRPOU code.
 * @param {string} edrpou8
 * @returns {number}
 */
function computeCheckDigit(edrpou8) {
  const num = Number(edrpou8);
  const inMidRange = num >= 30000000 && num <= 60000000;
  const w1 = inMidRange ? [7, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7];
  const w2 = inMidRange ? [9, 3, 4, 5, 6, 7, 8] : [3, 4, 5, 6, 7, 8, 9];

  let sum = 0;
  for (let i = 0; i < 7; i++) sum += Number(edrpou8[i]) * w1[i];
  let rem = sum % 11;

  if (rem === 10) {
    let sum2 = 0;
    for (let i = 0; i < 7; i++) sum2 += Number(edrpou8[i]) * w2[i];
    rem = sum2 % 11;
    if (rem === 10) rem = 0;
  }
  return rem;
}

/**
 * Validate 8-digit EDRPOU, or 10/12-digit branch EDRPOU (1993-1996: 8-digit head + 2/4-digit filial).
 * @param {string} raw
 * @returns {{edrpou: string, type: string|null, headEdrpou: string|null, filialCode: string|null, isValid: boolean, expectedCheckDigit: number|null, actualCheckDigit: number|null, error: string|null}}
 */
function validateEdrpou(raw) {
  if (typeof raw !== "string") {
    return { edrpou: "", type: null, headEdrpou: null, filialCode: null, isValid: false, expectedCheckDigit: null, actualCheckDigit: null, error: "Code must be a string" };
  }
  const code = raw.trim();
  if (!/^(?:\d{8}|\d{10}|\d{12})$/.test(code)) {
    return { edrpou: code, type: null, headEdrpou: null, filialCode: null, isValid: false, expectedCheckDigit: null, actualCheckDigit: null, error: "Expected 8, 10, or 12 ASCII digits" };
  }

  const headEdrpou = code.slice(0, 8);
  const filialCode = code.length > 8 ? code.slice(8) : null;
  const expected = computeCheckDigit(headEdrpou);
  const actual = Number(headEdrpou[7]);
  const isValid = expected === actual;

  return {
    edrpou: code,
    type: `edrpou-${code.length}`,
    headEdrpou,
    filialCode,
    isValid,
    expectedCheckDigit: expected,
    actualCheckDigit: actual,
    error: isValid ? null : `Invalid head EDRPOU check digit: expected ${expected}, got ${actual}`
  };
}

function isValidEdrpou(raw) {
  return validateEdrpou(raw).isValid;
}

if (typeof require !== "undefined" && require.main === module) {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");
  const inputs = args.filter(a => a !== "--json");
  const samples = inputs.length ? inputs : ["14360570", "00032112", "1436057001", "143605700001", "14360571"];
  const results = samples.map(validateEdrpou);

  if (asJson) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    for (const r of results) {
      const tag = r.type ? `[${r.type}${r.filialCode ? `, filial=${r.filialCode}` : ""}]` : "";
      console.log(`${r.edrpou.padEnd(14)} ${r.isValid ? "VALID" : "INVALID"} ${tag}` + (r.error ? ` -> ${r.error}` : ""));
    }
  }
  process.exit(results.every(r => r.isValid) ? 0 : 1);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { computeCheckDigit, isValidEdrpou, validateEdrpou };
}
