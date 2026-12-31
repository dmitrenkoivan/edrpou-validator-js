# Валідатор українського коду ЄДРПОУ (JavaScript)

## Українською

Валідатор без зовнішніх залежностей на JavaScript для **українських кодів ЄДРПОУ** — підтримує **8-значні коди головних юридичних осіб**, а також **10-значні та 12-значні коди філій (відокремлених підрозділів, 1993–1996)** — працює в **Node.js** і **браузерах**.

### Підтримувані формати та пояснення

| Довжина | Тип | Структура | Контрольний розряд |
|---|---|---|---|
| **8 цифр** | `edrpou-8` | `XXXXXXXX` (головна юридична особа) | **Повний Mod-11** за цифрами 1–8 (з урахуванням початкових нулів, напр. `00032112`). |
| **10 цифр** | `edrpou-10` | `XXXXXXXX` + `FF` (головний код + 2-значний номер філії) | **Повний Mod-11** за першими 8 цифрами (`headEdrpou`); останні 2 цифри — номер філії. |
| **12 цифр** | `edrpou-12` | `XXXXXXXX` + `FFFF` (головний код + 4-значний номер філії) | **Повний Mod-11** за першими 8 цифрами (`headEdrpou`); останні 4 цифри — номер філії. |

### Швидкий старт

```bash
# CLI
node edrpou.js 14360570 00032112 1436057001 143605700001 14360571
node edrpou.js 14360570 --json

# Запуск модульних тестів
node test_edrpou.js
```

### Використання як JS-бібліотека
```js
const { isValidEdrpou, validateEdrpou } = require("./edrpou.js");

console.log(isValidEdrpou("14360570")); // true
console.log(validateEdrpou("1436057001"));
```

---

## English

A zero-dependency JavaScript validator for **Ukrainian EDRPOU (ЄДРПОУ)** codes—supporting **8-digit head-entity codes** as well as **10-digit and 12-digit branch (filial) codes (1993–1996)**—working in **Node.js** and **browsers**.

### Quickstart
```bash
node edrpou.js 14360570 00032112 1436057001 143605700001 14360571
node test_edrpou.js
```

---

## License & Attribution / Ліцензія та авторство

Released under the [Apache-2.0 License](./LICENSE) (see [NOTICE](./NOTICE) for required attribution to Ivan Dmytrenko and this repository).

## Related Projects

- [ua-bank-lookup](https://github.com/dmitrenkoivan/ua-bank-lookup) — Live Ukrainian bank lookup via NBU (`bank.gov.ua`) by IBAN, MFO, or EDRPOU
- [iban-validator](https://github.com/dmitrenkoivan/iban-validator) — Python library & CLI for ISO 13616 IBAN validation
- [isin-validator](https://github.com/dmitrenkoivan/isin-validator) — Python library & CLI for ISO 6166 ISIN validation
