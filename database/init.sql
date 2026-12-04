
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS urls (
    id SERIAL PRIMARY KEY,
    short_code VARCHAR(20) UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS analytics (
    short_code VARCHAR(20) PRIMARY KEY,
    total_clicks INTEGER NOT NULL DEFAULT 0,
    last_clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (short_code)
        REFERENCES urls(short_code)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_urls_user_id
ON urls(user_id);
