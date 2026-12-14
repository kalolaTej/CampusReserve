import { isValidObjectId } from "mongoose";
import { Notification } from "../models/notification.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getNotifications = asyncHandler(async (req, res) => {
    const notifications = await Notification.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(50)

    const unreadCount = await Notification.countDocuments({
        userId: req.user._id,
        isRead: false
    })

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                notifications,
                unreadCount
            },
            "Notifications fetched successfully"
        )
    )
})

const markNotificationAsRead = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid notification ID")
    }

    const notification = await Notification.findOneAndUpdate(
        { _id: id, userId: req.user._id },
        { $set: { isRead: true } },
        { new: true }
    )

    if (!notification) {
        throw new ApiError(404, "Notification not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, notification, "Notification marked as read"))
})

const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
    await Notification.updateMany(
        { userId: req.user._id, isRead: false },
        { $set: { isRead: true } }
    )

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "All notifications marked as read"))
})

const deleteNotification = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid notification ID")
    }

    const notification = await Notification.findOneAndDelete({
        _id: id,
        userId: req.user._id
    })

    if (!notification) {
        throw new ApiError(404, "Notification not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "Notification deleted successfully"))
})

export {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
}
