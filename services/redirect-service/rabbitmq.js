
const amqp = require("amqplib");

const QUEUE_NAME = "click_events";

let connection;
let channel;

// Connect to RabbitMQ
async function connectRabbitMQ() {
    try {
        const username = encodeURIComponent(
            process.env.RABBITMQ_USER
        );

        const password = encodeURIComponent(
            process.env.RABBITMQ_PASSWORD
        );

        const host = process.env.RABBITMQ_HOST || "rabbitmq";

        const rabbitmqUrl =
            `amqp://${username}:${password}@${host}:5672`;

        connection = await amqp.connect(rabbitmqUrl);

        connection.on("error", (error) => {
            console.error("RabbitMQ connection error:", error.message);
            channel = null;
        });

        connection.on("close", () => {
            console.log("RabbitMQ connection closed");
            channel = null;
        });

        channel = await connection.createConfirmChannel();

        channel.on("error", (error) => {
            console.error("RabbitMQ channel error:", error.message);
        });

        channel.on("close", () => {
            channel = null;
        });

        await channel.assertQueue(QUEUE_NAME, {
            durable: true
        });

        console.log("Connected to RabbitMQ");

    } catch (error) {
        channel = null;
        console.error(
            "RabbitMQ connection failed:",
            error.message
        );
    }
}

// Publish a click event
async function publishClickEvent(shortCode) {

    if (!channel) {
        console.error("RabbitMQ channel is unavailable");
        return false;
    }

    const event = {
        shortCode: shortCode,
        event: "url_clicked",
        timestamp: new Date().toISOString()
    };

    try {
        const activeChannel = channel;

        activeChannel.sendToQueue(
            QUEUE_NAME,
            Buffer.from(JSON.stringify(event)),
            {
                persistent: true,
                contentType: "application/json"
            }
        );

        await activeChannel.waitForConfirms();

        console.log("Click event published:", shortCode);
        return true;

    } catch (error) {
        console.error(
            "Failed to publish click event:",
            error.message
        );

        return false;
    }
}

module.exports = {
    connectRabbitMQ,
    publishClickEvent
};
