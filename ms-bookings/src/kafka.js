const { Kafka, logLevel } = require('kafkajs');

// ✅ Configuration compatible Kafka 4 KRaft
const kafka = new Kafka({
    clientId: 'ms-bookings',
    brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
    connectionTimeout: 10000,
    requestTimeout: 30000,
    retry: {
        retries: 10,
        initialRetryTime: 2000,
        multiplier: 1.5,
        maxRetryTime: 30000
    },
    logLevel: logLevel.WARN
});

const producer = kafka.producer();
let connected = false;

async function connectProducer() {
    let attempts = 0;
    while (attempts < 10) {
        try {
            await producer.connect();
            connected = true;
            console.log('[ms-bookings] Kafka producer connecté (Kafka 4)');
            return;
        } catch (err) {
            attempts++;
            console.log(`[ms-bookings] Kafka tentative ${attempts}/10 — retry dans 3s...`);
            await new Promise(r => setTimeout(r, 3000));
        }
    }
    console.error('[ms-bookings] Kafka non disponible — mode dégradé');
}

async function publishEvent(topic, data) {
    if (!connected) return;
    try {
        await producer.send({
            topic,
            messages: [{ value: JSON.stringify({ ...data, timestamp: new Date().toISOString() }) }]
        });
        console.log(`[ms-bookings] Event publié → topic: ${topic}`);
    } catch (err) {
        console.error(`[ms-bookings] Erreur publication Kafka: ${err.message}`);
    }
}

module.exports = { connectProducer, publishEvent };