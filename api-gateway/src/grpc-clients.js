const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const opts = {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
};

// Charger les 3 fichiers .proto
const usersDef = protoLoader.loadSync(path.join(__dirname, '../../proto/users.proto'), opts);
const bookingsDef = protoLoader.loadSync(path.join(__dirname, '../../proto/bookings.proto'), opts);
const notifsDef = protoLoader.loadSync(path.join(__dirname, '../../proto/notifications.proto'), opts);

const usersProto = grpc.loadPackageDefinition(usersDef).users;
const bookingsProto = grpc.loadPackageDefinition(bookingsDef).bookings;
const notifsProto = grpc.loadPackageDefinition(notifsDef).notifications;

// Adresses des microservices (via variables d'environnement ou localhost)
const USERS_ADDR = `${process.env.USERS_HOST || 'localhost'}:50051`;
const BOOKINGS_ADDR = `${process.env.BOOKINGS_HOST || 'localhost'}:50052`;
const NOTIFS_ADDR = `${process.env.NOTIFS_HOST || 'localhost'}:50053`;

// Créer les clients gRPC
const usersClient = new usersProto.UserService(USERS_ADDR, grpc.credentials.createInsecure());
const bookingsClient = new bookingsProto.BookingService(BOOKINGS_ADDR, grpc.credentials.createInsecure());
const notifsClient = new notifsProto.NotificationService(NOTIFS_ADDR, grpc.credentials.createInsecure());

console.log(`[api-gateway] gRPC clients → users:${USERS_ADDR} | bookings:${BOOKINGS_ADDR} | notifs:${NOTIFS_ADDR}`);

// Helper : transformer un appel gRPC callback en Promise
function grpcCall(client, method, data) {
    return new Promise((resolve, reject) => {
        client[method](data, (err, response) => {
            if (err) {
                console.error(`[api-gateway] gRPC error [${method}]:`, err.message);
                reject(err);
            } else {
                resolve(response);
            }
        });
    });
}

module.exports = { usersClient, bookingsClient, notifsClient, grpcCall };