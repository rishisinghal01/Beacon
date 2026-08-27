import express from "express";
import { createFlag, getFlags, updateFlag, deleteFlag, evaluateFlags } from "../controllers/flags.controller.js";

const router = express.Router();

router.get("/evaluate", evaluateFlags);
router.get("/", getFlags);
router.post("/", createFlag);
router.put("/:id", updateFlag);
router.delete("/:id", deleteFlag);

export default router;
