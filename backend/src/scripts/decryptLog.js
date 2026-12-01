import mongoose from "mongoose";
import connectMongoDB from "../config/mongo.configDB.js";
import requestLogModel from "../models/requestLog.model.js";
import { decryptRequestLogBody } from "../helpers/encryption.helper.js";

function printLogEntry(log) {
    let decryptedBody = null;
    try {
        decryptedBody = log.body ? decryptRequestLogBody(log.body) : null;
    } catch (error) {
        decryptedBody = `[Error al desencriptar: ${error.message}]`;
    }

    console.log("────────────────────────────────────────────────────────");
    console.log(`_id:            ${log._id}`);
    console.log(`Fecha:          ${new Date(log.timestamp).toLocaleString()}`);
    console.log(`Método / URL:   ${log.method} ${log.url}`);
    console.log(`Status / Tiempo:${log.statusCode} (${log.responseTimeMs} ms)`);
    console.log(`Usuario (id):   ${log.user_id ?? "anónimo"}`);
    console.log(`IP:             ${log.ip}`);
    if (log.client) {
        console.log(
            `Sistema:        ${log.client.os ?? "N/D"} | ${log.client.browser ?? "N/D"} (${log.client.deviceType ?? "N/D"})`
        );
        if (log.client.origin) {
            console.log(`Origen:         ${log.client.origin}`);
        }
    }
    console.log("Body desencriptado:");
    console.dir(decryptedBody, { depth: null, colors: true });
}

async function main() {
    const input = process.argv[2]?.trim();

    // Modo 1: se pasó directamente el string encriptado "iv:authTag:ciphertext"
    if (input && input.includes(":")) {
        const decrypted = decryptRequestLogBody(input);
        console.log("Body desencriptado:");
        console.dir(decrypted, { depth: null, colors: true });
        return;
    }

    await connectMongoDB();

    try {
        // Modo 2: se pasó el _id de un RequestLog en MongoDB
        if (input) {
            if (!mongoose.Types.ObjectId.isValid(input)) {
                console.error(
                    "El argumento debe ser un _id válido de MongoDB o un texto encriptado (iv:authTag:ciphertext)."
                );
                process.exitCode = 1;
                return;
            }

            const log = await requestLogModel.findById(input).select("+body").lean();
            if (!log) {
                console.error(`No se encontró ningún RequestLog con _id: ${input}`);
                process.exitCode = 1;
                return;
            }

            printLogEntry(log);
            return;
        }

        // Modo 3: sin argumentos -> muestra los últimos 5 logs que tengan body guardado
        const limit = 5;
        const recentLogs = await requestLogModel
            .find({ body: { $ne: null } })
            .select("+body")
            .sort({ timestamp: -1 })
            .limit(limit)
            .lean();

        if (recentLogs.length === 0) {
            console.log("No hay registros con body encriptado en RequestLog todavía.");
            return;
        }

        console.log(`Mostrando los últimos ${recentLogs.length} logs con body:`);
        for (const log of recentLogs) {
            printLogEntry(log);
        }
        console.log("────────────────────────────────────────────────────────");
    } finally {
        await mongoose.disconnect();
    }
}

main().catch((error) => {
    console.error("Error ejecutando decrypt-log:", error.message);
    process.exit(1);
});
