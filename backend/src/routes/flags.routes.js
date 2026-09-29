import express from "express";
import { createFlag, getFlags, updateFlag, deleteFlag, evaluateFlags } from "../controllers/flags.controller.js";
import authAccessMiddleware from "../middlewares/authAccess.middleware.js";

const router = express.Router();

router.get("/evaluate", evaluateFlags);
router.get("/", authAccessMiddleware.authAccess, getFlags);
router.post("/", authAccessMiddleware.authAccess, createFlag);
router.put("/:id", authAccessMiddleware.authAccess, updateFlag);
router.delete("/:id", authAccessMiddleware.authAccess, deleteFlag);

export default router;
