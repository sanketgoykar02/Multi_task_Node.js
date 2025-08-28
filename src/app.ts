import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";

// Import Routes
import projectRouter from "./routes/project.route.ts";
import taskRouter from "./routes/task.route.ts";
import userRouter from "./routes/user.route.ts";

const app = express();

// Middlewares
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ limit: "16kb", extended: true }));
app.use(express.static("public"));
app.use(cookieParser());

// Route Declarations
app.use("/api/v1/users/auth", userRouter);       
app.use("/api/v1/projects", projectRouter);
app.use("/api/v1/tasks", taskRouter);       


// Health & readiness endpoints
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/ready", (req, res) => res.json({ status: "ready" }));

export { app };
