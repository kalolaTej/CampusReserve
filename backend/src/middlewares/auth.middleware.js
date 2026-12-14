import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js";

export const verifyJWT = asyncHandler(async (req, _, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")

        if (!token) {
            throw new ApiError(401, "Unauthorized request")
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

        const user = await User.findById(decodedToken?._id).select("-password -refreshToken")

        if (!user) {
            throw new ApiError(401, "Invalid Access Token")
        }

        if (user.status === "inactive") {
            throw new ApiError(403, "Your account is deactivated")
        }

        req.user = user;
        next()
    } catch (error) {
        throw new ApiError(error?.statusCode || 401, error?.message || "Invalid access token")
    }
})

export const authorizeRoles = (...roles) => {
    return (req, _, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            throw new ApiError(403, "You are not allowed to perform this action")
        }
        next()
    }
}

const requestCounts = new Map()

export const authRateLimiter = (req, _, next) => {
    const ip = req.ip || "unknown"
    const now = Date.now()
    const windowMs = 15 * 60 * 1000
    const maxRequests = 100

    const entry = requestCounts.get(ip)

    if (!entry || now - entry.startTime > windowMs) {
        requestCounts.set(ip, { count: 1, startTime: now })
        return next()
    }

    entry.count += 1
    if (entry.count > maxRequests) {
        throw new ApiError(429, "Too many requests, please try again later")
    }

    next()
}
