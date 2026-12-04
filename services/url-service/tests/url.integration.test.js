
const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const app = require("../server");

let server;
let baseUrl;
let testUserId;
let testShortCode;

test.before(async () => {
    const userResult = await pool.query(
        `INSERT INTO users (username, email, password_hash)
         VALUES ($1, $2, $3)
         ON CONFLICT (email) DO UPDATE SET username = EXCLUDED.username
         RETURNING id`,
        ["url-service-test", "url-service-test@example.com", "test-password-hash"]
    );
    testUserId = userResult.rows[0].id;

    await new Promise((resolve) => {
        server = app.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
});

test.after(async () => {
    if (testShortCode) {
        await pool.query(
            "DELETE FROM urls WHERE short_code = $1",
            [testShortCode]
        );
    }
    if (testUserId) {
        await pool.query(
            "DELETE FROM users WHERE id = $1",
            [testUserId]
        );
    }
    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
    await pool.end();
});

test("Create and retrieve a short URL", async () => {

    const longUrl = "https://www.example.com";
    const token = jwt.sign(
        { userId: testUserId, email: "url-service-test@example.com" },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    // Create a short URL
    const createResponse = await fetch(
        `${baseUrl}/api/shorten`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ longUrl })
        }
    );

    assert.equal(createResponse.status, 201);

    const created = await createResponse.json();

    assert.ok(created.shortCode);
    testShortCode = created.shortCode;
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
        `${baseUrl}/api/urls/${created.shortCode}`
    );

    assert.equal(lookupResponse.status, 200);

    const retrieved = await lookupResponse.json();

    assert.equal(retrieved.longUrl, longUrl);
});
