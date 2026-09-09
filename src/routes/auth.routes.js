import { Router } from "express";

import {
    registerValidation,
    loginValidtion
} from "../validation/auth.validator.js";

import authcontroller from "../controllers/auth.controller.js";

import authMiddlewar from "../middlewares/auth.middleware.js";
const router = Router();

router.post(
    "/register",
    registerValidation,
    authcontroller.register
);

router.post(
    "/login",
    loginValidtion,
    authcontroller.login
);

router.get(
    "/details",
    authMiddlewar.authRefresh,
    authcontroller.getDetails
);
router.post("/refresh-token",authMiddlewar.authRefresh,authcontroller.refreshToken)
router.post("/logout",authMiddlewar.authRefresh,authcontroller.logout)
router.post("/logout-all-devices",authMiddlewar.authRefresh,authcontroller.logoutalldevices)
export default router;