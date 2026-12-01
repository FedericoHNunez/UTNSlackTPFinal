import requestLogModel from "../models/requestLog.model.js";
import { encryptRequestLogBody } from "../helpers/encryption.helper.js";
import { getClientSystemInfo } from "../helpers/clientInfo.helper.js";

const loggerMiddleware = (req, res, next) => {
    if (req.method === "OPTIONS") {
        return next();
    }

    const start = Date.now();

    // Se registra al terminar la respuesta para tener el statusCode real,
    // el tiempo de ejecucion, el req.body parseado y el req.user seteado por authMiddleware
    res.on("finish", () => {
        try {
            let encryptedBody = null;
            try {
                encryptedBody = encryptRequestLogBody(req.body);
            } catch (encryptionError) {
                // Si falla la encriptacion, jamas se guarda el body en texto plano
                console.error("Error encriptando body en request log:", encryptionError.message);
            }

            const clientInfo = getClientSystemInfo(req);

            requestLogModel.create({
                ip: req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip,
                url: req.originalUrl,
                endpoint: req.baseUrl || req.originalUrl,
                method: req.method,
                statusCode: res.statusCode,
                responseTimeMs: Date.now() - start,
                timestamp: new Date(),
                user_id: req.user?.id ?? null,
                client: clientInfo,
                body: encryptedBody
            }).catch(error => console.error("Error guardando request log:", error));
        } catch (error) {
            // el logger jamas rompe la peticion del cliente
            console.error("Error en logger middleware:", error);
        }
    });

    next();
};

export default loggerMiddleware;
