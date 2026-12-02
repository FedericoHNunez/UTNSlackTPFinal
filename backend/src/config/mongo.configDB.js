import mongoose from "mongoose";
import ENVIRONMENT from "./environment.config.js";

let connectionPromise = null;

// Conecta a MongoDB reutilizando la conexión activa en entornos serverless
async function connectMongoDB() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose
            .connect(`${ENVIRONMENT.MONGO_URI}/${ENVIRONMENT.MONGO_DB_NAME}`, {
                serverSelectionTimeoutMS: 10000,
            })
            .then((conn) => {
                console.log("Base de datos conectada correctamente");
                return conn;
            })
            .catch((error) => {
                connectionPromise = null;
                throw error;
            });
    }

    await connectionPromise;
    return mongoose.connection;
}

export default connectMongoDB;
