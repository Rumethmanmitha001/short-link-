const test = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL =
    process.env.API_BASE_URL || "http://localhost:8083";

let authToken;

test.before(async () => {
    const user = {
        username: `url-api-test-${Date.now()}`,
        email: `url-api-test-${Date.now()}@example.com`,
        password: "integration-test-password"
    };

    const registerResponse = await fetch(
        `${BASE_URL}/api/register`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(user)
        }
    );

    assert.equal(registerResponse.status, 201, "Test user registration should succeed");

    const loginResponse = await fetch(
        `${BASE_URL}/api/login`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: user.email,
                password: user.password
            })
        }
    );

    assert.equal(loginResponse.status, 200, "Test user login should succeed");
    authToken = (await loginResponse.json()).token;
    assert.ok(authToken, "Login should return an authentication token");
});

// Test 1: Create and retrieve a shortened URL
test("should create a short URL and retrieve the original URL", async () => {

    const originalUrl =
        `https://example.com/?test=${Date.now()}`;

    // Create a short URL
    const createResponse = await fetch(
        `${BASE_URL}/api/shorten`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}`
            },
            body: JSON.stringify({
                longUrl: originalUrl
            })
        }
    );

    assert.ok(
        [200, 201].includes(createResponse.status),
        "URL creation should succeed"
    );

    const createData = await createResponse.json();

    // Extract the short code from the API response
    let shortCode =
        createData.shortCode || createData.short_code;

    if (!shortCode && createData.shortUrl) {
        shortCode = createData.shortUrl.split("/").pop();
    }

    assert.ok(shortCode, "API should return a short code");

    // Retrieve the original URL
    const retrieveResponse = await fetch(
        `${BASE_URL}/api/urls/${shortCode}`
    );

    assert.equal(retrieveResponse.status, 200);

    const retrieveData = await retrieveResponse.json();

    assert.equal(
        retrieveData.longUrl,
        originalUrl
    );
});


// Test 2: Reject an invalid URL
test("should reject an invalid URL", async () => {

    const response = await fetch(
        `${BASE_URL}/api/shorten`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}`
            },
            body: JSON.stringify({
                longUrl: "not-a-valid-url"
            })
        }
    );

    assert.ok(
        response.status >= 400 && response.status < 500,
        "Invalid URL should return a client error"
    );
});


// Test 3: Reject a request with missing URL
test("should reject a request with missing URL", async () => {

    const response = await fetch(
        `${BASE_URL}/api/shorten`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}`
            },
            body: JSON.stringify({})
        }
    );

    assert.ok(
        response.status >= 400 && response.status < 500,
        "Missing URL should return a client error"
    );
});


// Test 4: Return 404 for an unknown short code
test("should return 404 for an unknown short code", async () => {

    const response = await fetch(
        `${BASE_URL}/api/urls/unknown-test-code-12345`
    );

    assert.equal(response.status, 404);
});