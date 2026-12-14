import { Setting } from "../models/setting.model.js";
import { AuditLog } from "../models/auditLog.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getSettings = asyncHandler(async (req, res) => {
    let settings = await Setting.findOne()
    if (!settings) {
        settings = await Setting.create({})
    }

    return res
    .status(200)
    .json(new ApiResponse(200, settings, "Settings fetched successfully"))
})

const updateSettings = asyncHandler(async (req, res) => {
    const {
        collegeName,
        collegeEmail,
        collegePhone,
        bookingRules,
        operatingHours,
        cancellationPolicy
    } = req.body

    let settings = await Setting.findOne()
    if (!settings) {
        settings = new Setting({})
    }

    if (collegeName !== undefined) settings.collegeName = collegeName.trim()
    if (collegeEmail !== undefined) settings.collegeEmail = collegeEmail.trim()
    if (collegePhone !== undefined) settings.collegePhone = collegePhone.trim()

    if (bookingRules && typeof bookingRules === "object") {
        if (bookingRules.maxAdvanceDays !== undefined) {
            const val = Number(bookingRules.maxAdvanceDays)
            if (val < 1) throw new ApiError(400, "maxAdvanceDays must be at least 1")
            settings.bookingRules.maxAdvanceDays = val
        }
        if (bookingRules.minDurationMinutes !== undefined) {
            const val = Number(bookingRules.minDurationMinutes)
            if (val < 15) throw new ApiError(400, "minDurationMinutes must be at least 15")
            settings.bookingRules.minDurationMinutes = val
        }
        if (bookingRules.maxDurationMinutes !== undefined) {
            const val = Number(bookingRules.maxDurationMinutes)
            if (val < settings.bookingRules.minDurationMinutes) {
                throw new ApiError(400, "maxDurationMinutes must be greater than minDurationMinutes")
            }
            settings.bookingRules.maxDurationMinutes = val
        }
        if (typeof bookingRules.requireApproval === "boolean") {
            settings.bookingRules.requireApproval = bookingRules.requireApproval
        }
        if (typeof bookingRules.includePendingInConflict === "boolean") {
            settings.bookingRules.includePendingInConflict = bookingRules.includePendingInConflict
        }
    }

    if (operatingHours && typeof operatingHours === "object") {
        if (operatingHours.startTime) settings.operatingHours.startTime = operatingHours.startTime
        if (operatingHours.endTime) settings.operatingHours.endTime = operatingHours.endTime
        if (settings.operatingHours.startTime >= settings.operatingHours.endTime) {
            throw new ApiError(400, "Operating endTime must be after startTime")
        }
    }

    if (cancellationPolicy && typeof cancellationPolicy === "object") {
        if (cancellationPolicy.minNoticeHours !== undefined) {
            settings.cancellationPolicy.minNoticeHours = Number(cancellationPolicy.minNoticeHours)
        }
        if (typeof cancellationPolicy.allowCancelApproved === "boolean") {
            settings.cancellationPolicy.allowCancelApproved = cancellationPolicy.allowCancelApproved
        }
    }

    await settings.save()

    await AuditLog.create({
        userId: req.user._id,
        action: "SETTINGS_UPDATED",
        entityType: "Setting",
        entityId: settings._id,
        details: "Updated application settings"
    })

    return res
    .status(200)
    .json(new ApiResponse(200, settings, "Settings updated successfully"))
})

export {
    getSettings,
    updateSettings
}
