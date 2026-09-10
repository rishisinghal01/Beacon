import { Router } from "express";
import flagModel from "../models/flag.model.js";

const router = Router();

// Endpoint for client SDKs to fetch all active flags at once for rapid local evaluation
router.get("/config", async (req, res) => {
    try {
        const flags = await flagModel.find({ isEnabled: true }).select('-__v');
        return res.status(200).json({
            success: true,
            environment: process.env.NODE_ENV || 'development',
            flags
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "SDK Config Error" });
    }
});

export default router;
