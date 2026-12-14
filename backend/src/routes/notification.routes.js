import { Router } from "express";
import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} from "../controllers/notification.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router()

router.use(verifyJWT)

router.route("/").get(getNotifications)
router.route("/read-all").put(markAllNotificationsAsRead)
router.route("/:id/read").put(markNotificationAsRead)
router.route("/:id").delete(deleteNotification)

export default router
