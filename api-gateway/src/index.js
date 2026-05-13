const express = require('express');
const { createHandler } = require('graphql-http/lib/use/express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const restRoutes = require('./rest-routes');
const schema = require('./graphql-schema');
const resolvers = require('./graphql-resolvers');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// ── REST API ──────────────────────────────────────────────
app.use('/api', restRoutes);

// ── GraphQL ───────────────────────────────────────────────
app.use('/graphql', createHandler({
    schema,
    rootValue: resolvers
}));

// ── FRONTEND ──────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Health check ──────────────────────────────────────────
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'api-gateway',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`[api-gateway] Démarré sur http://localhost:${PORT}`);
    console.log(`REST    → http://localhost:${PORT}/api`);
    console.log(`GraphQL → http://localhost:${PORT}/graphql`);
    console.log(`Health  → http://localhost:${PORT}/health`);
});