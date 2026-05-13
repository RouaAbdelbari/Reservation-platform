const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const { publishEvent } = require('./kafka');

const JWT_SECRET = process.env.JWT_SECRET || 'secret_dev_key';

// ── RegisterUser ──────────────────────────────────────────
async function RegisterUser(call, callback) {
    const { name, email, password } = call.request;

    if (!name || !email || !password) {
        return callback(null, {
            success: false,
            message: 'Champs manquants : name, email, password'
        });
    }

    try {
        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existing) {
            return callback(null, { success: false, message: 'Email déjà utilisé' });
        }

        const id = uuidv4();
        const hash = await bcrypt.hash(password, 10);

        db.prepare('INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)')
            .run(id, name, email, hash);

        // Publier l'événement Kafka
        await publishEvent('user.registered', { id, name, email });

        callback(null, { id, name, email, success: true, message: 'Utilisateur créé avec succès' });
    } catch (err) {
        callback(null, { success: false, message: err.message });
    }
}

// ── LoginUser ─────────────────────────────────────────────
async function LoginUser(call, callback) {
    const { email, password } = call.request;

    if (!email || !password) {
        return callback(null, { success: false, message: 'Email et mot de passe requis' });
    }

    try {
        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
        if (!user) {
            return callback(null, { success: false, message: 'Utilisateur introuvable' });
        }

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return callback(null, { success: false, message: 'Mot de passe incorrect' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        callback(null, {
            token,
            user_id: user.id,
            success: true,
            message: 'Connexion réussie'
        });
    } catch (err) {
        callback(null, { success: false, message: err.message });
    }
}

// ── GetUser ───────────────────────────────────────────────
function GetUser(call, callback) {
    const { id } = call.request;

    if (!id) {
        return callback(null, { success: false, message: 'ID requis' });
    }

    const user = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(id);

    if (!user) {
        return callback(null, { success: false, message: 'Utilisateur introuvable' });
    }

    callback(null, { ...user, success: true, message: 'OK' });
}

// ── GetAllUsers ───────────────────────────────────────────
function GetAllUsers(call, callback) {
    const users = db.prepare('SELECT id, name, email FROM users').all();
    callback(null, {
        users: users.map(u => ({ ...u, success: true, message: 'OK' }))
    });
}

module.exports = { RegisterUser, LoginUser, GetUser, GetAllUsers };