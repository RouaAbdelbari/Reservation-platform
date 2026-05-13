const { v4: uuidv4 } = require('uuid');
const db = require('./db');
const { publishEvent } = require('./kafka');

const ALL_SLOTS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

// ── CreateBooking ─────────────────────────────────────────
async function CreateBooking(call, callback) {
    const { user_id, resource, date, time_slot } = call.request;

    if (!user_id || !resource || !date || !time_slot) {
        return callback(null, { success: false, message: 'Champs manquants' });
    }

    try {
        // Vérifier les conflits
        const conflict = db.prepare(`
      SELECT id FROM bookings
      WHERE resource = ? AND date = ? AND time_slot = ? AND status = 'confirmed'
    `).get(resource, date, time_slot);

        if (conflict) {
            return callback(null, {
                success: false,
                message: 'Ce créneau est déjà réservé pour cette ressource'
            });
        }

        const id = uuidv4();
        db.prepare(`
      INSERT INTO bookings (id, user_id, resource, date, time_slot, status)
      VALUES (?, ?, ?, ?, ?, 'confirmed')
    `).run(id, user_id, resource, date, time_slot);

        // Publier l'événement Kafka
        await publishEvent('booking.created', { id, user_id, resource, date, time_slot, status: 'confirmed' });

        callback(null, {
            id, user_id, resource, date, time_slot,
            status: 'confirmed',
            success: true,
            message: 'Réservation confirmée'
        });
    } catch (err) {
        callback(null, { success: false, message: err.message });
    }
}

// ── CancelBooking ─────────────────────────────────────────
async function CancelBooking(call, callback) {
    const { booking_id, user_id } = call.request;

    if (!booking_id || !user_id) {
        return callback(null, { success: false, message: 'booking_id et user_id requis' });
    }

    try {
        const booking = db.prepare(
            'SELECT * FROM bookings WHERE id = ? AND user_id = ?'
        ).get(booking_id, user_id);

        if (!booking) {
            return callback(null, { success: false, message: 'Réservation introuvable' });
        }

        if (booking.status === 'cancelled') {
            return callback(null, { success: false, message: 'Réservation déjà annulée' });
        }

        db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking_id);

        await publishEvent('booking.cancelled', { ...booking, status: 'cancelled' });

        callback(null, {
            ...booking,
            status: 'cancelled',
            success: true,
            message: 'Réservation annulée avec succès'
        });
    } catch (err) {
        callback(null, { success: false, message: err.message });
    }
}

// ── GetBooking ────────────────────────────────────────────
function GetBooking(call, callback) {
    const { id } = call.request;

    if (!id) return callback(null, { success: false, message: 'ID requis' });

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);

    if (!booking) return callback(null, { success: false, message: 'Réservation introuvable' });

    callback(null, { ...booking, success: true, message: 'OK' });
}

// ── ListBookings ──────────────────────────────────────────
function ListBookings(call, callback) {
    const { user_id, status } = call.request;

    let query = 'SELECT * FROM bookings WHERE 1=1';
    const params = [];

    if (user_id) { query += ' AND user_id = ?'; params.push(user_id); }
    if (status) { query += ' AND status = ?'; params.push(status); }

    query += ' ORDER BY created_at DESC';

    const bookings = db.prepare(query).all(...params);
    callback(null, {
        bookings: bookings.map(b => ({ ...b, success: true, message: 'OK' }))
    });
}

// ── GetAvailable ──────────────────────────────────────────
function GetAvailable(call, callback) {
    const { resource, date } = call.request;

    if (!resource || !date) {
        return callback(null, { resource: '', date: '', slots: [] });
    }

    const taken = db.prepare(`
    SELECT time_slot FROM bookings
    WHERE resource = ? AND date = ? AND status = 'confirmed'
  `).all(resource, date).map(r => r.time_slot);

    const available = ALL_SLOTS.filter(s => !taken.includes(s));

    callback(null, { resource, date, slots: available });
}

module.exports = { CreateBooking, CancelBooking, GetBooking, ListBookings, GetAvailable };