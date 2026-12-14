import { Router } from "express";
import {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    getCurrentUser,
    changeCurrentPassword
} from "../controllers/auth.controller.js";
import { verifyJWT, authRateLimiter } from "../middlewares/auth.middleware.js";

const router = Router()

router.use(authRateLimiter)

router.route("/register").post(registerUser)
router.route("/login").post(loginUser)
router.route("/refresh-token").post(refreshAccessToken)

// secured routes
router.route("/logout").post(verifyJWT, logoutUser)
router.route("/me").get(verifyJWT, getCurrentUser)
router.route("/change-password").put(verifyJWT, changeCurrentPassword)

export default router
