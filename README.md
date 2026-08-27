# CSV → XML Configurable Converter

A browser-based tool to convert CSV files into structured XML — with full control over element names, attributes, and field mapping.

No frameworks. No build step. No server. Just open `index.html` in any browser.

---

## Features

- 📂 **Upload any CSV file** — instant table preview
- ⚙️ **Configure XML structure** — set Root and Record element names
- 🔁 **Per-column mapping** — rename fields, choose `element` vs `attribute` output, include/exclude columns
- 💾 **Save & Load configuration** — export your mapping as JSON and reload it anytime
- ✅ **Validation** — checks XML naming rules and field integrity before generation
- 📄 **Generate formatted XML** — indented, UTF-8 encoded output with instant preview
- ⬇️ **Download XML** — save the generated file directly from the browser

---

## Getting Started

1. Clone or download this repository
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari)
3. Upload the sample [`examples/employees.csv`](examples/employees.csv) to try it out

No `npm install`, no Node.js, no dependencies required.

---

## Project Structure

```
csv-to-xml-generator/
├── index.html              # Main HTML page (entry point)
├── css/
│   └── styles.css          # All styling
├── js/
│   ├── app.js              # Main application controller
│   ├── csvParser.js        # CSV parsing (handles quoted fields, commas, etc.)
│   ├── xmlGenerator.js     # XML generation with escaping and indentation
│   ├── validator.js        # XML naming validation and config checks
│   └── config.js           # Save / Load / Download configuration
└── examples/
    └── employees.csv       # Sample CSV for quick testing
```

---

## Example

**Input CSV** (`employees.csv`):

```
id,name,department,salary
101,Arun,IT,45000
102,Priya,HR,40000
103,Ravi,IT,50000
```

**Output XML** (with `id` as attribute, others as elements):

```xml
<?xml version="1.0" encoding="utf-8"?>
<employees>
    <employee id="101">
        <name>Arun</name>
        <department>IT</department>
        <salary>45000</salary>
    </employee>
    <employee id="102">
        <name>Priya</name>
        <department>HR</department>
        <salary>40000</salary>
    </employee>
    <employee id="103">
        <name>Ravi</name>
        <department>IT</department>
        <salary>50000</salary>
    </employee>
</employees>
```

---

## License

MIT
