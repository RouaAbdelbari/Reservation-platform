const express = require('express');
const router = express.Router();
const { usersClient, bookingsClient, notifsClient, grpcCall } = require('./grpc-clients');

// ════════════════════════════════
//  USERS
// ════════════════════════════════

// POST /api/users/register
router.post('/users/register', async (req, res) => {
    try {
        const result = await grpcCall(usersClient, 'RegisterUser', req.body);
        res.status(result.success ? 201 : 400).json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// POST /api/users/login
router.post('/users/login', async (req, res) => {
    try {
        const result = await grpcCall(usersClient, 'LoginUser', req.body);
        res.status(result.success ? 200 : 401).json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/users
router.get('/users', async (req, res) => {
    try {
        const result = await grpcCall(usersClient, 'GetAllUsers', {});
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/users/:id
router.get('/users/:id', async (req, res) => {
    try {
        const result = await grpcCall(usersClient, 'GetUser', { id: req.params.id });
        res.status(result.success ? 200 : 404).json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ════════════════════════════════
//  BOOKINGS
// ════════════════════════════════

// POST /api/bookings
router.post('/bookings', async (req, res) => {
    try {
        const result = await grpcCall(bookingsClient, 'CreateBooking', req.body);
        res.status(result.success ? 201 : 400).json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/bookings  (query: user_id, status)
router.get('/bookings', async (req, res) => {
    try {
        const result = await grpcCall(bookingsClient, 'ListBookings', {
            user_id: req.query.user_id || '',
            status: req.query.status || ''
        });
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/bookings/:id
router.get('/bookings/:id', async (req, res) => {
    try {
        const result = await grpcCall(bookingsClient, 'GetBooking', { id: req.params.id });
        res.status(result.success ? 200 : 404).json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// DELETE /api/bookings/:id
router.delete('/bookings/:id', async (req, res) => {
    try {
        const result = await grpcCall(bookingsClient, 'CancelBooking', {
            booking_id: req.params.id,
            user_id: req.body.user_id || ''
        });
        res.status(result.success ? 200 : 400).json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/availability?resource=...&date=...
router.get('/availability', async (req, res) => {
    try {
        const result = await grpcCall(bookingsClient, 'GetAvailable', {
            resource: req.query.resource || '',
            date: req.query.date || ''
        });
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ════════════════════════════════
//  NOTIFICATIONS
// ════════════════════════════════

// GET /api/notifications?user_id=...
router.get('/notifications', async (req, res) => {
    if (!req.query.user_id) {
        return res.status(400).json({
            success: false,
            message: 'Le paramètre query user_id est requis'
        });
    }

    try {
        const result = await grpcCall(notifsClient, 'GetNotifications', {
            user_id: req.query.user_id || ''
        });
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// PATCH /api/notifications/:id/read
router.patch('/notifications/:id/read', async (req, res) => {
    try {
        const result = await grpcCall(notifsClient, 'MarkAsRead', { notif_id: req.params.id });
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
