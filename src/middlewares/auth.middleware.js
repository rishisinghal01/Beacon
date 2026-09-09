import jwt from "jsonwebtoken";
import config from "../config/config.js";

async function authRefresh(req, res, next) {
    try {

        const refreshToken = req.cookies.token;

        if (!refreshToken) {
            return res.status(401).json({
                message: "Dont have refresh token"
            });
        }

        const decoded = jwt.verify(
            refreshToken,
            config.jwtRefreshSecret
        );

        req.userId = decoded.id;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired refresh token"
        });
    }
}

export default {
    authRefresh
};