import { isValidObjectId } from "mongoose";
import { Booking } from "../models/booking.model.js";
import { Resource } from "../models/resource.model.js";
import { User } from "../models/user.model.js";
import { Setting } from "../models/setting.model.js";
import { Notification } from "../models/notification.model.js";
import { AuditLog } from "../models/auditLog.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// prevents two requests booking same slot together
const activeBookingLocks = new Set()

function getTodayDate() {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, "0")
    const day = String(now.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
}

function getCurrentTime() {
    const now = new Date()
    const hours = String(now.getHours()).padStart(2, "0")
    const minutes = String(now.getMinutes()).padStart(2, "0")
    return `${hours}:${minutes}`
}

function convertTimeToMinutes(timeStr) {
    if (!timeStr) return null
    const parts = timeStr.split(":")
    if (parts.length !== 2) return null

    const hours = Number(parts[0])
    const minutes = Number(parts[1])
    if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        return null
    }
    return hours * 60 + minutes
}

async function getAppSettings() {
    let settings = await Setting.findOne()
    if (!settings) {
        settings = await Setting.create({})
    }
    return settings
}

// mark old approved bookings as completed
async function syncCompletedBookings() {
    const today = getTodayDate()
    const currentTime = getCurrentTime()

    await Booking.updateMany(
        {
            status: "approved",
            $or: [
                { date: { $lt: today } },
                { date: today, endTime: { $lte: currentTime } }
            ]
        },
        {
            $set: { status: "completed" }
        }
    )
}

async function notifyAllAdmins(title, message, type, bookingId) {
    const admins = await User.find({ role: "admin", status: "active" })
    for (const admin of admins) {
        await Notification.create({
            userId: admin._id,
            title,
            message,
            type: type || "info",
            relatedBookingId: bookingId || null
        })
    }
}

async function checkBookingConflicts(resourceId, date, startTime, endTime, excludeBookingId) {
    const startMinutes = convertTimeToMinutes(startTime)
    const endMinutes = convertTimeToMinutes(endTime)

    if (startMinutes === null || endMinutes === null) {
        throw new ApiError(400, "Valid startTime and endTime in HH:mm format are required")
    }

    if (startMinutes >= endMinutes) {
        throw new ApiError(400, "End time must be after start time")
    }

    const today = getTodayDate()
    if (date < today) {
        throw new ApiError(400, "Cannot book a date in the past")
    }

    if (date === today && startTime <= getCurrentTime()) {
        throw new ApiError(400, "Start time must be in the future")
    }

    const resource = await Resource.findById(resourceId)
    if (!resource) {
        throw new ApiError(404, "Resource not found")
    }

    if (resource.status !== "active") {
        throw new ApiError(400, `Resource is currently ${resource.status} and cannot be booked`)
    }

    const settings = await getAppSettings()

    const openTime = settings.operatingHours?.startTime || "08:00"
    const closeTime = settings.operatingHours?.endTime || "20:00"
    if (startTime < openTime || endTime > closeTime) {
        throw new ApiError(400, `Bookings are only allowed between ${openTime} and ${closeTime}`)
    }

    const duration = endMinutes - startMinutes
    const minMinutes = settings.bookingRules?.minDurationMinutes || 30
    const maxMinutes = settings.bookingRules?.maxDurationMinutes || 240
    if (duration < minMinutes || duration > maxMinutes) {
        throw new ApiError(400, `Booking duration must be between ${minMinutes} and ${maxMinutes} minutes`)
    }

    const todayObj = new Date(today)
    const targetObj = new Date(date)
    const diffDays = Math.round((targetObj - todayObj) / (1000 * 60 * 60 * 24))
    const maxAdvanceDays = settings.bookingRules?.maxAdvanceDays || 30
    if (diffDays > maxAdvanceDays) {
        throw new ApiError(400, `Bookings can only be made up to ${maxAdvanceDays} days in advance`)
    }

    const schedules = resource.maintenanceSchedules || []
    for (const item of schedules) {
        if (item.date === date && startTime < item.endTime && endTime > item.startTime) {
            throw new ApiError(409, `Resource is under maintenance from ${item.startTime} to ${item.endTime}`)
        }
    }

    // overlap check: newStart < oldEnd && newEnd > oldStart
    const statusesToCheck = settings.bookingRules?.includePendingInConflict !== false
        ? ["pending", "approved"]
        : ["approved"]

    const query = {
        resourceId,
        date,
        status: { $in: statusesToCheck },
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
    }

    if (excludeBookingId) {
        query._id = { $ne: excludeBookingId }
    }

    const existingBooking = await Booking.findOne(query)
    if (existingBooking) {
        throw new ApiError(
            409,
            `Time slot conflicts with an existing ${existingBooking.status} booking (${existingBooking.startTime} - ${existingBooking.endTime})`
        )
    }

    return { resource, settings }
}

const createBooking = asyncHandler(async (req, res) => {
    const { resourceId, date, startTime, endTime, purpose, isRecurring } = req.body

    if (!isValidObjectId(resourceId)) {
        throw new ApiError(400, "Invalid resourceId")
    }

    if (!date || !startTime || !endTime || !purpose) {
        throw new ApiError(400, "Resource, date, start time, end time, and purpose are required")
    }

    const lockKey = `${resourceId}_${date}`
    if (activeBookingLocks.has(lockKey)) {
        throw new ApiError(409, "Another booking for this resource is currently being processed. Please try again.")
    }

    activeBookingLocks.add(lockKey)

    let booking
    try {
        const { resource, settings } = await checkBookingConflicts(
            resourceId,
            date.trim(),
            startTime.trim(),
            endTime.trim(),
            null
        )

        const requireApproval = settings.bookingRules?.requireApproval !== false
        const initialStatus = requireApproval ? "pending" : "approved"

        booking = await Booking.create({
            userId: req.user._id,
            resourceId,
            date: date.trim(),
            startTime: startTime.trim(),
            endTime: endTime.trim(),
            purpose: purpose.trim(),
            status: initialStatus,
            approvedAt: initialStatus === "approved" ? new Date() : null,
            isRecurring: Boolean(isRecurring)
        })

        if (initialStatus === "pending") {
            await notifyAllAdmins(
                "New Booking Request",
                `${req.user.name} requested ${resource.name} on ${date} (${startTime} - ${endTime}).`,
                "info",
                booking._id
            )
        } else {
            await Notification.create({
                userId: req.user._id,
                title: "Booking Confirmed",
                message: `Your booking for ${resource.name} on ${date} (${startTime} - ${endTime}) has been confirmed.`,
                type: "success",
                relatedBookingId: booking._id
            })
        }

        await AuditLog.create({
            userId: req.user._id,
            action: "BOOKING_CREATED",
            entityType: "Booking",
            entityId: booking._id,
            details: `${resource.name} on ${date} (${startTime}-${endTime})`
        })
    } finally {
        activeBookingLocks.delete(lockKey)
    }

    const populatedBooking = await Booking.findById(booking._id)
        .populate("resourceId", "name category location")
        .populate("userId", "name email role")

    return res
    .status(201)
    .json(new ApiResponse(201, populatedBooking, "Booking request submitted successfully"))
})

const getMyBookings = asyncHandler(async (req, res) => {
    await syncCompletedBookings()

    const { status } = req.query
    const filter = {
        userId: req.user._id
    }

    if (status) {
        filter.status = status
    } else {
        filter.status = { $in: ["pending", "approved"] }
    }

    const bookings = await Booking.find(filter)
        .populate("resourceId", "name category location capacity image")
        .sort({ date: 1, startTime: 1 })

    return res
    .status(200)
    .json(new ApiResponse(200, bookings, "Bookings fetched successfully"))
})

const getBookingHistory = asyncHandler(async (req, res) => {
    await syncCompletedBookings()

    const bookings = await Booking.find({
        userId: req.user._id,
        status: { $in: ["completed", "cancelled", "rejected"] }
    })
        .populate("resourceId", "name category location")
        .sort({ date: -1, startTime: -1 })

    return res
    .status(200)
    .json(new ApiResponse(200, bookings, "Booking history fetched successfully"))
})

const getAllBookings = asyncHandler(async (req, res) => {
    await syncCompletedBookings()

    const { status, resourceId, userId, date } = req.query
    const filter = {}

    if (status && status !== "all") {
        filter.status = status
    }
    if (resourceId) {
        if (!isValidObjectId(resourceId)) {
            throw new ApiError(400, "Invalid resourceId")
        }
        filter.resourceId = resourceId
    }
    if (userId) {
        if (!isValidObjectId(userId)) {
            throw new ApiError(400, "Invalid userId")
        }
        filter.userId = userId
    }
    if (date) {
        filter.date = date
    }

    const bookings = await Booking.find(filter)
        .populate("userId", "name email role department")
        .populate("resourceId", "name category location capacity")
        .populate("approvedBy", "name email")
        .sort({ createdAt: -1 })

    return res
    .status(200)
    .json(new ApiResponse(200, bookings, "All bookings fetched successfully"))
})

const getBookingById = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid booking ID")
    }

    const booking = await Booking.findById(id)
        .populate("userId", "name email role department")
        .populate("resourceId", "name category location capacity")
        .populate("approvedBy", "name email")

    if (!booking) {
        throw new ApiError(404, "Booking not found")
    }

    const isOwner = booking.userId?._id?.toString() === req.user._id.toString()
    if (!isOwner && req.user.role !== "admin") {
        throw new ApiError(403, "You are not allowed to view this booking")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, booking, "Booking fetched successfully"))
})

const updateBooking = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { date, startTime, endTime, purpose } = req.body

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid booking ID")
    }

    const booking = await Booking.findById(id)
    if (!booking) {
        throw new ApiError(404, "Booking not found")
    }

    const isOwner = booking.userId.toString() === req.user._id.toString()
    if (!isOwner && req.user.role !== "admin") {
        throw new ApiError(403, "You are not allowed to modify this booking")
    }

    if (!["pending", "approved"].includes(booking.status)) {
        throw new ApiError(400, "Only pending or approved bookings can be modified")
    }

    const nextDate = date ? date.trim() : booking.date
    const nextStart = startTime ? startTime.trim() : booking.startTime
    const nextEnd = endTime ? endTime.trim() : booking.endTime
    const nextPurpose = purpose ? purpose.trim() : booking.purpose

    await checkBookingConflicts(booking.resourceId, nextDate, nextStart, nextEnd, booking._id)

    booking.date = nextDate
    booking.startTime = nextStart
    booking.endTime = nextEnd
    booking.purpose = nextPurpose
    await booking.save()

    const populated = await Booking.findById(booking._id).populate("resourceId", "name category location")

    return res
    .status(200)
    .json(new ApiResponse(200, populated, "Booking updated successfully"))
})

const approveBooking = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid booking ID")
    }

    const booking = await Booking.findById(id).populate("resourceId", "name")
    if (!booking) {
        throw new ApiError(404, "Booking not found")
    }

    if (booking.status !== "pending") {
        throw new ApiError(400, `Cannot approve a booking that is already ${booking.status}`)
    }

    const conflict = await Booking.findOne({
        _id: { $ne: booking._id },
        resourceId: booking.resourceId._id,
        date: booking.date,
        status: "approved",
        startTime: { $lt: booking.endTime },
        endTime: { $gt: booking.startTime }
    })

    if (conflict) {
        throw new ApiError(409, "Cannot approve: conflicts with an already approved booking")
    }

    booking.status = "approved"
    booking.approvedBy = req.user._id
    booking.approvedAt = new Date()
    await booking.save()

    await Notification.create({
        userId: booking.userId,
        title: "Booking Approved",
        message: `Your booking for ${booking.resourceId?.name || "resource"} on ${booking.date} (${booking.startTime} - ${booking.endTime}) has been approved.`,
        type: "success",
        relatedBookingId: booking._id
    })

    await AuditLog.create({
        userId: req.user._id,
        action: "BOOKING_APPROVED",
        entityType: "Booking",
        entityId: booking._id,
        details: `Approved booking ${booking._id}`
    })

    return res
    .status(200)
    .json(new ApiResponse(200, booking, "Booking approved successfully"))
})

const rejectBooking = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { rejectionReason } = req.body

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid booking ID")
    }

    const booking = await Booking.findById(id).populate("resourceId", "name")
    if (!booking) {
        throw new ApiError(404, "Booking not found")
    }

    if (booking.status !== "pending") {
        throw new ApiError(400, `Cannot reject a booking that is already ${booking.status}`)
    }

    booking.status = "rejected"
    booking.rejectionReason = rejectionReason ? rejectionReason.trim() : "Rejected by administrator"
    await booking.save()

    await Notification.create({
        userId: booking.userId,
        title: "Booking Rejected",
        message: `Your booking for ${booking.resourceId?.name || "resource"} on ${booking.date} was rejected. Reason: ${booking.rejectionReason}`,
        type: "error",
        relatedBookingId: booking._id
    })

    await AuditLog.create({
        userId: req.user._id,
        action: "BOOKING_REJECTED",
        entityType: "Booking",
        entityId: booking._id,
        details: booking.rejectionReason
    })

    return res
    .status(200)
    .json(new ApiResponse(200, booking, "Booking rejected successfully"))
})

const cancelBooking = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid booking ID")
    }

    const booking = await Booking.findById(id).populate("resourceId", "name")
    if (!booking) {
        throw new ApiError(404, "Booking not found")
    }

    const isOwner = booking.userId.toString() === req.user._id.toString()
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
        throw new ApiError(403, "You are not allowed to cancel this booking")
    }

    if (!["pending", "approved"].includes(booking.status)) {
        throw new ApiError(400, `Cannot cancel a booking that is ${booking.status}`)
    }

    // check notice window for approved bookings
    if (!isAdmin && booking.status === "approved") {
        const settings = await getAppSettings()
        if (!settings.cancellationPolicy?.allowCancelApproved) {
            throw new ApiError(403, "Approved bookings cannot be cancelled. Contact administrator.")
        }

        const bookingStart = new Date(`${booking.date}T${booking.startTime}:00`)
        const hoursLeft = (bookingStart - new Date()) / (1000 * 60 * 60)
        const minHours = settings.cancellationPolicy?.minNoticeHours || 2
        if (hoursLeft < minHours) {
            throw new ApiError(400, `Approved bookings must be cancelled at least ${minHours} hours before start time`)
        }
    }

    booking.status = "cancelled"
    booking.cancelledAt = new Date()
    booking.cancelledBy = req.user._id
    await booking.save()

    if (isOwner) {
        await notifyAllAdmins(
            "Booking Cancelled",
            `${req.user.name} cancelled their booking for ${booking.resourceId?.name || "resource"} on ${booking.date}.`,
            "warning",
            booking._id
        )
    } else {
        await Notification.create({
            userId: booking.userId,
            title: "Booking Cancelled by Admin",
            message: `Your booking for ${booking.resourceId?.name || "resource"} on ${booking.date} was cancelled by an administrator.`,
            type: "warning",
            relatedBookingId: booking._id
        })
    }

    await AuditLog.create({
        userId: req.user._id,
        action: "BOOKING_CANCELLED",
        entityType: "Booking",
        entityId: booking._id,
        details: `Cancelled booking ${booking._id}`
    })

    return res
    .status(200)
    .json(new ApiResponse(200, booking, "Booking cancelled successfully"))
})

export {
    createBooking,
    getMyBookings,
    getBookingHistory,
    getAllBookings,
    getBookingById,
    updateBooking,
    approveBooking,
    rejectBooking,
    cancelBooking,
    syncCompletedBookings
}
