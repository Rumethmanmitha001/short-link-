
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const pool = require("./db");
const authenticateToken = require("./middleware/auth");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("URL Shortener API is running!");
});

// Create short URL
app.post("/api/shorten", authenticateToken, async (req, res) => {

    const { longUrl } = req.body;
    const userId = req.user.userId;

    if (!longUrl) {
        return res.status(400).json({
            error: "Please provide a URL"
        });
    }

    let parsedUrl;

    try {
        parsedUrl = new URL(longUrl);
    } catch {
        return res.status(400).json({
            error: "Invalid URL"
        });
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return res.status(400).json({
            error: "Only HTTP and HTTPS URLs are allowed"
        });
    }

    const shortCode = crypto
        .randomBytes(4)
        .toString("hex");

    try {

        await pool.query(
            `INSERT INTO urls
            (short_code, original_url, user_id)
            VALUES ($1, $2, $3)`,
            [shortCode, longUrl, userId]
        );

        res.status(201).json({
            longUrl: longUrl,
            shortCode: shortCode,
            shortUrl: `http://localhost:3001/${shortCode}`
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Unable to save URL"
        });
    }
});

// Get original URL using short code
app.get("/api/urls/:shortCode", async (req, res) => {

    const { shortCode } = req.params;

    try {

        const result = await pool.query(
            "SELECT original_url FROM urls WHERE short_code = $1",
            [shortCode]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Short URL not found"
            });
        }

        res.json({
            shortCode: shortCode,
            longUrl: result.rows[0].original_url
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Database lookup failed"
        });
    }
});


app.get("/health/db", async (req, res) => {
    try {
        // Test the PostgreSQL connection
        await pool.query("SELECT 1");

        return res.status(200).json({
            service: "url-service",
            database: "connected",
            status: "healthy"
        });

    } catch (error) {
        console.error(
            "Database health check failed:",
            error.message
        );

        return res.status(503).json({
            service: "url-service",
            database: "disconnected",
            status: "unhealthy"
        });
    }
});


// Start server when executed directly
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`URL Service running at http://localhost:${PORT}`);
    });
}

module.exports = app;
