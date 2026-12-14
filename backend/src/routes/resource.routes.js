import { Router } from "express";
import {
    getAllResources,
    getResourceById,
    getResourceAvailability,
    createResource,
    updateResource,
    deleteResource
} from "../controllers/resource.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router()

router.use(verifyJWT)

router
    .route("/")
    .get(getAllResources)
    .post(authorizeRoles("admin"), upload.single("image"), createResource)

router.route("/:id/availability").get(getResourceAvailability)

router
    .route("/:id")
    .get(getResourceById)
    .put(authorizeRoles("admin"), upload.single("image"), updateResource)
    .delete(authorizeRoles("admin"), deleteResource)

export default router
