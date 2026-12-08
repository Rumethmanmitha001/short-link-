
import os
import json
import time
import pika

QUEUE_NAME = "click_events"


def start_consumer(record_click):

    while True:

        connection = None

        try:

            credentials = pika.PlainCredentials(
                os.environ["RABBITMQ_USER"],
                os.environ["RABBITMQ_PASSWORD"]
            )

            connection = pika.BlockingConnection(
                pika.ConnectionParameters(
                    host=os.getenv(
                        "RABBITMQ_HOST", "rabbitmq"
                    ),
                    port=5672,
                    credentials=credentials,
                    heartbeat=60
                )
            )

            channel = connection.channel()

            channel.queue_declare(
                queue=QUEUE_NAME,
                durable=True
            )

            channel.basic_qos(prefetch_count=1)

            def callback(ch, method, properties, body):

                try:
                    event = json.loads(body)

                    short_code = event["shortCode"]

                    if event["event"] != "url_clicked":
                        raise ValueError("Invalid event type")

                    if not isinstance(short_code, str) or not short_code:
                        raise ValueError("Invalid short code")

                except (ValueError, KeyError, TypeError):

                    print("Invalid message rejected", flush=True)

                    ch.basic_nack(
                        delivery_tag=method.delivery_tag,
                        requeue=False
                    )

                    return

                try:

                    record_click(short_code)

                    ch.basic_ack(
                        delivery_tag=method.delivery_tag
                    )

                    print(
                        f"Click event processed: {short_code}",
                        flush=True
                    )

                except Exception as error:

                    print(
                        f"Processing failed: {error}",
                        flush=True
                    )

                    ch.basic_nack(
                        delivery_tag=method.delivery_tag,
                        requeue=True
                    )

                    ch.stop_consuming()

            channel.basic_consume(
                queue=QUEUE_NAME,
                on_message_callback=callback,
                auto_ack=False
            )

            print(
                "Waiting for RabbitMQ click events...",
                flush=True
            )

            channel.start_consuming()

        except Exception as error:

            print(
                f"RabbitMQ consumer error: {error}",
                flush=True
            )

        finally:

            if connection and connection.is_open:
                connection.close()

        time.sleep(5)
