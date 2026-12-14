import { isValidObjectId } from "mongoose";
import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user?._id).select("-password -refreshToken")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, user, "Profile fetched successfully"))
})

const updateUserProfile = asyncHandler(async (req, res) => {
    const { name, department, phone, notificationPreferences } = req.body

    const user = await User.findById(req.user?._id)
    if (!user) {
        throw new ApiError(404, "User not found")
    }

    if (name !== undefined) {
        if (!name.trim()) {
            throw new ApiError(400, "Name cannot be empty")
        }
        user.name = name.trim()
    }

    if (department !== undefined) {
        user.department = department.trim()
    }

    if (phone !== undefined) {
        user.phone = phone.trim()
    }

    if (notificationPreferences) {
        user.notificationPreferences = {
            emailNotifications: Boolean(notificationPreferences.emailNotifications),
            smsAlerts: Boolean(notificationPreferences.smsAlerts)
        }
    }

    await user.save({ validateBeforeSave: false })

    const updatedUser = await User.findById(user._id).select("-password -refreshToken")

    return res
    .status(200)
    .json(new ApiResponse(200, updatedUser, "Profile updated successfully"))
})

const deleteMyAccount = asyncHandler(async (req, res) => {
    const userId = req.user?._id

    await Notification.deleteMany({ userId })
    await User.findByIdAndDelete(userId)

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    }

    return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "Account deleted successfully"))
})

const getAllUsers = asyncHandler(async (req, res) => {
    const { search, role, status } = req.query
    const filter = {}

    if (search) {
        filter.$or = [
            { name: { $regex: search.trim(), $options: "i" } },
            { email: { $regex: search.trim(), $options: "i" } },
            { department: { $regex: search.trim(), $options: "i" } }
        ]
    }

    if (role && role !== "all") {
        filter.role = role.toLowerCase().trim()
    }

    if (status && status !== "all") {
        filter.status = status.toLowerCase().trim()
    }

    const users = await User.find(filter)
        .select("-password -refreshToken")
        .sort({ createdAt: -1 })

    return res
    .status(200)
    .json(new ApiResponse(200, users, "Users fetched successfully"))
})

const getUserById = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid user ID")
    }

    const user = await User.findById(id).select("-password -refreshToken")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, user, "User fetched successfully"))
})

const createUserByAdmin = asyncHandler(async (req, res) => {
    const { name, email, password, role, department, phone } = req.body

    if (!name || !email) {
        throw new ApiError(400, "Name and email are required")
    }

    const cleanEmail = email.trim().toLowerCase()
    const existingUser = await User.findOne({ email: cleanEmail })

    if (existingUser) {
        throw new ApiError(409, "User with this email already exists")
    }

    const userRole = (role || "student").toLowerCase().trim()
    if (!["student", "faculty", "admin"].includes(userRole)) {
        throw new ApiError(400, "Invalid user role")
    }

    const userPassword = password && password.length >= 6 ? password : "Password@123"

    const user = await User.create({
        name: name.trim(),
        email: cleanEmail,
        password: userPassword,
        role: userRole,
        department: department || "",
        phone: phone || ""
    })

    const createdUser = await User.findById(user._id).select("-password -refreshToken")

    return res
    .status(201)
    .json(new ApiResponse(201, createdUser, "User created successfully"))
})

const updateUserByAdmin = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { name, role, department, phone, status } = req.body

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid user ID")
    }

    const user = await User.findById(id)

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    if (name && name.trim()) {
        user.name = name.trim()
    }
    if (department !== undefined) {
        user.department = department.trim()
    }
    if (phone !== undefined) {
        user.phone = phone.trim()
    }
    if (role) {
        const cleanRole = role.toLowerCase().trim()
        if (!["student", "faculty", "admin"].includes(cleanRole)) {
            throw new ApiError(400, "Invalid user role")
        }
        user.role = cleanRole
    }
    if (status) {
        const cleanStatus = status.toLowerCase().trim()
        if (!["active", "inactive"].includes(cleanStatus)) {
            throw new ApiError(400, "Invalid user status")
        }
        user.status = cleanStatus
    }

    await user.save({ validateBeforeSave: false })

    const updatedUser = await User.findById(id).select("-password -refreshToken")

    return res
    .status(200)
    .json(new ApiResponse(200, updatedUser, "User updated successfully"))
})

const updateUserRole = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { role } = req.body

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid user ID")
    }

    const cleanRole = (role || "").toLowerCase().trim()
    if (!["student", "faculty", "admin"].includes(cleanRole)) {
        throw new ApiError(400, "Invalid role. Allowed: student, faculty, admin")
    }

    const user = await User.findByIdAndUpdate(
        id,
        { $set: { role: cleanRole } },
        { new: true }
    ).select("-password -refreshToken")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, user, "User role updated successfully"))
})

const updateUserStatus = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { status } = req.body

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid user ID")
    }

    const cleanStatus = (status || "").toLowerCase().trim()
    if (!["active", "inactive"].includes(cleanStatus)) {
        throw new ApiError(400, "Invalid status. Allowed: active, inactive")
    }

    if (id === req.user._id.toString() && cleanStatus === "inactive") {
        throw new ApiError(400, "You cannot deactivate your own account")
    }

    const user = await User.findByIdAndUpdate(
        id,
        { $set: { status: cleanStatus } },
        { new: true }
    ).select("-password -refreshToken")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    if (cleanStatus === "inactive") {
        await Notification.create({
            userId: user._id,
            title: "Account Deactivated",
            message: "Your CampusReserve account has been deactivated by an administrator.",
            type: "warning"
        })
    }

    return res
    .status(200)
    .json(new ApiResponse(200, user, "User status updated successfully"))
})

const deleteUser = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid user ID")
    }

    if (id === req.user._id.toString()) {
        throw new ApiError(400, "You cannot delete your own admin account here")
    }

    const user = await User.findById(id)

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    // keep old bookings for history
    await Notification.deleteMany({ userId: id })
    await User.findByIdAndDelete(id)

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "User deleted successfully"))
})

export {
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
}
