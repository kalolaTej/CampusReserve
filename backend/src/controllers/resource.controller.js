import { isValidObjectId } from "mongoose";
import { Resource } from "../models/resource.model.js";
import { Booking } from "../models/booking.model.js";
import { Setting } from "../models/setting.model.js";
import { Feedback } from "../models/feedback.model.js";
import { Notification } from "../models/notification.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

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

const getAllResources = asyncHandler(async (req, res) => {
    const { search, category, capacity, availability, includeInactive, date, startTime, endTime } = req.query

    const filter = {}

    if (includeInactive !== "true" || req.user?.role !== "admin") {
        filter.status = { $ne: "inactive" }
    }

    if (search) {
        filter.$or = [
            { name: { $regex: search.trim(), $options: "i" } },
            { category: { $regex: search.trim(), $options: "i" } },
            { location: { $regex: search.trim(), $options: "i" } },
            { building: { $regex: search.trim(), $options: "i" } }
        ]
    }

    if (category && category !== "All") {
        filter.category = category
    }

    if (capacity === "Small") {
        filter.capacity = { $lte: 10 }
    } else if (capacity === "Medium") {
        filter.capacity = { $gt: 10, $lte: 50 }
    } else if (capacity === "Large") {
        filter.capacity = { $gt: 50 }
    }

    const resources = await Resource.find(filter).sort({ createdAt: -1 })

    const checkDate = date || getTodayDate()
    const checkStart = startTime || getCurrentTime()
    const checkEnd = endTime || checkStart

    const resourceList = []

    for (const resource of resources) {
        const resourceData = resource.toObject()
        let availabilityStatus = "Available"

        if (resource.status === "maintenance") {
            availabilityStatus = "Maintenance"
        } else if (resource.status === "inactive") {
            availabilityStatus = "Inactive"
        } else {
            const bookedNow = await Booking.findOne({
                resourceId: resource._id,
                date: checkDate,
                status: { $in: ["approved", "pending"] },
                startTime: { $lte: checkEnd },
                endTime: { $gt: checkStart }
            })

            if (bookedNow) {
                availabilityStatus = "Booked"
            }
        }

        resourceData.availabilityStatus = availabilityStatus

        if (!availability || availability === "All" || availabilityStatus.toLowerCase() === availability.toLowerCase()) {
            resourceList.push(resourceData)
        }
    }

    return res
        .status(200)
        .json(new ApiResponse(200, resourceList, "Resources fetched successfully"))
})

const getResourceById = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid resource ID")
    }

    const resource = await Resource.findById(id)

    if (!resource) {
        throw new ApiError(404, "Resource not found")
    }

    const today = getTodayDate()
    const currentTime = getCurrentTime()

    const bookedNow = await Booking.findOne({
        resourceId: id,
        date: today,
        status: { $in: ["approved", "pending"] },
        startTime: { $lte: currentTime },
        endTime: { $gt: currentTime }
    })

    let availabilityStatus = "Available"
    if (resource.status === "maintenance") {
        availabilityStatus = "Maintenance"
    } else if (resource.status === "inactive") {
        availabilityStatus = "Inactive"
    } else if (bookedNow) {
        availabilityStatus = "Booked"
    }

    const upcomingBookings = await Booking.find({
        resourceId: id,
        date: { $gte: today },
        status: { $in: ["approved", "pending"] }
    })
        .select("date startTime endTime status")
        .sort({ date: 1, startTime: 1 })
        .limit(10)

    const feedbacks = await Feedback.find({ resourceId: id })
        .populate("userId", "name")
        .sort({ createdAt: -1 })
        .limit(10)

    const resourceData = resource.toObject()
    resourceData.availabilityStatus = availabilityStatus
    resourceData.upcomingBookings = upcomingBookings
    resourceData.feedbacks = feedbacks

    return res
        .status(200)
        .json(new ApiResponse(200, resourceData, "Resource fetched successfully"))
})

const getResourceAvailability = asyncHandler(async (req, res) => {
    const { id } = req.params
    const date = req.query.date || getTodayDate()

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid resource ID")
    }

    const resource = await Resource.findById(id)

    if (!resource) {
        throw new ApiError(404, "Resource not found")
    }

    let settings = await Setting.findOne()
    if (!settings) {
        settings = await Setting.create({})
    }

    const bookings = await Booking.find({
        resourceId: id,
        date,
        status: { $in: ["approved", "pending"] }
    })
        .select("startTime endTime status purpose")
        .sort({ startTime: 1 })

    const maintenanceBlocks = (resource.maintenanceSchedules || []).filter(
        (item) => item.date === date
    )

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {
                    resourceId: resource._id,
                    resourceName: resource.name,
                    resourceStatus: resource.status,
                    date,
                    operatingHours: settings.operatingHours,
                    bookedSlots: bookings,
                    maintenanceBlocks
                },
                "Resource availability fetched successfully"
            )
        )
})

const createResource = asyncHandler(async (req, res) => {
    const { name, category, building, location, capacity, description, facilities, image, status } = req.body

    if (!name || !category || !location) {
        throw new ApiError(400, "Name, category, and location are required")
    }

    const parsedCapacity = Number(capacity)
    if (!parsedCapacity || parsedCapacity < 1) {
        throw new ApiError(400, "Valid capacity is required")
    }

    let imageUrl = image || "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80"

    if (req.file?.path) {
        const uploadedImage = await uploadOnCloudinary(req.file.path)
        if (uploadedImage?.url) {
            imageUrl = uploadedImage.url
        } else {
            imageUrl = `/temp/${req.file.filename}`
        }
    }

    const facilitiesText = Array.isArray(facilities) ? facilities.join(", ") : (facilities || "")

    let resourceStatus = "active"
    if (status && ["active", "inactive", "maintenance"].includes(status.toLowerCase())) {
        resourceStatus = status.toLowerCase()
    }

    const resource = await Resource.create({
        name: name.trim(),
        category: category.trim(),
        building: building || "",
        location: location.trim(),
        capacity: parsedCapacity,
        description: description || "",
        facilities: facilitiesText,
        image: imageUrl,
        status: resourceStatus
    })

    return res
        .status(201)
        .json(new ApiResponse(201, resource, "Resource created successfully"))
})

const updateResource = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { name, category, building, location, capacity, description, facilities, image, status, maintenanceSchedules } = req.body

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid resource ID")
    }

    const resource = await Resource.findById(id)

    if (!resource) {
        throw new ApiError(404, "Resource not found")
    }

    const oldStatus = resource.status

    if (name && name.trim()) resource.name = name.trim()
    if (category && category.trim()) resource.category = category.trim()
    if (building !== undefined) resource.building = building.trim()
    if (location && location.trim()) resource.location = location.trim()

    if (capacity !== undefined) {
        const parsedCapacity = Number(capacity)
        if (!parsedCapacity || parsedCapacity < 1) {
            throw new ApiError(400, "Capacity must be at least 1")
        }
        resource.capacity = parsedCapacity
    }

    if (description !== undefined) resource.description = description.trim()
    if (facilities !== undefined) {
        resource.facilities = Array.isArray(facilities) ? facilities.join(", ") : facilities.trim()
    }
    if (image && image.trim()) resource.image = image.trim()

    if (req.file?.path) {
        const uploadedImage = await uploadOnCloudinary(req.file.path)
        resource.image = uploadedImage?.url || `/temp/${req.file.filename}`
    }

    if (status) {
        const cleanStatus = status.toLowerCase().trim()
        if (!["active", "inactive", "maintenance"].includes(cleanStatus)) {
            throw new ApiError(400, "Invalid status. Allowed: active, inactive, maintenance")
        }
        resource.status = cleanStatus
    }

    if (Array.isArray(maintenanceSchedules)) {
        resource.maintenanceSchedules = maintenanceSchedules
    }

    await resource.save()

    // alert users if room goes under maintenance or inactive
    if (oldStatus !== resource.status && resource.status !== "active") {
        const affectedBookings = await Booking.find({
            resourceId: resource._id,
            date: { $gte: getTodayDate() },
            status: { $in: ["pending", "approved"] }
        })

        for (const booking of affectedBookings) {
            await Notification.create({
                userId: booking.userId,
                title: "Resource Availability Changed",
                message: `${resource.name} has been marked as ${resource.status}. Please check your booking on ${booking.date}.`,
                type: "warning",
                relatedBookingId: booking._id
            })
        }
    }

    return res
        .status(200)
        .json(new ApiResponse(200, resource, "Resource updated successfully"))
})

const deleteResource = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!isValidObjectId(id)) {
        throw new ApiError(400, "Invalid resource ID")
    }

    const resource = await Resource.findById(id)

    if (!resource) {
        throw new ApiError(404, "Resource not found")
    }

    await Resource.findByIdAndDelete(id)

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Resource deleted successfully"))
})

export {
    getAllResources,
    getResourceById,
    getResourceAvailability,
    createResource,
    updateResource,
    deleteResource
}
