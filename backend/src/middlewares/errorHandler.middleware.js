// Manejador global de errores (requiere los 4 argumentos de Express)
function errorHandler(error, req, res, next) {
    // Error controlado de negocio (ServerError)
    if (error.status) {
        return res.status(error.status).json({
            ok: false,
            status: error.status,
            code: error.code || null,
            message: error.message,
        });
    }

    // Token JWT expirado
    if (error.name === "TokenExpiredError") {
        return res.status(401).json({
            ok: false,
            status: 401,
            code: "TOKEN_EXPIRED",
            message: "La sesión o el enlace ha expirado. Por favor, solicita uno nuevo o vuelve a iniciar sesión.",
        });
    }

    // Token JWT inválido o malformado
    if (error.name === "JsonWebTokenError" || error.name === "NotBeforeError") {
        return res.status(401).json({
            ok: false,
            status: 401,
            code: "INVALID_TOKEN",
            message: "No autorizado. Las credenciales o el enlace proporcionado no son válidos.",
        });
    }

    // ObjectId con formato inválido en Mongoose
    if (error.name === "CastError") {
        return res.status(400).json({
            ok: false,
            status: 400,
            code: "INVALID_ID",
            message: "El identificador proporcionado no tiene un formato válido.",
        });
    }

    // Error de validación de esquema en Mongoose
    if (error.name === "ValidationError") {
        const messages = Object.values(error.errors).map((err) => err.message);
        return res.status(400).json({
            ok: false,
            status: 400,
            code: "VALIDATION_ERROR",
            message: "Los datos enviados no cumplen con el formato requerido.",
            errors: messages,
        });
    }

    console.error("Error no controlado:", error);
    return res.status(500).json({
        ok: false,
        status: 500,
        code: "INTERNAL_SERVER_ERROR",
        message: "Ocurrió un error interno en el servidor. Inténtalo de nuevo más tarde.",
    });
}

export default errorHandler;
