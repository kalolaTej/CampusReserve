import { ApiError } from "../utils/ApiError.js";

const errorHandler = (err, req, res, next) => {
    let statusCode = err?.statusCode || 500
    let message = err?.message || "Something went wrong"
    let errors = err?.errors || []

    if (err?.name === "ValidationError") {
        statusCode = 400
        errors = Object.values(err.errors).map((item) => item.message)
        message = errors.join(", ")
    } else if (err?.code === 11000) {
        statusCode = 409
        const field = Object.keys(err.keyValue || {})[0] || "field"
        message = `${field} already exists`
    } else if (err?.name === "CastError") {
        statusCode = 400
        message = `Invalid ${err.path || "ID"}`
    } else if (err?.name === "JsonWebTokenError" || err?.name === "TokenExpiredError") {
        statusCode = 401
        message = "Invalid or expired token"
    }

    if (!(err instanceof ApiError)) {
        err = new ApiError(statusCode, message, errors)
    }

    return res.status(statusCode).json({
        statusCode,
        data: null,
        message,
        success: false,
        errors
    })
}

export { errorHandler }
