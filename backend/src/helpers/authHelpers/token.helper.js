import jwt from "jsonwebtoken";
import ENVIRONMENT from "../../config/environment.config.js";

// Generación de tokens JWT para sesión y enlaces temporales por correo
class Token {
    createLoginToken(payload) {
        return jwt.sign(payload, ENVIRONMENT.TOKEN_JWT_KEY);
    }

    createVerifyEmailToken(payload, expiresIn) {
        return jwt.sign(payload, ENVIRONMENT.TOKEN_JWT_KEY, { expiresIn });
    }
}

const tokenHelper = new Token();
export default tokenHelper;
