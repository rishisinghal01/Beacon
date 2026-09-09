import jwt from "jsonwebtoken";
import config from "../config/config.js";

async function authAccess(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Missing or invalid authorization header"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            config.jwtAccessSecret
        );

        req.userId = decoded.id;
        req.sessionId = decoded.sessionId;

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
