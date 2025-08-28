import express from "express";
import { auth } from "../middleware/auth.middleware.ts";
import { createProject, deleteProject, getProjects, updateProject } from "../controllers/project.controller.ts";
import { idempotency } from "../middleware/idempotency.middleware.ts";

const router = express.Router();

router.post("/", auth, idempotency, createProject);
router.get("/", auth, getProjects);
router.put("/:id", auth, updateProject);
router.delete("/:id", auth, deleteProject);

export default router;
