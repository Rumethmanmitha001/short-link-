
const test = require("node:test");
const assert = require("node:assert/strict");

const {
    isValidUrl,
    generateShortCode
} = require("../../urlUtils");

// Test 1: Accept valid HTTP URL
test("Should accept valid HTTP URL", () => {

    assert.equal(
        isValidUrl("http://google.com"),
        true
    );

});

// Test 2: Accept valid HTTPS URL
test("Should accept valid HTTPS URL", () => {

    assert.equal(
        isValidUrl("https://google.com"),
        true
    );

});

// Test 3: Reject invalid URL
test("Should reject invalid URL", () => {

    assert.equal(
        isValidUrl("invalid-url"),
        false
    );

});

// Test 4: Reject empty URL
test("Should reject empty URL", () => {

    assert.equal(
        isValidUrl(""),
        false
    );

});

// Test 5: Reject unsupported protocols
test("Should reject FTP URLs", () => {

    assert.equal(
        isValidUrl("ftp://example.com"),
        false
    );

});

// Test 6: Generate an 8-character short code
test("Should generate an 8-character short code", () => {

    const code = generateShortCode();

    assert.equal(code.length, 8);

});

// Test 7: Short code should contain hexadecimal characters
test("Should generate a hexadecimal short code", () => {

    const code = generateShortCode();

    assert.match(code, /^[a-f0-9]{8}$/);

});
