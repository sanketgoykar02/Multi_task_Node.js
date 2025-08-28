import mongoose from "mongoose";
import { saveIdempotency } from "../middleware/idempotency.middleware.ts";
import { Project } from "../models/Project.models.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";

//  CREATE Project
export const createProject = asyncHandler(
  async (req, res) => {
    try {
      if (!req.user?.tenantId) {
        return res
          .status(401)
          .json({ error: "Unauthorized - tenantId missing" });
      }

      if (!req.body.name) {
        return res.status(400).json({ error: "Project name is required" });
      }

      const project = await Project.create({
        ...req.body,
        tenantId: req.user.tenantId,
      });

      // save for idempotency check
      await saveIdempotency(req, project);

      return res.status(201).json(project);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
);
//  GET All Projects with Pagination
export const getProjects = asyncHandler(
  async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;

      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      if (isNaN(pageNum) || isNaN(limitNum) || pageNum <= 0 || limitNum <= 0) {
        return res.status(400).json({ error: "Invalid pagination values" });
      }

      const projects = await Project.find({ tenantId: req.user.tenantId })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum);

      const total = await Project.countDocuments({
        tenantId: req.user.tenantId,
      });

      return res.json({
        data: projects,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
);
//  UPDATE Project (with optimistic concurrency)
export const updateProject = asyncHandler(
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid project ID" });
      }

      const project = await Project.findOneAndUpdate(
        { _id: id, tenantId: req.user.tenantId },
        { $set: req.body, $inc: { version: 1 } }, // increment version
        { new: true, runValidators: true }
      );

      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      return res.json(project);
    } catch (err: any) {
      if (err.name === "VersionError") {
        return res.status(409).json({ error: "Version conflict detected" });
      }
      return res.status(400).json({ error: err.message });
    }
  }
);

//  DELETE Project
export const deleteProject = asyncHandler(
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid project ID" });
      }

      const project = await Project.findOneAndDelete({
        _id: id,
        tenantId: req.user.tenantId,
      });

      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      return res.json({ message: "Project deleted successfully" });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
);
