const { after } = require("node:test");

after(async () => {
    await pool.end();
});