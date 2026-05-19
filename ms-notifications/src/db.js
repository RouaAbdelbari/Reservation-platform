const fs = require('fs/promises');
const path = require('path');

const dataDir = path.join(process.cwd(), 'data');
const dataFile = path.join(dataDir, 'notifications.json');

let dbInstance = null;

async function ensureStore() {
    await fs.mkdir(dataDir, { recursive: true });

    try {
        await fs.access(dataFile);
    } catch {
        await fs.writeFile(dataFile, JSON.stringify({ notifications: [] }, null, 2), 'utf8');
    }
}

async function readStore() {
    await ensureStore();
    const raw = await fs.readFile(dataFile, 'utf8');

    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed.notifications)
            ? parsed
            : { notifications: [] };
    } catch {
        return { notifications: [] };
    }
}

async function writeStore(store) {
    await ensureStore();
    await fs.writeFile(dataFile, JSON.stringify(store, null, 2), 'utf8');
}

function wrapDoc(doc) {
    if (!doc) return null;

    return {
        toJSON() {
            return { ...doc };
        },
        async patch(patchData) {
            const store = await readStore();
            const index = store.notifications.findIndex(n => n.id === doc.id);

            if (index === -1) {
                throw new Error('Notification introuvable');
            }

            store.notifications[index] = {
                ...store.notifications[index],
                ...patchData
            };

            await writeStore(store);
            Object.assign(doc, store.notifications[index]);
            return this;
        }
    };
}

async function getDb() {
    if (dbInstance) return dbInstance;

    await ensureStore();

    dbInstance = {
        notifications: {
            async insert(notification) {
                const store = await readStore();
                store.notifications.push(notification);
                await writeStore(store);
                return notification;
            },
            find({ selector }) {
                return {
                    async exec() {
                        const store = await readStore();
                        const userId = selector?.user_id?.$eq;
                        const docs = store.notifications
                            .filter(n => !userId || n.user_id === userId)
                            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                            .map(wrapDoc);
                        return docs;
                    }
                };
            },
            findOne(id) {
                return {
                    async exec() {
                        const store = await readStore();
                        const doc = store.notifications.find(n => n.id === id);
                        return wrapDoc(doc || null);
                    }
                };
            }
        }
    };

    console.log(`[ms-notifications] Storage initialisé: ${dataFile}`);
    return dbInstance;
}

module.exports = { getDb };
