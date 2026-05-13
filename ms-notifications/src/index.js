const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const handlers = require('./server');
const { startConsumer } = require('./kafka-consumer');
const { getDb } = require('./db');

const PROTO_PATH = path.join(__dirname, '../../proto/notifications.proto');
const PORT = process.env.PORT || '50053';

const packageDef = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const notifsProto = grpc.loadPackageDefinition(packageDef).notifications;

const server = new grpc.Server();
server.addService(notifsProto.NotificationService.service, {
    GetNotifications: handlers.GetNotifications,
    MarkAsRead: handlers.MarkAsRead
});

async function start() {
    // Initialiser RxDB d'abord
    await getDb();

    // Démarrer le consumer Kafka 4
    await startConsumer();

    server.bindAsync(
        `0.0.0.0:${PORT}`,
        grpc.ServerCredentials.createInsecure(),
        (err, port) => {
            if (err) {
                console.error('[ms-notifications] Erreur démarrage gRPC:', err);
                process.exit(1);
            }
            console.log(`[ms-notifications] Serveur gRPC démarré sur le port ${port}`);
        }
    );
}

start();