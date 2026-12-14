import { isValidObjectId } from "mongoose";
import { Feedback } from "../models/feedback.model.js";
import { Resource } from "../models/resource.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const addFeedback = asyncHandler(async (req, res) => {
    const { resourceId } = req.params
    const { rating, comment } = req.body

    if (!isValidObjectId(resourceId)) {
        throw new ApiError(400, "Invalid resourceId")
    }

    const numericRating = Number(rating)
    if (!numericRating || numericRating < 1 || numericRating > 5) {
        throw new ApiError(400, "Rating between 1 and 5 is required")
    }

    const resource = await Resource.findById(resourceId)
    if (!resource) {
        throw new ApiError(404, "Resource not found")
    }

    const feedback = await Feedback.create({
        userId: req.user._id,
        resourceId,
        rating: numericRating,
        comment: comment?.trim() || ""
    })

    return res
    .status(201)
    .json(new ApiResponse(201, feedback, "Feedback submitted successfully"))
})

const getResourceFeedback = asyncHandler(async (req, res) => {
    const { resourceId } = req.params

    if (!isValidObjectId(resourceId)) {
        throw new ApiError(400, "Invalid resourceId")
    }

    const feedbacks = await Feedback.find({ resourceId })
        .populate("userId", "name role")
        .sort({ createdAt: -1 })

    return res
    .status(200)
    .json(new ApiResponse(200, feedbacks, "Feedback fetched successfully"))
})

export {
    addFeedback,
    getResourceFeedback
}
