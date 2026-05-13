const { usersClient, bookingsClient, notifsClient, grpcCall } = require('./grpc-clients');

const resolvers = {

    // ── QUERIES ──────────────────────────────────────────────

    user: async ({ id }) => {
        const res = await grpcCall(usersClient, 'GetUser', { id });
        return res.success ? res : null;
    },

    users: async () => {
        const res = await grpcCall(usersClient, 'GetAllUsers', {});
        return res.users || [];
    },

    booking: async ({ id }) => {
        const res = await grpcCall(bookingsClient, 'GetBooking', { id });
        return res.success ? res : null;
    },

    bookings: async ({ user_id, status }) => {
        const res = await grpcCall(bookingsClient, 'ListBookings', {
            user_id,
            status: status || ''
        });
        return res.bookings || [];
    },

    availability: async ({ resource, date }) => {
        return await grpcCall(bookingsClient, 'GetAvailable', { resource, date });
    },

    notifications: async ({ user_id }) => {
        const res = await grpcCall(notifsClient, 'GetNotifications', { user_id });
        return res.notifications || [];
    },

    // ── MUTATIONS ─────────────────────────────────────────────

    register: async ({ name, email, password }) => {
        const res = await grpcCall(usersClient, 'RegisterUser', { name, email, password });
        return res.success ? res : null;
    },

    login: async ({ email, password }) => {
        return await grpcCall(usersClient, 'LoginUser', { email, password });
    },

    createBooking: async ({ user_id, resource, date, time_slot }) => {
        return await grpcCall(bookingsClient, 'CreateBooking', { user_id, resource, date, time_slot });
    },

    cancelBooking: async ({ booking_id, user_id }) => {
        return await grpcCall(bookingsClient, 'CancelBooking', { booking_id, user_id });
    },

    markNotificationRead: async ({ notif_id }) => {
        const res = await grpcCall(notifsClient, 'MarkAsRead', { notif_id });
        return res.success ? res : null;
    }
};

module.exports = resolvers;