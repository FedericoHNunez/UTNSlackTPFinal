import jwt from "jsonwebtoken";
import ENVIRONMENT from "../config/environment.config.js";
import ServerError from "../helpers/error.helper.js";

// Valida el token Bearer JWT e inyecta los datos del usuario autenticado en req.user
const authMiddleware = (req, res, next) => {
    try {
        const header = req.headers.authorization;
        if (!header || !header.startsWith("Bearer ")) {
            throw new ServerError(
                "No autorizado. Credenciales de autenticación inválidas o ausentes.",
                401,
                "UNAUTHORIZED"
            );
        }

        const auth_token = header.split(" ")[1];
        if (!auth_token) {
            throw new ServerError(
                "No autorizado. Credenciales de autenticación inválidas o ausentes.",
                401,
                "UNAUTHORIZED"
            );
        }

        const { _id, userName, email } = jwt.verify(auth_token, ENVIRONMENT.TOKEN_JWT_KEY);
        req.user = { id: _id, userName, email };
        next();
    } catch (error) {
        next(error);
    }
};

export default authMiddleware;
