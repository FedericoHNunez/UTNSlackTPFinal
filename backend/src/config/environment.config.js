import { config } from "dotenv";

config();

// Variables de entorno centralizadas del servidor
const ENVIRONMENT = {
    MONGO_URI: process.env.MONGO_URI,
    MONGO_DB_NAME: process.env.MONGO_DB_NAME,
    PORT: process.env.PORT,
    TOKEN_JWT_KEY: process.env.TOKEN_JWT_KEY,
    EMAIL_USER: process.env.EMAIL_USER,
    EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
    URL_FRONTEND: process.env.URL_FRONTEND,
    TOKEN_REQUESTLOG: process.env.TOKEN_REQUESTLOG,
};

export default ENVIRONMENT;
