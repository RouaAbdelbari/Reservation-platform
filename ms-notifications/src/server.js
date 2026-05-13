const { getDb } = require('./db');

// ── GetNotifications ──────────────────────────────────────
async function GetNotifications(call, callback) {
    const { user_id } = call.request;

    if (!user_id) {
        return callback(null, { notifications: [] });
    }

    try {
        const db = await getDb();
        const docs = await db.notifications.find({
            selector: { user_id: { $eq: user_id } }
        }).exec();

        const notifications = docs.map(d => {
            const data = d.toJSON();
            return {
                id: data.id,
                user_id: data.user_id,
                type: data.type,
                message: data.message,
                read: data.read,
                created_at: data.created_at,
                success: true
            };
        });

        callback(null, { notifications });
    } catch (err) {
        console.error('[ms-notifications] GetNotifications error:', err.message);
        callback(null, { notifications: [] });
    }
}

// ── MarkAsRead ────────────────────────────────────────────
async function MarkAsRead(call, callback) {
    const { notif_id } = call.request;

    if (!notif_id) {
        return callback(null, { success: false, message: 'notif_id requis' });
    }

    try {
        const db = await getDb();
        const doc = await db.notifications.findOne(notif_id).exec();

        if (!doc) {
            return callback(null, { success: false, message: 'Notification introuvable' });
        }

        await doc.patch({ read: true });

        const data = doc.toJSON();
        callback(null, {
            id: data.id,
            user_id: data.user_id,
            type: data.type,
            message: data.message,
            read: true,
            created_at: data.created_at,
            success: true,
            message: 'Marquée comme lue'
        });
    } catch (err) {
        callback(null, { success: false, message: err.message });
    }
}

module.exports = { GetNotifications, MarkAsRead };