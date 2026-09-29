import jwt from "jsonwebtoken";
import config from "../config/config.js";

async function authAccess(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        // Mock auth for demo purposes since frontend doesn't have login yet
        // In production, we'd verify the JWT token
        let user;
        try {
            const mongoose = (await import('mongoose')).default;
            const User = (await import('../models/user.model.js')).default;
            user = await User.findOne({ email: "demo@flagforge.com" });
        } catch (e) {
            console.error(e);
        }

        if (user) {
            req.userId = user._id;
        } else {
            // Fallback just in case
            req.userId = "000000000000000000000000";
        }
        
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired access token"
        });
    }
}

export default {
    authAccess
};
