# Ukrainian EDRPOU Validator (JavaScript)

A zero-dependency JavaScript validator for **Ukrainian EDRPOU (ЄДРПОУ)** codes—supporting **8-digit head-entity codes** as well as **10-digit and 12-digit branch (filial) codes (1993–1996)**—working in **Node.js** and **browsers**.

## Supported Formats & Explanation (incl. 1993–1996 Filial Codes)

| Length | Type | Structure | Checksum |
|---|---|---|---|
| **8 digits** | `edrpou-8` | `XXXXXXXX` (head legal entity) | **Full Mod-11** on digits 1–8 (preserving leading zeros, e.g. `00032112`). |
| **10 digits** | `edrpou-10` | `XXXXXXXX` + `FF` (head + 2-digit filial) | **Full Mod-11** on the first 8 digits (`headEdrpou`); last 2 digits are the filial number. |
| **12 digits** | `edrpou-12` | `XXXXXXXX` + `FFFF` (head + 4-digit filial) | **Full Mod-11** on the first 8 digits (`headEdrpou`); last 4 digits are the filial number. |

## Checksum Algorithm

1. Verify the input is exactly **8 ASCII digits** (preserving leading zeros, e.g., `00032112`).
2. Select weights based on numeric range:
   - `< 30000000` or `> 60000000`: base weights `[1, 2, 3, 4, 5, 6, 7]`, shifted `[3, 4, 5, 6, 7, 8, 9]`.
   - `30000000 .. 60000000`: base weights `[7, 1, 2, 3, 4, 5, 6]`, shifted `[9, 3, 4, 5, 6, 7, 8]`.
3. Compute `sum(digit[i] * weight[i]) % 11`. If `10`, recalculate with shifted weights (if still `10`, check digit is `0`).

## Quickstart

```bash
# CLI
node edrpou.js 14360570 00032112 14360571
node edrpou.js 14360570 --json

# Run unit tests
node test_edrpou.js
```

### Use as a JS library
```js
const { isValidEdrpou, validateEdrpou } = require("./edrpou.js");

console.log(isValidEdrpou("14360570")); // true
console.log(validateEdrpou("14360571"));
```

## License & Attribution

Released under the [Apache-2.0 License](./LICENSE) (see [NOTICE](./NOTICE) for required attribution to Ivan Dmytrenko and this repository).

## Related Projects

- [ua-bank-lookup](https://github.com/dmitrenkoivan/ua-bank-lookup) — Live Ukrainian bank lookup via NBU (`bank.gov.ua`) by IBAN, MFO, or EDRPOU
- [iban-validator](https://github.com/dmitrenkoivan/iban-validator) — Python library & CLI for ISO 13616 IBAN validation
- [isin-validator](https://github.com/dmitrenkoivan/isin-validator) — Python library & CLI for ISO 6166 ISIN validation
