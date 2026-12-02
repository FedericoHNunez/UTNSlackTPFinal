import express from "express";
import cors from "cors";
import ENVIRONMENT from "./config/environment.config.js";
import connectMongoDB from "./config/mongo.configDB.js";
import swaggerSpec, { swaggerUiHtml } from "./config/swagger.config.js";
import successResponse from "./helpers/response.helper.js";
import connectMongoDBMiddleware from "./middlewares/connectMongoDB.middleware.js";
import loggerMiddleware from "./middlewares/logger.middleware.js";
import jsonErrorHandler from "./middlewares/jsonError.middleware.js";
import authMiddleware from "./middlewares/auth.middleware.js";
import errorHandler from "./middlewares/errorHandler.middleware.js";
import authRouter from "./routes/auth.router.js";
import userRouter from "./routes/user.router.js";
import workspaceRouter from "./routes/workspace.router.js";

connectMongoDB();

const PORT = ENVIRONMENT.PORT;
const app = express();

app.use(cors({ maxAge: 86400 }));

// Documentación interactiva OpenAPI / Swagger UI (assets vía CDN para Vercel Serverless)
app.get("/api/docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
});

app.get("/api/docs", (req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(swaggerUiHtml);
});

// Garantiza conexión activa a MongoDB y registra auditoría encriptada de cada consulta
app.use(connectMongoDBMiddleware);
app.use(loggerMiddleware);
app.use(express.json());
app.use(jsonErrorHandler);

// Healthcheck del servidor
app.get("/api/status", (req, res) => {
    return successResponse(res, "Express Server OK!");
});

// Rutas principales de la API
app.use("/api/auth", authRouter);
app.use("/api/users", authMiddleware, userRouter);
app.use("/api/workspaces", workspaceRouter);

// Manejador centralizado de errores
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server listening on port http://localhost:${PORT}`);
});

export default app;
