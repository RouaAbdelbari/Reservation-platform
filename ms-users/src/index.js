const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const handlers = require('./server');
const { connectProducer } = require('./kafka');

const PROTO_PATH = path.join(__dirname, '../../proto/users.proto');
const PORT = process.env.PORT || '50051';

const packageDef = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const usersProto = grpc.loadPackageDefinition(packageDef).users;

const server = new grpc.Server();
server.addService(usersProto.UserService.service, {
    RegisterUser: handlers.RegisterUser,
    LoginUser: handlers.LoginUser,
    GetUser: handlers.GetUser,
    GetAllUsers: handlers.GetAllUsers
});

async function start() {
    await connectProducer();

    server.bindAsync(
        `0.0.0.0:${PORT}`,
        grpc.ServerCredentials.createInsecure(),
        (err, port) => {
            if (err) {
                console.error('[ms-users] Erreur démarrage gRPC:', err);
                process.exit(1);
            }

            server.start(); // 🔥 IMPORTANT (fix principal)

            console.log(`[ms-users] gRPC démarré sur 0.0.0.0:${port}`);
        }
    );
}

start();