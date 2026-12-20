const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const jwt = require("jsonwebtoken");
const pool = require("../../db");
const app = require("../../server");

let server;
let baseUrl;
let userId;
let shortCode;
let authToken;

test.before(async () => {
    const schema = fs.readFileSync(
        path.resolve(__dirname, "../../../../database/init.sql"),
        "utf8"
    );
    await pool.query(schema);

    const userResult = await pool.query(
        `INSERT INTO users (username, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [
            "url-api-test",
            `url-api-test-${Date.now()}@example.com`,
            "test-password-hash"
        ]
    );
    userId = userResult.rows[0].id;

    authToken = jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    await new Promise((resolve) => {
        server = app.listen(0, "127.0.0.1", resolve);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
    if (shortCode) {
        await pool.query(
            "DELETE FROM urls WHERE short_code = $1",
            [shortCode]
        );
    }
    if (userId) {
        await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    }
    if (server) {
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    }
    await pool.end();
});

// Test 1: Create and retrieve a shortened URL
test("should create a short URL and retrieve the original URL", async () => {

    const originalUrl =
        `https://example.com/?test=${Date.now()}`;

    // Create a short URL
    const createResponse = await fetch(
        `${baseUrl}/api/shorten`,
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
    let responseShortCode =
        createData.shortCode || createData.short_code;

    if (!responseShortCode && createData.shortUrl) {
        responseShortCode = createData.shortUrl.split("/").pop();
    }

    assert.ok(responseShortCode, "API should return a short code");
    shortCode = responseShortCode;

    // Retrieve the original URL
    const retrieveResponse = await fetch(
        `${baseUrl}/api/urls/${shortCode}`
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
        `${baseUrl}/api/shorten`,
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

    assert.equal(response.status, 400, "Invalid URL should return 400");
});


// Test 3: Reject a request with missing URL
test("should reject a request with missing URL", async () => {

    const response = await fetch(
        `${baseUrl}/api/shorten`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}`
            },
            body: JSON.stringify({})
        }
    );

    assert.equal(response.status, 400, "Missing URL should return 400");
});


// Test 4: Return 404 for an unknown short code
test("should return 404 for an unknown short code", async () => {

    const response = await fetch(
        `${baseUrl}/api/urls/unknown-test-code-12345`
    );

    assert.equal(response.status, 404);
});