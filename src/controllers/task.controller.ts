import { Outbox } from "../models/OutBox.models.ts";
import { Task } from "../models/Task.models.ts";


//  CREATE Task
export const createTask = async (req, res) => {
  try {
    const { title, status = "todo", projectId } = req.body;

    // Input validation
    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    if (status && !["todo", "in-progress", "done"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const task = await Task.create({
      title,
      status,
      projectId,
      tenantId: req.user.tenantId,
    });

    // Outbox event
    await Outbox.create({
      eventType: "TASK_CREATED",
      payload: { taskId: task._id, tenantId: task.tenantId },
    });

    return res.status(201).json(task);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

//  GET all Tasks (pagination + filters)
export const getTasks = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Number(limit) || 10); // prevent huge queries

    const query: any = { tenantId: req.user.tenantId };
    if (status) {
      if (!["todo", "in-progress", "done"].includes(String(status))) {
        return res.status(400).json({ error: "Invalid status filter" });
      }
      query.status = status;
    }

    const tasks = await Task.find(query)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return res.json(tasks);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

//  UPDATE Task
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: "Task ID is required" });
    }

    if (req.body.status && !["todo", "in-progress", "done"].includes(req.body.status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const task = await Task.findOneAndUpdate(
      { _id: id, tenantId: req.user.tenantId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    // Outbox event
    await Outbox.create({
      eventType: "TASK_UPDATED",
      payload: { taskId: task._id, tenantId: task.tenantId },
    });

    return res.json(task);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

// DELETE Task
export const deleteTask = async (req, res ) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: "Task ID is required" });
    }

    const task = await Task.findOneAndDelete({
      _id: id,
      tenantId: req.user.tenantId,
    });

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    // Outbox event
    await Outbox.create({
      eventType: "TASK_DELETED",
      payload: { taskId: id, tenantId: req.user.tenantId },
    });

    return res.json({ message: "Task deleted" });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
