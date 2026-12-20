
const crypto = require("crypto");

// Validate HTTP and HTTPS URLs
function isValidUrl(value) {

    if (typeof value !== "string" || !value.trim()) {
        return false;
    }

    try {

        const parsedUrl = new URL(value);

        return (
            parsedUrl.protocol === "http:" ||
            parsedUrl.protocol === "https:"
        );

    } catch (error) {

        return false;

    }
}

// Generate an 8-character short code
function generateShortCode() {

    return crypto.randomBytes(4).toString("hex");

}

module.exports = {
    isValidUrl,
    generateShortCode
};
