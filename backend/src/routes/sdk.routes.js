import { Router } from "express";
import flagModel from "../models/flag.model.js";
import { subscribeToFlagUpdates } from "../services/pubsub.service.js";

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

// SSE Endpoint for real-time updates
router.get("/stream", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    res.write("data: {\"message\": \"Connected to FlagForge SSE\"}\n\n");

    const listener = (message) => {
        res.write(`data: ${message}\n\n`);
    };

    subscribeToFlagUpdates(listener);

    req.on("close", () => {
        // In a real app we'd remove the specific listener here
        console.log("Client disconnected from SSE");
    });
});

export default router;
