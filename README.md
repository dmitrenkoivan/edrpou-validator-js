# Валідатор українського коду ЄДРПОУ (JavaScript)

## Українською

Валідатор без зовнішніх залежностей на JavaScript для **українських кодів ЄДРПОУ** — підтримує **8-значні коди головних юридичних осіб**, а також **10-значні та 12-значні коди філій (відокремлених підрозділів, 1993–1996)** — працює в **Node.js** і **браузерах**.

### Підтримувані формати та пояснення

| Довжина | Тип | Структура | Контрольний розряд |
|---|---|---|---|
| **8 цифр** | `edrpou-8` | `XXXXXXXX` (головна юридична особа) | **Повний Mod-11** за цифрами 1–8 (з урахуванням початкових нулів, напр. `00032112`). |
| **10 цифр** | `edrpou-10` | `XXXXXXXX` + `FF` (головний код + 2-значний номер філії) | **Повний Mod-11** за першими 8 цифрами (`headEdrpou`); останні 2 цифри — номер філії. |
| **12 цифр** | `edrpou-12` | `XXXXXXXX` + `FFFF` (головний код + 4-значний номер філії) | **Повний Mod-11** за першими 8 цифрами (`headEdrpou`); останні 4 цифри — номер філії. |

### Автоматична нормалізація вводу (Excel, OCR, друкарські помилки)

Перед перевіркою контрольного розряду `normalizeEdrpou()` автоматично виправляє типові помилки вводу та повертає застосовані кроки в полі `notes`:
- **Пропущені початкові нулі (2–7 цифр):** наприклад, після Excel `32112` → `00032112` (також `9` → `10`, `11` → `12` цифр).
- **Символи-двійники (OCR / розкладка):** латинські та кириличні `O`/`o`/`О`/`о` → `0`, `I`/`l`/`І` → `1` (напр. `OOO32II2` → `00032112`).
- **Зайвий текст, пробіли, дефіси:** напр. `ЄДРПОУ: 0003-2112` → `00032112`.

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

### Automatic Input Normalization (Excel, OCR, Typos)
Before computing the Mod-11 check digit, `normalizeEdrpou()` automatically cleans common input issues and records each step in `notes`:
- **Missing leading zeros (2–7 digits):** e.g., Excel-stripped `32112` → `00032112` (also `9` → `10`, `11` → `12` digits).
- **OCR / layout lookalikes:** Latin/Cyrillic `O`/`o`/`О`/`о` → `0`, `I`/`l`/`І` → `1` (e.g., `OOO32II2` → `00032112`).
- **Extra labels, spaces, punctuation:** e.g., `ЄДРПОУ: 0003-2112` → `00032112`.

### Quickstart
```bash
node edrpou.js 14360570 00032112 1436057001 143605700001 14360571
node test_edrpou.js
```

---

## Legislation & Official References / Законодавство та нормативна база

- [Постанова КМУ від 22.01.1996 № 118 «Про створення Єдиного державного реєстру підприємств та організацій України»](https://zakon.rada.gov.ua/laws/show/118-96-%D0%BF) *(Cabinet of Ministers Resolution No. 118 establishing EDRPOU)*
- [Закон України від 15.05.2003 № 755-IV «Про державну реєстрацію юридичних осіб, фізичних осіб - підприємців та громадських формувань»](https://zakon.rada.gov.ua/laws/show/755-15) *(Law of Ukraine No. 755-IV on State Registration)*

## License & Attribution / Ліцензія, зобов'язання та обмеження

Released under the [Apache-2.0 License](./LICENSE) (see [NOTICE](./NOTICE)).

**Зобов'язання та обмеження (Apache-2.0):**
- **Обов'язкове зазначення авторства:** При будь-якому використанні, копіюванні або розповсюдженні коду (повністю чи частково) необхідно зберігати файл [`LICENSE`](./LICENSE), заголовки авторських прав та копію файлу [`NOTICE`](./NOTICE) із згадкою **Ivan Dmytrenko** та посиланням на цей репозиторій.
- **Позначення змін:** Якщо ви змінюєте файли, необхідно чітко зазначити факт внесення змін.
- **Без прав на торговельну марку та гарантій:** Ліцензія не надає прав на використання імені автора для реклами/схвалення похідних продуктів; код надається «як є» («AS IS») без жодних гарантій.

**Obligations & Restrictions (Apache-2.0):**
- Must retain [`LICENSE`](./LICENSE), copyright headers, and a readable copy of [`NOTICE`](./NOTICE) mentioning **Ivan Dmytrenko** and this repository URL in any distribution or derivative work.
- Must state any changes made to modified files; no trademark/endorsement rights granted; provided "AS IS" without warranty.

## Related Projects

- [ua-bank-lookup](https://github.com/dmitrenkoivan/ua-bank-lookup) — Live Ukrainian bank lookup via NBU (`bank.gov.ua`) by IBAN, MFO, or EDRPOU
- [iban-validator](https://github.com/dmitrenkoivan/iban-validator) — Python library & CLI for ISO 13616 IBAN validation
- [isin-validator](https://github.com/dmitrenkoivan/isin-validator) — Python library & CLI for ISO 6166 ISIN validation
