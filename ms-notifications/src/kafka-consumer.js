const { Kafka, logLevel } = require('kafkajs');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('./db');

// ✅ Configuration compatible Kafka 4 KRaft
const kafka = new Kafka({
    clientId: 'ms-notifications',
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

// ✅ Fix kafkajs + Kafka 4 : options sessionTimeout et heartbeatInterval
const consumer = kafka.consumer({
    groupId: 'notifications-group',
    sessionTimeout: 30000,
    heartbeatInterval: 3000,
    rebalanceTimeout: 60000,
    metadataMaxAge: 10000
});

async function startConsumer() {
    let attempts = 0;

    // Boucle de reconnexion
    while (attempts < 15) {
        try {
            await consumer.connect();
            console.log('[ms-notifications] Kafka consumer connecté (Kafka 4)');
            break;
        } catch (err) {
            attempts++;
            console.log(`[ms-notifications] Tentative ${attempts}/15 — retry dans 5s...`);
            await new Promise(r => setTimeout(r, 5000));
        }
    }

    if (attempts >= 15) {
        console.error('[ms-notifications] Impossible de se connecter à Kafka');
        return;
    }

    // S'abonner aux 3 topics
    await consumer.subscribe({
        topics: ['booking.created', 'booking.cancelled', 'user.registered'],
        fromBeginning: false
    });

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const data = JSON.parse(message.value.toString());
                const db = await getDb();

                let notifMessage = '';
                let type = '';
                let targetUserId = data.user_id || data.id;

                switch (topic) {
                    case 'booking.created':
                        type = 'booking_confirmed';
                        notifMessage = `Réservation confirmée : ${data.resource} le ${data.date} à ${data.time_slot}.`;
                        break;
                    case 'booking.cancelled':
                        type = 'booking_cancelled';
                        notifMessage = `Réservation annulée : ${data.resource} le ${data.date}.`;
                        break;
                    case 'user.registered':
                        type = 'welcome';
                        notifMessage = `Bienvenue ${data.name} ! Votre compte a été créé avec succès.`;
                        break;
                    default:
                        return;
                }

                await db.notifications.insert({
                    id: uuidv4(),
                    user_id: targetUserId,
                    type,
                    message: notifMessage,
                    read: false,
                    created_at: new Date().toISOString()
                });

                console.log(`[ms-notifications] Notification créée — topic: ${topic}, user: ${targetUserId}`);
            } catch (err) {
                console.error('[ms-notifications] Erreur traitement message:', err.message);
            }
        }
    });
}

module.exports = { startConsumer };