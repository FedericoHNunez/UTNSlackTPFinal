import crypto from "crypto";
import ENVIRONMENT from "../config/environment.config.js";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getSecretKey() {
    if (!ENVIRONMENT.TOKEN_REQUESTLOG) {
        throw new Error("Missing TOKEN_REQUESTLOG environment variable for log encryption.");
    }
    // Deriva una clave exacta de 32 bytes (256 bits) a partir de TOKEN_REQUESTLOG
    return crypto
        .createHash("sha256")
        .update(String(ENVIRONMENT.TOKEN_REQUESTLOG))
        .digest();
}

/**
 * Encripta el body de la petición con AES-256-GCM antes de guardarlo en MongoDB.
 * Retorna null si el body está vacío o no existe.
 */
export function encryptRequestLogBody(body) {
    if (
        body === undefined ||
        body === null ||
        (typeof body === "object" && !Array.isArray(body) && Object.keys(body).length === 0)
    ) {
        return null;
    }

    const key = getSecretKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    const serialized = typeof body === "string" ? body : JSON.stringify(body);
    const encrypted = Buffer.concat([
        cipher.update(serialized, "utf8"),
        cipher.final()
    ]);
    const authTag = cipher.getAuthTag();

    // Formato almacenado: iv:authTag:ciphertext (en hexadecimal)
    return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Desencripta un body previamente encriptado con encryptRequestLogBody.
 */
export function decryptRequestLogBody(encryptedPayload) {
    if (!encryptedPayload) {
        return null;
    }

    const parts = encryptedPayload.split(":");
    if (parts.length !== 3) {
        throw new Error("Invalid encrypted payload format.");
    }

    const [ivHex, authTagHex, encryptedHex] = parts;
    const key = getSecretKey();
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");
    const encryptedText = Buffer.from(encryptedHex, "hex");

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
        decipher.update(encryptedText),
        decipher.final()
    ]).toString("utf8");

    try {
        return JSON.parse(decrypted);
    } catch {
        return decrypted;
    }
}
