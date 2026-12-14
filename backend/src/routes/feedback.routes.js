import { Router } from "express";
import { addFeedback, getResourceFeedback } from "../controllers/feedback.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router()

router.use(verifyJWT)

router
    .route("/:resourceId")
    .get(getResourceFeedback)
    .post(addFeedback)

export default router
