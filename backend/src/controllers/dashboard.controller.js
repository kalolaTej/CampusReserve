import { Booking } from "../models/booking.model.js";
import { Resource } from "../models/resource.model.js";
import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";
import { Setting } from "../models/setting.model.js";
import { AuditLog } from "../models/auditLog.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { syncCompletedBookings } from "./booking.controller.js";

function getTodayDate() {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, "0")
    const day = String(now.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
}

function getHoursBetween(startTime, endTime) {
    const startParts = (startTime || "00:00").split(":")
    const endParts = (endTime || "00:00").split(":")
    const startMins = Number(startParts[0]) * 60 + Number(startParts[1])
    const endMins = Number(endParts[0]) * 60 + Number(endParts[1])
    const diff = (endMins - startMins) / 60
    return diff > 0 ? diff : 0
}

const getPublicStats = asyncHandler(async (req, res) => {
    const totalResources = await Resource.countDocuments({ status: "active" })
    const totalStudents = await User.countDocuments({ role: "student", status: "active" })
    const successfulBookings = await Booking.countDocuments({ status: { $in: ["approved", "completed"] } })

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                totalResources,
                totalStudents,
                successfulBookings
            },
            "Public stats fetched successfully"
        )
    )
})

const getStudentDashboard = asyncHandler(async (req, res) => {
    await syncCompletedBookings()

    const userId = req.user._id
    const today = getTodayDate()

    const totalBookings = await Booking.countDocuments({ userId })
    const activeBookings = await Booking.countDocuments({ userId, status: "approved", date: today })
    const pendingBookings = await Booking.countDocuments({ userId, status: "pending" })
    const approvedBookings = await Booking.countDocuments({ userId, status: "approved" })
    const rejectedBookings = await Booking.countDocuments({ userId, status: "rejected" })
    const completedBookings = await Booking.countDocuments({ userId, status: "completed" })

    const futureApproved = Math.max(0, approvedBookings - activeBookings)
    const upcomingCount = pendingBookings + futureApproved

    const upcomingBookings = await Booking.find({
        userId,
        status: { $in: ["pending", "approved"] },
        date: { $gte: today }
    })
        .populate("resourceId", "name category location")
        .sort({ date: 1, startTime: 1 })
        .limit(5)

    const recentHistory = await Booking.find({
        userId,
        status: { $in: ["completed", "rejected", "cancelled"] }
    })
        .populate("resourceId", "name category")
        .sort({ date: -1 })
        .limit(5)

    const availableResources = await Resource.find({ status: "active" })
        .sort({ createdAt: -1 })
        .limit(4)

    const unreadNotifications = await Notification.countDocuments({ userId, isRead: false })

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                stats: {
                    totalBookings,
                    activeBookings,
                    upcomingBookings: upcomingCount,
                    pendingBookings,
                    approvedBookings,
                    rejectedBookings,
                    completedBookings
                },
                upcomingBookings,
                recentHistory,
                availableResources,
                unreadNotifications
            },
            "Student dashboard fetched successfully"
        )
    )
})

const getFacultyDashboard = asyncHandler(async (req, res) => {
    await syncCompletedBookings()

    const userId = req.user._id
    const today = getTodayDate()

    const todaySchedule = await Booking.find({
        userId,
        date: today,
        status: { $in: ["pending", "approved"] }
    })
        .populate("resourceId", "name category location")
        .sort({ startTime: 1 })

    const upcomingBookings = await Booking.find({
        userId,
        date: { $gte: today },
        status: { $in: ["pending", "approved"] }
    })
        .populate("resourceId", "name category location")
        .sort({ date: 1, startTime: 1 })
        .limit(10)

    const totalBookings = await Booking.countDocuments({ userId })
    const pendingRequests = await Booking.countDocuments({ userId, status: "pending" })
    const approvedBookings = await Booking.countDocuments({ userId, status: "approved" })
    const recurringBookings = await Booking.countDocuments({
        userId,
        isRecurring: true,
        status: { $in: ["pending", "approved"] }
    })
    const unreadNotifications = await Notification.countDocuments({ userId, isRead: false })

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                stats: {
                    totalBookings,
                    todayReservations: todaySchedule.length,
                    recurringBookings,
                    pendingRequests,
                    approvedBookings
                },
                todaySchedule,
                upcomingBookings,
                unreadNotifications
            },
            "Faculty dashboard fetched successfully"
        )
    )
})

const getAdminDashboard = asyncHandler(async (req, res) => {
    await syncCompletedBookings()

    const now = new Date()
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
    const daysElapsed = Math.max(1, now.getDate())

    let settings = await Setting.findOne()
    if (!settings) {
        settings = await Setting.create({})
    }

    const totalResources = await Resource.countDocuments()
    const activeResourcesCount = await Resource.countDocuments({ status: "active" })
    const totalUsers = await User.countDocuments({ status: "active" })
    const totalBookings = await Booking.countDocuments()
    const pendingApprovals = await Booking.countDocuments({ status: "pending" })
    const approvedBookings = await Booking.countDocuments({ status: "approved" })
    const rejectedBookings = await Booking.countDocuments({ status: "rejected" })

    // monthly utilization %
    const monthlyBookings = await Booking.find({
        status: { $in: ["approved", "completed"] },
        date: { $regex: `^${monthPrefix}` }
    })

    let bookedHours = 0
    for (const booking of monthlyBookings) {
        bookedHours += getHoursBetween(booking.startTime, booking.endTime)
    }

    const openTime = settings.operatingHours?.startTime || "08:00"
    const closeTime = settings.operatingHours?.endTime || "20:00"
    const dailyOperatingHours = getHoursBetween(openTime, closeTime)
    const totalAvailableHours = activeResourcesCount * dailyOperatingHours * daysElapsed

    let resourceUtilization = 0
    if (totalAvailableHours > 0) {
        resourceUtilization = Math.min(100, Math.round((bookedHours / totalAvailableHours) * 100))
    }

    const recentRequests = await Booking.find({ status: "pending" })
        .populate("userId", "name role email")
        .populate("resourceId", "name category")
        .sort({ createdAt: -1 })
        .limit(10)

    const maintenanceResources = await Resource.find({ status: "maintenance" })
    const recentLogs = await AuditLog.find()
        .populate("userId", "name role")
        .sort({ createdAt: -1 })
        .limit(5)

    const alerts = []
    for (const resItem of maintenanceResources) {
        alerts.push({
            type: "warning",
            icon: "fa-wrench",
            message: `${resItem.name} is currently under maintenance.`
        })
    }

    if (pendingApprovals > 0) {
        alerts.push({
            type: "info",
            icon: "fa-circle-info",
            message: `${pendingApprovals} booking request(s) waiting for review.`
        })
    }

    for (const log of recentLogs) {
        const userName = log.userId ? log.userId.name : "System"
        const actionName = log.action.replace(/_/g, " ").toLowerCase()
        alerts.push({
            type: "info",
            icon: "fa-clock-rotate-left",
            message: `${userName}: ${actionName}${log.details ? ` (${log.details})` : ""}`
        })
    }

    const unreadNotifications = await Notification.countDocuments({ userId: req.user._id, isRead: false })

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                stats: {
                    totalResources,
                    totalUsers,
                    totalBookings,
                    pendingApprovals,
                    approvedBookings,
                    rejectedBookings,
                    resourceUtilization: `${resourceUtilization}%`
                },
                recentRequests,
                alerts,
                unreadNotifications
            },
            "Admin dashboard fetched successfully"
        )
    )
})

export {
    getPublicStats,
    getStudentDashboard,
    getFacultyDashboard,
    getAdminDashboard
}
