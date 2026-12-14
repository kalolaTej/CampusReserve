import { Router } from "express";
import {
    getDashboardReport,
    getBookingReports,
    getResourceReports
} from "../controllers/report.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router()

router.use(verifyJWT, authorizeRoles("admin"))

router.route("/dashboard").get(getDashboardReport)
router.route("/bookings").get(getBookingReports)
router.route("/resources").get(getResourceReports)

export default router
