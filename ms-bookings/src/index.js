const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const handlers = require('./server');
const { connectProducer } = require('./kafka');

const PROTO_PATH = path.join(__dirname, '../../proto/bookings.proto');
const PORT = process.env.PORT || '50052';

const packageDef = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const bookingsProto = grpc.loadPackageDefinition(packageDef).bookings;

const server = new grpc.Server();
server.addService(bookingsProto.BookingService.service, {
    CreateBooking: handlers.CreateBooking,
    CancelBooking: handlers.CancelBooking,
    GetBooking: handlers.GetBooking,
    ListBookings: handlers.ListBookings,
    GetAvailable: handlers.GetAvailable
});

async function start() {
    await connectProducer();

    server.bindAsync(
        `0.0.0.0:${PORT}`,
        grpc.ServerCredentials.createInsecure(),
        (err, port) => {
            if (err) {
                console.error('[ms-bookings] Erreur démarrage gRPC:', err);
                process.exit(1);
            }
            console.log(`[ms-bookings] Serveur gRPC démarré sur le port ${port}`);
        }
    );
}

start();