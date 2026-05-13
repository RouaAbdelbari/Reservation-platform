const { createRxDatabase } = require('rxdb');
const { getRxStorageMemory } = require('rxdb/plugins/storage-memory');

const notificationSchema = {
    version: 0,
    primaryKey: 'id',
    type: 'object',
    properties: {
        id: { type: 'string', maxLength: 100 },
        user_id: { type: 'string' },
        type: { type: 'string' },
        message: { type: 'string' },
        read: { type: 'boolean' },
        created_at: { type: 'string' }
    },
    required: ['id', 'user_id', 'type', 'message', 'read', 'created_at']
};

let dbInstance = null;

async function getDb() {
    if (dbInstance) return dbInstance;

    dbInstance = await createRxDatabase({
        name: 'notificationsdb',
        storage: getRxStorageMemory()
    });

    await dbInstance.addCollections({
        notifications: { schema: notificationSchema }
    });

    console.log('[ms-notifications] RxDB initialisé');
    return dbInstance;
}

module.exports = { getDb };