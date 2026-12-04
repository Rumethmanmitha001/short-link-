
const test = require("node:test");
const assert = require("node:assert/strict");
const pool = require("../db");

const BASE_URL = "http://localhost:3000";

test("Create and retrieve a short URL", async () => {

    const longUrl = "https://www.example.com";

    // Create a short URL
    const createResponse = await fetch(
        `${BASE_URL}/api/shorten`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ longUrl })
        }
    );

    assert.equal(createResponse.status, 201);

    const created = await createResponse.json();

    assert.ok(created.shortCode);
    assert.equal(created.longUrl, longUrl);

    // Verify that PostgreSQL saved the URL
    const dbResult = await pool.query(
        "SELECT original_url FROM urls WHERE short_code = $1",
        [created.shortCode]
    );

    assert.equal(dbResult.rows.length, 1);
    assert.equal(dbResult.rows[0].original_url, longUrl);

    // Retrieve the URL through the API
    const lookupResponse = await fetch(
        `${BASE_URL}/api/urls/${created.shortCode}`
    );

    assert.equal(lookupResponse.status, 200);

    const retrieved = await lookupResponse.json();

    assert.equal(retrieved.longUrl, longUrl);
});
