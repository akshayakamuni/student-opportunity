
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

async function connectTestDatabase() {
    mongoServer = await MongoMemoryServer.create();

    const uri = mongoServer.getUri();

    await mongoose.connect(uri);

    console.log("Connected to isolated test database");
}

async function clearTestDatabase() {
    if (mongoose.connection.readyState !== 1) {
        return;
    }

    const collections = mongoose.connection.collections;

    for (const collection of Object.values(collections)) {
        await collection.deleteMany({});
    }
}

async function closeTestDatabase() {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
        mongoServer = null;
    }

    console.log("Test database disconnected");
}

module.exports = {
    connectTestDatabase,
    clearTestDatabase,
    closeTestDatabase
};
