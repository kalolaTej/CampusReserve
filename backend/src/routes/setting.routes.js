import { Router } from "express";
import { getSettings, updateSettings } from "../controllers/setting.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router()

router.use(verifyJWT)

router
    .route("/")
    .get(getSettings)
    .put(authorizeRoles("admin"), updateSettings)

export default router
