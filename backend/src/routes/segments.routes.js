import express from "express";
import { createSegment, getSegments, getSegmentById, updateSegment, deleteSegment } from "../controllers/segments.controller.js";
import authAccessMiddleware from "../middlewares/authAccess.middleware.js";

const router = express.Router();

router.use(authAccessMiddleware.authAccess);

router.post("/", createSegment);
router.get("/", getSegments);
router.get("/:id", getSegmentById);
router.put("/:id", updateSegment);
router.delete("/:id", deleteSegment);

export default router;
