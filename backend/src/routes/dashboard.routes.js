import { Router } from "express";
import {
    getPublicStats,
    getStudentDashboard,
    getFacultyDashboard,
    getAdminDashboard
} from "../controllers/dashboard.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router()

router.route("/public").get(getPublicStats)

router.route("/student").get(verifyJWT, getStudentDashboard)
router.route("/faculty").get(verifyJWT, authorizeRoles("faculty", "admin"), getFacultyDashboard)
router.route("/admin").get(verifyJWT, authorizeRoles("admin"), getAdminDashboard)

export default router
