
const test = require("node:test");
const assert = require("node:assert/strict");
const pool = require("../db");

const { after } = require("node:test");

after(async () => {
    await pool.end();
});

test("PostgreSQL connection works", async () => {
    const result = await pool.query("SELECT 1 AS value");

    assert.equal(result.rows[0].value, 1);
});

test("URLs table exists", async () => {
    const result = await pool.query(
        "SELECT to_regclass('public.urls') AS table_name"
    );

    assert.equal(result.rows[0].table_name, "urls");
});
