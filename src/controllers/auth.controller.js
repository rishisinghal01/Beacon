import userModel from "../models/user.model.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
// agr merko ye lgra h ki m to refresh token se bhi data leke verify krva sakte h ti

import sessionModel from "../models/session.model.js";


async function register(req, res) {
    try {
        const { username, email, password } = req.body;

        const user = await userModel.findOne({
            $or: [{ username }, { email }]
        });

        if (user) {
            return res.status(400).json({
                message: "Username or email already exists"
            });
        }

        const hashedPassword = crypto
            .createHash("sha256")
            .update(password)
            .digest("hex");

        const newUser = new userModel({
            username,
            email,
            password: hashedPassword
        });

        await newUser.save();


        const refreshtoken = jwt.sign(
            { id: newUser._id },
            config.jwtSecret,
            { expiresIn: "7d" }
        );


        res.cookie("token", refreshtoken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });


        const refreshTokenHash = crypto
            .createHash("sha256")
            .update(refreshtoken)
            .digest("hex");

        const session = await sessionModel.create({
            user: newUser._id,
            refershToken: refreshTokenHash,
            ip: req.ip || "unknown", // ye dono cheej ip or useragent computer khud bhejta hai to hme body m nhi bhejna pdhtaa hai in dono ko
            userAgent: req.headers["user-agent"] || "unknown",
            revoke: false
        });


        const accesstoken = jwt.sign(
            {
                id: newUser._id,
                sessionId: session._id
            },
            config.jwtSecret,
            { expiresIn: "15m" }
        );


        return res.status(201).json({
            message: "User registered successfully",
            accesstoken
        });

    } catch (error) {
        console.log("Register Error:", error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


async function login(req, res) {
    try {
        const { username, email, password } = req.body;

        const user = await userModel.findOne({
            $or: [{ username }, { email }]
        });

        if (!user) {
            return res.status(400).json({
                message: "No user found with this email or username"
            });
        }


        const hashedPassword = crypto
            .createHash("sha256")
            .update(password)
            .digest("hex");


        if (hashedPassword !== user.password) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }


        const refreshtoken = jwt.sign(
            { id: user._id },
            config.jwtSecret,
            { expiresIn: "7d" }
        );


        // har login par new refresh token bnega
        // aur us refresh token ki new session database me create hogi

        const refreshTokenHash = crypto
            .createHash("sha256")
            .update(refreshtoken)
            .digest("hex");


        const session = await sessionModel.create({
            user: user._id,
            refershToken: refreshTokenHash,
            ip: req.ip || "unknown",
            userAgent: req.headers["user-agent"] || "unknown",
            revoke: false
        });


        const accesstoken = jwt.sign(
            {
                id: user._id,
                sessionId: session._id
            },
            config.jwtSecret,
            { expiresIn: "15m" }
        );


        res.cookie("token", refreshtoken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });


        return res.status(200).json({
            message: "Login successfully",
            accesstoken
        });

    } catch (error) {
        console.log("Login Error:", error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


async function getDetails(req, res) {
    try {

        const user = await userModel
            .findById(req.userId)
            .select("-password");


        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }


        return res.status(200).json(user);

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function refreshToken(req, res) {
    try {

        // middleware already check kar chuka h ki
        // refresh token exist karta h aur JWT valid h
        const oldRefreshToken = req.cookies.token;


        // database me humne refresh token ko hash karke store kiya tha
        const oldRefreshTokenHash = crypto
            .createHash("sha256")
            .update(oldRefreshToken)
            .digest("hex");


        // ab check karenge ki refresh token ki session valid hai ya nahi
        const session = await sessionModel.findOne({
            user: req.userId,
            refershToken: oldRefreshTokenHash,
            revoke: false
        });


        if (!session) {
            return res.status(401).json({
                message: "Invalid or revoked refresh token"
            });
        }


        // yaha purana refresh token revoke kar rahe h
        // taki purana refresh token dobara use na ho sake
        await sessionModel.findByIdAndUpdate(
            session._id,
            {
                revoke: true
            }
        );


        // ab new refresh token generate kar rahe h
        // isko refresh token rotation bolte h
        const refreshtoken = jwt.sign(
            { id: req.userId },
            config.jwtSecret,
            { expiresIn: "7d" }
        );


        const refreshTokenHash = crypto
            .createHash("sha256")
            .update(refreshtoken)
            .digest("hex");


        // new refresh token ke liye new session create kar rahe h
        const newSession = await sessionModel.create({
            user: req.userId,
            refershToken: refreshTokenHash,
            ip: req.ip || "unknown",
            userAgent: req.headers["user-agent"] || "unknown",
            revoke: false
        });


        // ab new access token generate hoga
        const accesstoken = jwt.sign(
            {
                id: req.userId,
                sessionId: newSession._id
            },
            config.jwtSecret,
            { expiresIn: "15m" }
        );


        res.cookie("token", refreshtoken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });


        return res.status(200).json({
            message: "Access Token generated successfully",
            accesstoken
        });

    } catch (error) {
        console.log(error);

        return res.status(401).json({
            message: "Invalid or expired refresh token"
        });
    }
}




async function logout(req, res) {
    try {

        const refreshToken = req.cookies.token;


        if (!refreshToken) {
            return res.status(401).json({
                message: "Refresh token not found"
            });
        }


        const decoded = jwt.verify(
            refreshToken,
            config.jwtSecret
        );


        const refreshTokenHash = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");


        // mtlb ab ye exact session ka refresh token revoke ho gya h
        // to ab ye refresh token use nhi hoga
        await sessionModel.findOneAndUpdate(
            {
                user: decoded.id,
                refershToken: refreshTokenHash
            },
            {
                revoke: true
            }
        );


        res.clearCookie("token", {
            httpOnly: true,
            secure: false,
            sameSite: "strict"
        });


        return res.status(200).json({
            message: "Logout successfully"
        });

    } catch (error) {

        return res.status(401).json({
            message: "Invalid refresh token"
        });
    }
}

async function logoutalldevices(req, res) {
    try {

        await sessionModel.updateMany(
            {
                user: req.userId,
                revoke: false
            },
            {
                revoke: true
            }
        );

        res.clearCookie("token", {
            httpOnly: true,
            secure: false,
            sameSite: "strict"
        });     
        return res.status(200).json({
            message: "Logout from all devices successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}
export default {
    register,
    login,
    getDetails,
    refreshToken,
    logout,
    logoutalldevices
};