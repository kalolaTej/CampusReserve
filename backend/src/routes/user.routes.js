import { Router } from "express";
import {
    getUserProfile,
    updateUserProfile,
    deleteMyAccount,
    getAllUsers,
    getUserById,
    createUserByAdmin,
    updateUserByAdmin,
    updateUserRole,
    updateUserStatus,
    deleteUser
} from "../controllers/user.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router()

router.use(verifyJWT)

router
    .route("/profile")
    .get(getUserProfile)
    .put(updateUserProfile)
    .delete(deleteMyAccount)

// Admin routes
router
    .route("/")
    .get(authorizeRoles("admin"), getAllUsers)
    .post(authorizeRoles("admin"), createUserByAdmin)

router
    .route("/:id")
    .get(authorizeRoles("admin"), getUserById)
    .put(authorizeRoles("admin"), updateUserByAdmin)
    .delete(authorizeRoles("admin"), deleteUser)

router.route("/:id/role").put(authorizeRoles("admin"), updateUserRole)
router.route("/:id/status").put(authorizeRoles("admin"), updateUserStatus)

export default router
