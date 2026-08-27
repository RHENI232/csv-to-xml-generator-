/**
 * Configuration Module
 *
 * Save configuration to JSON and load configuration
 * from JSON text.
 *
 * Direct port of config.py.
 */


/**
 * Convert a configuration object into a formatted
 * JSON string.
 *
 * @param {object} configuration - The configuration.
 * @returns {string} Formatted JSON text.
 */
function saveConfiguration(configuration) {

    return JSON.stringify(
        configuration,
        null,
        4
    );
}


/**
 * Parse JSON text into a configuration object.
 *
 * @param {string} jsonText - The raw JSON string.
 * @returns {object} The parsed configuration.
 * @throws {Error} When the JSON is invalid.
 */
function loadConfiguration(jsonText) {

    try {

        const configuration = JSON.parse(jsonText);
        return configuration;

    } catch (error) {

        throw new Error(
            "Invalid configuration JSON."
        );
    }
}


/**
 * Trigger a file download in the browser.
 *
 * @param {string} content - The file content.
 * @param {string} filename - The download filename.
 * @param {string} mimeType - The MIME type.
 */
function downloadFile(content, filename, mimeType) {

    const blob = new Blob(
        [content],
        { type: mimeType }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

