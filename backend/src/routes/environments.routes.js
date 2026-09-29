import express from "express";
import { createEnvironment, getEnvironments, getEnvironmentById, updateEnvironment, deleteEnvironment } from "../controllers/environments.controller.js";
import authAccessMiddleware from "../middlewares/authAccess.middleware.js";

const router = express.Router();

router.use(authAccessMiddleware.authAccess);

router.post("/", createEnvironment);
router.get("/", getEnvironments);
router.get("/:id", getEnvironmentById);
router.put("/:id", updateEnvironment);
router.delete("/:id", deleteEnvironment);

export default router;
