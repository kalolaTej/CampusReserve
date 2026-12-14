import { Router } from "express";
import {
    createBooking,
    getMyBookings,
    getBookingHistory,
    getAllBookings,
    getBookingById,
    updateBooking,
    approveBooking,
    rejectBooking,
    cancelBooking
} from "../controllers/booking.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router()

router.use(verifyJWT)

router.route("/my").get(getMyBookings)
router.route("/history").get(getBookingHistory)

router
    .route("/")
    .post(createBooking)
    .get(authorizeRoles("admin"), getAllBookings)

router
    .route("/:id")
    .get(getBookingById)
    .put(updateBooking)

router.route("/:id/cancel").put(cancelBooking)
router.route("/:id/approve").put(authorizeRoles("admin"), approveBooking)
router.route("/:id/reject").put(authorizeRoles("admin"), rejectBooking)

export default router
