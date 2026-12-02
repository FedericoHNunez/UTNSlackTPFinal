import connectMongoDB from "../config/mongo.configDB.js";

// Garantiza conexión activa con MongoDB antes de procesar cada petición
async function connectMongoDBMiddleware(req, res, next) {
    try {
        await connectMongoDB();
        next();
    } catch (error) {
        console.error("Error conectando MongoDB:", error);
        res.status(503).json({
            ok: false,
            status: 503,
            message: "Servicio temporalmente no disponible. No se pudo conectar a la base de datos.",
        });
    }
}

export default connectMongoDBMiddleware;
