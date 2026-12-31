# Ukrainian EDRPOU Validator (JavaScript)

A zero-dependency JavaScript validator for **Ukrainian registration codes (8-digit EDRPOU, 10-digit RNOKPP/IPN, and 12-digit 1993–1996 legacy codes)** working in **Node.js** and **browsers**.

## Supported Formats & Explanation (incl. 1993–1996)

| Length | Type | Checksum | Historical / Domain Context |
|---|---|---|---|
| **8 digits** | `edrpou-8` | **Full Mod-11** | Standard legal-entity EDRPOU (ЄДРПОУ, unified since 1996). Preserves leading zeros (e.g. `00032112`). |
| **10 digits** | `rnokpp-10` | **Full Mod-11** | Individual / FOP taxpayer ID (РНОКПП / ІПН, introduced 1994–1996). Uses weights `[-1, 5, 7, 9, 4, 6, 10, 5, 7]` on digits 1–9; `(sum % 11) % 10` = digit 10. |
| **12 digits** | `legacy-12` | **Format-only** | Legacy 1993–1996 enterprise/VAT-era 12-digit format before standardization. Validated as 12 ASCII digits (`checksumVerified: false`). |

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
