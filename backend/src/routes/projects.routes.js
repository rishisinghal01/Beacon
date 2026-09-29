import express from "express";
import { createProject, getProjects, getProjectById, updateProject, deleteProject } from "../controllers/projects.controller.js";
import authAccessMiddleware from "../middlewares/authAccess.middleware.js";

const router = express.Router();

router.use(authAccessMiddleware.authAccess);

router.post("/", createProject);
router.get("/", getProjects);
router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

export default router;
