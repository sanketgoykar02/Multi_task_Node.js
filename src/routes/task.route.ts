import express from "express";
import { auth } from "../middleware/auth.middleware.ts";
import { createTask, deleteTask, getTasks, updateTask } from "../controllers/task.controller.ts";


const router = express.Router();

router.post("/", auth, createTask);
router.get("/", auth, getTasks);
router.put("/:id", auth, updateTask);
router.delete("/:id", auth, deleteTask);

export default router;
