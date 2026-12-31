#!/usr/bin/env node
// Copyright (c) 2026 Ivan Dmytrenko (https://github.com/dmitrenkoivan/edrpou-validator-js)
// SPDX-License-Identifier: Apache-2.0
"use strict";

/**
 * Normalize raw EDRPOU input:
 * - Replaces common OCR/typo lookalikes: Latin/Cyrillic O/o -> 0, I/l/І -> 1
 * - Strips spaces, dashes, and surrounding non-digit text
 * - Pads missing leading zeros (2-7 digits -> 8; 9 -> 10; 11 -> 12)
 * @param {string} raw
 * @returns {{code: string, notes: string[]}}
 */
function normalizeEdrpou(raw) {
  const notes = [];
  let s = raw.trim();

  // Strip surrounding label words (e.g. "ЄДРПОУ:", "EDRPOU:") before lookalike replacement.
  const withoutLabels = s.replace(/[A-Za-zА-Яа-яІіЇїЄєҐґ]*[^0-9OoОоIlІ\s\-:.,;][A-Za-zА-Яа-яІіЇїЄєҐґ]*/g, "");
  if (withoutLabels !== s) {
    notes.push("Stripped label text");
    s = withoutLabels;
  }

  const replaced = s.replace(/[OoОо]/g, "0").replace(/[IlІ]/g, "1");
  if (replaced !== s) {
    notes.push("Replaced lookalike letters (O->0, I/l->1)");
    s = replaced;
  }

  const digitsOnly = s.replace(/\D+/g, "");
  if (digitsOnly !== s) {
    notes.push("Stripped spaces/punctuation");
    s = digitsOnly;
  }

  if (s.length >= 2 && s.length <= 7) {
    s = s.padStart(8, "0");
    notes.push("Padded leading zeros to 8 digits");
  } else if (s.length === 9) {
    s = s.padStart(10, "0");
    notes.push("Padded leading zero to 10 digits");
  } else if (s.length === 11) {
    s = s.padStart(12, "0");
    notes.push("Padded leading zero to 12 digits");
  }

  return { code: s, notes };
}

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
 * Automatically normalizes missing leading zeros, OCR lookalikes (O->0, I/l->1), and extra text.
 * @param {string} raw
 * @returns {{edrpou: string, type: string|null, headEdrpou: string|null, filialCode: string|null, isValid: boolean, expectedCheckDigit: number|null, actualCheckDigit: number|null, notes: string[], error: string|null}}
 */
function validateEdrpou(raw) {
  if (typeof raw !== "string") {
    return { edrpou: "", type: null, headEdrpou: null, filialCode: null, isValid: false, expectedCheckDigit: null, actualCheckDigit: null, notes: [], error: "Code must be a string" };
  }

  const { code, notes } = normalizeEdrpou(raw);
  if (!/^(?:\d{8}|\d{10}|\d{12})$/.test(code)) {
    return { edrpou: code, type: null, headEdrpou: null, filialCode: null, isValid: false, expectedCheckDigit: null, actualCheckDigit: null, notes, error: "Expected 2-12 digits (8, 10, or 12 after zero-padding)" };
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
    notes,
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
  const samples = inputs.length ? inputs : ["14360570", "32112", "OOO32II2", "ЄДРПОУ: 0003-2112", "1436057001", "143605700001"];
  const results = samples.map(validateEdrpou);

  if (asJson) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    for (const r of results) {
      const tag = r.type ? `[${r.type}${r.filialCode ? `, filial=${r.filialCode}` : ""}]` : "";
      const noteStr = r.notes.length ? ` (${r.notes.join("; ")})` : "";
      console.log(`${r.edrpou.padEnd(14)} ${r.isValid ? "VALID" : "INVALID"} ${tag}${noteStr}` + (r.error ? ` -> ${r.error}` : ""));
    }
  }
  process.exit(results.every(r => r.isValid) ? 0 : 1);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { computeCheckDigit, isValidEdrpou, normalizeEdrpou, validateEdrpou };
}
