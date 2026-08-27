/**
 * Main Application Controller
 *
 * Coordinates the multi-step CSV → XML conversion flow.
 * Mirrors the logic of app.py.
 */


// ---------------------------------------------------------
// APPLICATION STATE
// ---------------------------------------------------------

const state = {
    data: null,           // Parsed CSV { headers, rows }
    rootName: "employees",
    recordName: "employee",
    loadedFields: {},     // Saved field overrides
};


// ---------------------------------------------------------
// DOM REFERENCES
// ---------------------------------------------------------

const dom = {

    // Step 1 — CSV Upload
    csvInput: document.getElementById(
        "csv-input"
    ),
    csvPreviewSection: document.getElementById(
        "csv-preview-section"
    ),
    csvTable: document.getElementById(
        "csv-table"
    ),
    csvAlert: document.getElementById(
        "csv-alert"
    ),

    // Step 2 — XML Configuration
    step2: document.getElementById("step-2"),
    rootInput: document.getElementById(
        "root-input"
    ),
    recordInput: document.getElementById(
        "record-input"
    ),
    columnMappings: document.getElementById(
        "column-mappings"
    ),
    configPreview: document.getElementById(
        "config-preview"
    ),

    // Configuration Management
    configSection: document.getElementById(
        "config-section"
    ),
    saveConfigBtn: document.getElementById(
        "save-config-btn"
    ),
    configFileInput: document.getElementById(
        "config-file-input"
    ),
    loadConfigBtn: document.getElementById(
        "load-config-btn"
    ),
    resetConfigBtn: document.getElementById(
        "reset-config-btn"
    ),
    configAlert: document.getElementById(
        "config-alert"
    ),

    // Step 3 — Validation
    step3: document.getElementById("step-3"),
    validateBtn: document.getElementById(
        "validate-btn"
    ),
    validationResults: document.getElementById(
        "validation-results"
    ),

    // Step 4 — Generate XML
    step4: document.getElementById("step-4"),
    generateBtn: document.getElementById(
        "generate-btn"
    ),
    xmlResults: document.getElementById(
        "xml-results"
    ),
    xmlPreview: document.getElementById(
        "xml-preview"
    ),
    downloadXmlBtn: document.getElementById(
        "download-xml-btn"
    ),
};


// ---------------------------------------------------------
// INITIALIZATION
// ---------------------------------------------------------

function init() {

    dom.rootInput.value = state.rootName;
    dom.recordInput.value = state.recordName;

    // CSV Upload
    dom.csvInput.addEventListener(
        "change",
        handleCsvUpload
    );

    // Root / Record input sync
    dom.rootInput.addEventListener(
        "input",
        () => {
            state.rootName = dom.rootInput.value;
            updateConfigPreview();
        }
    );

    dom.recordInput.addEventListener(
        "input",
        () => {
            state.recordName = dom.recordInput.value;
            updateConfigPreview();
        }
    );

    // Configuration Management
    dom.saveConfigBtn.addEventListener(
        "click",
        handleSaveConfig
    );

    dom.loadConfigBtn.addEventListener(
        "click",
        handleLoadConfig
    );

    dom.resetConfigBtn.addEventListener(
        "click",
        handleResetConfig
    );

    // Validation
    dom.validateBtn.addEventListener(
        "click",
        handleValidate
    );

    // Generate XML
    dom.generateBtn.addEventListener(
        "click",
        handleGenerate
    );

    // Download XML
    dom.downloadXmlBtn.addEventListener(
        "click",
        handleDownloadXml
    );
}


// ---------------------------------------------------------
// STEP 1: CSV UPLOAD
// ---------------------------------------------------------

function handleCsvUpload(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function (e) {

        const csvText = e.target.result;
        state.data = parseCSV(csvText);

        showAlert(
            dom.csvAlert,
            "CSV uploaded successfully!",
            "success"
        );

        renderCsvPreview();
        buildColumnMappings();
        updateConfigPreview();
        showConfiguredSections();
    };

    reader.readAsText(file);
}


/**
 * Render the CSV data as an HTML table.
 */
function renderCsvPreview() {

    const data = state.data;

    if (!data || data.headers.length === 0) {
        dom.csvPreviewSection.classList.add("hidden");
        return;
    }

    dom.csvPreviewSection.classList.remove("hidden");

    let html = "<table><thead><tr>";

    // Header row.
    for (const header of data.headers) {
        html += `<th>${escapeHtml(header)}</th>`;
    }

    html += "</tr></thead><tbody>";

    // Data rows.
    for (const row of data.rows) {

        html += "<tr>";

        for (let i = 0; i < data.headers.length; i++) {
            const value = i < row.length ? row[i] : "";
            html += `<td>${escapeHtml(value)}</td>`;
        }

        html += "</tr>";
    }

    html += "</tbody></table>";

    dom.csvTable.innerHTML = html;
}


// ---------------------------------------------------------
// STEP 2: COLUMN MAPPING
// ---------------------------------------------------------

/**
 * Build the column mapping controls for each CSV header.
 */
function buildColumnMappings() {

    const data = state.data;

    if (!data || data.headers.length === 0) {
        dom.columnMappings.innerHTML = "";
        return;
    }

    dom.columnMappings.innerHTML = "";

    for (const column of data.headers) {

        // Get previously loaded settings.
        const saved = state.loadedFields[column] || {};

        const defaultXmlName =
            saved.xml_name || column;

        const defaultType =
            saved.type || "element";

        const defaultEnabled =
            saved.enabled !== undefined
                ? saved.enabled
                : true;

        // --- Mapping Row ---

        const mappingRow = document.createElement(
            "div"
        );
        mappingRow.className = "column-mapping";

        // Column name
        const colNameDiv = document.createElement(
            "div"
        );
        colNameDiv.className = "column-name";
        colNameDiv.textContent = column;

        // XML Name input
        const xmlNameDiv = document.createElement(
            "div"
        );

        const xmlLabel = document.createElement(
            "label"
        );
        xmlLabel.textContent = "XML Name";
        xmlLabel.setAttribute(
            "for",
            `xml-name-${column}`
        );

        const xmlInput = document.createElement(
            "input"
        );
        xmlInput.type = "text";
        xmlInput.id = `xml-name-${column}`;
        xmlInput.value = defaultXmlName;
        xmlInput.dataset.column = column;
        xmlInput.addEventListener(
            "input",
            updateConfigPreview
        );

        xmlNameDiv.appendChild(xmlLabel);
        xmlNameDiv.appendChild(xmlInput);

        // Type select
        const typeDiv = document.createElement(
            "div"
        );

        const typeLabel = document.createElement(
            "label"
        );
        typeLabel.textContent = "Type";
        typeLabel.setAttribute(
            "for",
            `type-${column}`
        );

        const typeSelect = document.createElement(
            "select"
        );
        typeSelect.id = `type-${column}`;
        typeSelect.dataset.column = column;

        const optElement = document.createElement(
            "option"
        );
        optElement.value = "element";
        optElement.textContent = "element";

        const optAttribute = document.createElement(
            "option"
        );
        optAttribute.value = "attribute";
        optAttribute.textContent = "attribute";

        typeSelect.appendChild(optElement);
        typeSelect.appendChild(optAttribute);
        typeSelect.value = defaultType;

        typeSelect.addEventListener(
            "change",
            updateConfigPreview
        );

        typeDiv.appendChild(typeLabel);
        typeDiv.appendChild(typeSelect);

        mappingRow.appendChild(colNameDiv);
        mappingRow.appendChild(xmlNameDiv);
        mappingRow.appendChild(typeDiv);

        dom.columnMappings.appendChild(mappingRow);

        // --- Checkbox Row ---

        const checkRow = document.createElement(
            "div"
        );
        checkRow.className = "checkbox-row";

        const checkbox = document.createElement(
            "input"
        );
        checkbox.type = "checkbox";
        checkbox.id = `enabled-${column}`;
        checkbox.checked = defaultEnabled;
        checkbox.dataset.column = column;
        checkbox.addEventListener(
            "change",
            updateConfigPreview
        );

        const checkLabel = document.createElement(
            "label"
        );
        checkLabel.textContent =
            `Include '${column}'`;
        checkLabel.setAttribute(
            "for",
            `enabled-${column}`
        );

        checkRow.appendChild(checkbox);
        checkRow.appendChild(checkLabel);

        dom.columnMappings.appendChild(checkRow);
    }
}


/**
 * Read current field values from the UI.
 *
 * @returns {object[]}
 */
function getFieldsFromUI() {

    const data = state.data;

    if (!data || data.headers.length === 0) {
        return [];
    }

    const fields = [];

    for (const column of data.headers) {

        const xmlInput = document.getElementById(
            `xml-name-${column}`
        );
        const typeSelect = document.getElementById(
            `type-${column}`
        );
        const checkbox = document.getElementById(
            `enabled-${column}`
        );

        fields.push({
            csv_column: column,
            xml_name: xmlInput ? xmlInput.value : column,
            type: typeSelect
                ? typeSelect.value
                : "element",
            enabled: checkbox
                ? checkbox.checked
                : true,
        });
    }

    return fields;
}


/**
 * Build the current configuration object.
 *
 * @returns {object}
 */
function buildConfiguration() {

    return {
        root: state.rootName,
        record: state.recordName,
        fields: getFieldsFromUI(),
    };
}


/**
 * Update the JSON configuration preview.
 */
function updateConfigPreview() {

    const configuration = buildConfiguration();

    dom.configPreview.textContent =
        saveConfiguration(configuration);
}


/**
 * Show steps 2, 3, 4, and config management
 * after CSV is uploaded.
 */
function showConfiguredSections() {

    dom.step2.classList.remove("hidden");
    dom.configSection.classList.remove("hidden");
    dom.step3.classList.remove("hidden");
    dom.step4.classList.remove("hidden");
}


// ---------------------------------------------------------
// CONFIGURATION MANAGEMENT
// ---------------------------------------------------------

/**
 * Save the current configuration as a JSON download.
 */
function handleSaveConfig() {

    const configuration = buildConfiguration();
    const json = saveConfiguration(configuration);

    downloadFile(
        json,
        "employees_config.json",
        "application/json"
    );
}


/**
 * Load a configuration JSON file uploaded by the user.
 */
function handleLoadConfig() {

    const file = dom.configFileInput.files[0];

    if (!file) {

        showAlert(
            dom.configAlert,
            "Please select a configuration JSON file.",
            "warning"
        );
        return;
    }

    const reader = new FileReader();

    reader.onload = function (e) {

        try {

            const loaded = loadConfiguration(
                e.target.result
            );

            // Update root and record.
            state.rootName = loaded.root;
            state.recordName = loaded.record;

            dom.rootInput.value = state.rootName;
            dom.recordInput.value = state.recordName;

            // Convert fields to a lookup dictionary.
            state.loadedFields = {};

            for (const field of loaded.fields) {

                state.loadedFields[
                    field.csv_column
                ] = {
                    xml_name: field.xml_name,
                    type: field.type,
                    enabled: field.enabled,
                };
            }

            // Rebuild the column mapping UI.
            buildColumnMappings();
            updateConfigPreview();

            showAlert(
                dom.configAlert,
                "Configuration loaded successfully!",
                "success"
            );

        } catch (error) {

            showAlert(
                dom.configAlert,
                `Could not load configuration: ${error.message}`,
                "error"
            );
        }
    };

    reader.readAsText(file);
}


/**
 * Reset configuration to defaults.
 */
function handleResetConfig() {

    state.rootName = "employees";
    state.recordName = "employee";
    state.loadedFields = {};

    dom.rootInput.value = state.rootName;
    dom.recordInput.value = state.recordName;

    buildColumnMappings();
    updateConfigPreview();

    showAlert(
        dom.configAlert,
        "Configuration reset successfully!",
        "success"
    );
}


// ---------------------------------------------------------
// STEP 3: VALIDATION
// ---------------------------------------------------------

function handleValidate() {

    const configuration = buildConfiguration();

    const errors = validateConfiguration(
        state.data,
        configuration
    );

    dom.validationResults.innerHTML = "";

    if (errors.length > 0) {

        showAlert(
            dom.validationResults,
            "Configuration contains errors.",
            "error"
        );

        for (const error of errors) {
            showAlert(
                dom.validationResults,
                error,
                "warning"
            );
        }

    } else {

        showAlert(
            dom.validationResults,
            "Configuration is valid!",
            "success"
        );
    }
}


// ---------------------------------------------------------
// STEP 4: GENERATE XML
// ---------------------------------------------------------

let lastGeneratedXml = "";


function handleGenerate() {

    const configuration = buildConfiguration();

    const errors = validateConfiguration(
        state.data,
        configuration
    );

    dom.xmlResults.innerHTML = "";

    if (errors.length > 0) {

        showAlert(
            dom.xmlResults,
            "XML cannot be generated because " +
            "the configuration is invalid.",
            "error"
        );

        for (const error of errors) {
            showAlert(
                dom.xmlResults,
                error,
                "warning"
            );
        }

        dom.xmlPreview.classList.add("hidden");
        dom.downloadXmlBtn.classList.add("hidden");

    } else {

        lastGeneratedXml = generateXml(
            state.data,
            configuration
        );

        showAlert(
            dom.xmlResults,
            "XML generated successfully!",
            "success"
        );

        dom.xmlPreview.textContent = lastGeneratedXml;
        dom.xmlPreview.classList.remove("hidden");
        dom.downloadXmlBtn.classList.remove("hidden");
    }
}


function handleDownloadXml() {

    if (!lastGeneratedXml) {
        return;
    }

    downloadFile(
        lastGeneratedXml,
        "output.xml",
        "application/xml"
    );
}


// ---------------------------------------------------------
// UTILITY: ALERTS
// ---------------------------------------------------------

/**
 * Show an alert message inside a container element.
 *
 * @param {HTMLElement} container - The parent element.
 * @param {string} message - The alert message.
 * @param {"success"|"error"|"warning"} type
 */
function showAlert(container, message, type) {

    const alert = document.createElement("div");
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    container.appendChild(alert);
}


/**
 * Escape HTML special characters.
 *
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {

    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}


// ---------------------------------------------------------
// START
// ---------------------------------------------------------

document.addEventListener("DOMContentLoaded", init);

