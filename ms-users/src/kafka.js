const { Kafka, logLevel } = require('kafkajs');

// ✅ Configuration compatible Kafka 4 KRaft
const kafka = new Kafka({
    clientId: 'ms-users',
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
            console.log('[ms-users] Kafka producer connecté (Kafka 4)');
            return;
        } catch (err) {
            attempts++;
            console.log(`[ms-users] Kafka tentative ${attempts}/10 — retry dans 3s...`);
            await new Promise(r => setTimeout(r, 3000));
        }
    }
    console.error('[ms-users] Kafka non disponible — mode dégradé (sans events)');
}

async function publishEvent(topic, data) {
    if (!connected) return;
    try {
        await producer.send({
            topic,
            messages: [{ value: JSON.stringify({ ...data, timestamp: new Date().toISOString() }) }]
        });
        console.log(`[ms-users] Event publié → topic: ${topic}`);
    } catch (err) {
        console.error(`[ms-users] Erreur publication Kafka: ${err.message}`);
    }
}

module.exports = { connectProducer, publishEvent };