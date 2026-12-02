import express from "express";
import connectMongoDB from "./config/mongo.configDB.js";
import userRouter from "./routes/user.router.js";
import authRouter from "./routes/auth.router.js";
import jsonErrorHandler from "./middlewares/jsonError.middleware.js";
import errorHandler from "./middlewares/errorHandler.middleware.js";
import successResponse from "./helpers/response.helper.js";
import workspaceRouter from "./routes/workspace.router.js";
import directMessageRouter from "./routes/directMessage.router.js";
import ENVIRONMENT from "./config/environment.config.js";
import memberRouter from "./routes/member.router.js";
import authMiddleware from "./middlewares/auth.middleware.js";
import loggerMiddleware from "./middlewares/logger.middleware.js";
import cors from 'cors';
import connectMongoDBMiddleware from "./middlewares/connectMongoDB.middleware.js";
import swaggerSpec, { swaggerUiHtml } from './config/swagger.config.js';
// 1. Connect to the database
connectMongoDB();



const PORT = ENVIRONMENT.PORT;
const app = express();
app.use(cors({ maxAge: 86400 }));

// Swagger UI documentation (always available, uses CDN assets for Vercel Serverless compatibility)
app.get('/api/docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});
app.get('/api/docs', (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(swaggerUiHtml);
});

app.use(connectMongoDBMiddleware)
// Logger de consultas (MongoDB, fire-and-forget, con body encriptado)
app.use(loggerMiddleware)
app.use(express.json());

// Middleware to catch JSON format errors (SyntaxError)
app.use(jsonErrorHandler);

// Healthcheck endpoint
app.get("/api/status", (req, res) => {
  return successResponse(res, "Express Server OK!");
});

// Authentication endpoints
app.use("/api/auth", authRouter);

// User endpoints
app.use("/api/users", authMiddleware, userRouter);

// Workspaces (includes channels sub-router - direct messages sub-router)
app.use('/api/workspaces', workspaceRouter);

// Members
app.use('/api/members', authMiddleware, memberRouter);

// Centralized error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server listening on port http://localhost:${PORT}`);
});

export default app;

