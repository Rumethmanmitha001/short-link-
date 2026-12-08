
import threading
from consumer import start_consumer

from fastapi import FastAPI, HTTPException
from db import get_connection
from psycopg2 import Error, errors

app = FastAPI()


# Home route
@app.get("/")
def home():
    return {
        "message": "Analytics Service is running!"
    }


# Record a click
@app.post("/api/analytics/click/{short_code}")
def record_click(short_code: str):

    conn = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO url_analytics (
                short_code, total_clicks
            )
            VALUES (%s, 1)

            ON CONFLICT (short_code)
            DO UPDATE SET
                total_clicks = url_analytics.total_clicks + 1,
                last_clicked_at = CURRENT_TIMESTAMP

            RETURNING total_clicks;
        """, (short_code,))

        total = cursor.fetchone()[0]

        conn.commit()
        cursor.close()

        return {
            "shortCode": short_code,
            "totalClicks": total,
            "message": "Click recorded successfully"
        }

    except errors.ForeignKeyViolation:
        raise HTTPException(
            status_code=404,
            detail="Short URL not found"
        )

    except Error:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )

    finally:
        if conn:
            conn.close()


# Get analytics
@app.get("/api/analytics/{short_code}")
def get_analytics(short_code: str):

    conn = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT total_clicks
            FROM url_analytics
            WHERE short_code = %s;
        """, (short_code,))

        result = cursor.fetchone()

        cursor.close()

        return {
            "shortCode": short_code,
            "totalClicks": result[0] if result else 0
        }

    except Error:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )

    finally:
        if conn:
            conn.close()


@app.on_event("startup")
def startup_rabbitmq():

    consumer_thread = threading.Thread(
        target=start_consumer,
        args=(record_click,),
        daemon=True
    )

    consumer_thread.start()