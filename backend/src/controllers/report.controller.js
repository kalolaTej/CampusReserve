import mongoose from "mongoose";
import { Booking } from "../models/booking.model.js";
import { Resource } from "../models/resource.model.js";
import { User } from "../models/user.model.js";
import { Setting } from "../models/setting.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { syncCompletedBookings } from "./booking.controller.js";

function getHoursBetween(startTime, endTime) {
    const startParts = (startTime || "00:00").split(":")
    const endParts = (endTime || "00:00").split(":")
    const startMins = Number(startParts[0]) * 60 + Number(startParts[1])
    const endMins = Number(endParts[0]) * 60 + Number(endParts[1])
    const diff = (endMins - startMins) / 60
    return diff > 0 ? diff : 0
}

const getDashboardReport = asyncHandler(async (req, res) => {
    await syncCompletedBookings()

    const totalUsers = await User.countDocuments()
    const totalResources = await Resource.countDocuments()

    const statusCounts = await Booking.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } }
    ])

    const stats = {
        totalUsers,
        totalResources,
        totalBookings: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        cancelled: 0,
        completed: 0
    }

    for (const item of statusCounts) {
        stats[item._id] = item.count
        stats.totalBookings += item.count
    }

    return res
    .status(200)
    .json(new ApiResponse(200, stats, "Dashboard report fetched successfully"))
})

const getBookingReports = asyncHandler(async (req, res) => {
    await syncCompletedBookings()

    const { startDate, endDate, resourceId, department, format } = req.query
    const currentYear = new Date().getFullYear()

    const filter = {}
    if (startDate || endDate) {
        filter.date = {}
        if (startDate) filter.date.$gte = startDate
        if (endDate) filter.date.$lte = endDate
    }
    if (resourceId && mongoose.isValidObjectId(resourceId)) {
        filter.resourceId = resourceId
    }

    let bookings = await Booking.find(filter)
        .populate("userId", "name email department")
        .populate("resourceId", "name category")
        .sort({ date: -1 })

    if (department) {
        const searchDept = department.trim().toLowerCase()
        bookings = bookings.filter((b) =>
            (b.userId?.department || "").toLowerCase().includes(searchDept)
        )
    }

    // export csv
    if (format === "csv") {
        const csvLines = ["BookingID,User,Email,Department,Resource,Category,Date,StartTime,EndTime,Status"]
        for (const b of bookings) {
            const line = [
                b._id,
                b.userId?.name || "Deleted User",
                b.userId?.email || "-",
                b.userId?.department || "-",
                b.resourceId?.name || "-",
                b.resourceId?.category || "-",
                b.date,
                b.startTime,
                b.endTime,
                b.status
            ].join(",")
            csvLines.push(line)
        }

        res.setHeader("Content-Type", "text/csv")
        res.setHeader("Content-Disposition", "attachment; filename=booking-report.csv")
        return res.status(200).send(csvLines.join("\n"))
    }

    // monthly counts (jan-dec)
    const monthlyCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    const statusMap = {}
    const departmentMap = {}
    const userMap = {}

    for (const b of bookings) {
        if (b.date && b.date.startsWith(String(currentYear))) {
            const monthNumber = Number(b.date.split("-")[1])
            if (monthNumber >= 1 && monthNumber <= 12) {
                monthlyCounts[monthNumber - 1] += 1
            }
        }

        statusMap[b.status] = (statusMap[b.status] || 0) + 1

        const deptName = b.userId?.department || "Unassigned"
        departmentMap[deptName] = (departmentMap[deptName] || 0) + 1

        const uId = b.userId?._id?.toString() || "deleted"
        if (!userMap[uId]) {
            userMap[uId] = {
                userName: b.userId?.name || "Deleted User",
                email: b.userId?.email || "-",
                department: b.userId?.department || "-",
                totalBookings: 0
            }
        }
        userMap[uId].totalBookings += 1
    }

    const statusSummary = Object.keys(statusMap).map((key) => ({
        _id: key,
        count: statusMap[key]
    }))

    const departmentBreakdown = Object.keys(departmentMap).map((key) => ({
        _id: key,
        totalBookings: departmentMap[key]
    }))

    const userActivity = Object.values(userMap)
        .sort((a, b) => b.totalBookings - a.totalBookings)
        .slice(0, 10)

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                year: currentYear,
                monthlyCounts,
                statusSummary,
                departmentBreakdown,
                userActivity
            },
            "Booking reports fetched successfully"
        )
    )
})

const getResourceReports = asyncHandler(async (req, res) => {
    await syncCompletedBookings()

    const { format } = req.query
    const now = new Date()
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
    const daysElapsed = Math.max(1, now.getDate())

    let settings = await Setting.findOne()
    if (!settings) {
        settings = await Setting.create({})
    }

    const openTime = settings.operatingHours?.startTime || "08:00"
    const closeTime = settings.operatingHours?.endTime || "20:00"
    const availableHoursPerResource = getHoursBetween(openTime, closeTime) * daysElapsed

    const resources = await Resource.find()
    const monthlyBookings = await Booking.find({
        date: { $regex: `^${monthPrefix}` },
        status: { $in: ["approved", "completed", "pending"] }
    })

    const completedBookings = await Booking.find({
        status: { $in: ["approved", "completed"] }
    }).populate("resourceId", "category")

    const categoryMap = {}
    for (const b of completedBookings) {
        const cat = b.resourceId?.category
        if (cat) {
            categoryMap[cat] = (categoryMap[cat] || 0) + 1
        }
    }

    const categoryBreakdown = Object.keys(categoryMap).map((key) => ({
        _id: key,
        count: categoryMap[key]
    }))

    const popularResources = []
    for (const r of resources) {
        let countThisMonth = 0
        let approvedHours = 0

        for (const b of monthlyBookings) {
            if (b.resourceId.toString() === r._id.toString()) {
                countThisMonth += 1
                if (b.status === "approved" || b.status === "completed") {
                    approvedHours += getHoursBetween(b.startTime, b.endTime)
                }
            }
        }

        let utilizationPercent = 0
        if (availableHoursPerResource > 0) {
            utilizationPercent = Math.min(100, Math.round((approvedHours / availableHoursPerResource) * 100))
        }

        popularResources.push({
            _id: r._id,
            name: r.name,
            category: r.category,
            bookingsThisMonth: countThisMonth,
            approvedHours: Math.round(approvedHours * 10) / 10,
            utilizationPercent
        })
    }

    popularResources.sort((a, b) => b.bookingsThisMonth - a.bookingsThisMonth)

    if (format === "csv") {
        const csvLines = ["Resource,Category,BookingsThisMonth,ApprovedHours,UtilizationPercent"]
        for (const r of popularResources) {
            csvLines.push(`${r.name},${r.category},${r.bookingsThisMonth},${r.approvedHours},${r.utilizationPercent}%`)
        }

        res.setHeader("Content-Type", "text/csv")
        res.setHeader("Content-Disposition", "attachment; filename=resource-utilization-report.csv")
        return res.status(200).send(csvLines.join("\n"))
    }

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                categoryBreakdown,
                popularResources
            },
            "Resource reports fetched successfully"
        )
    )
})

export {
    getDashboardReport,
    getBookingReports,
    getResourceReports
}
