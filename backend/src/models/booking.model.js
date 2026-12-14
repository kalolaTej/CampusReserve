import mongoose, { Schema } from "mongoose";

const bookingSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        resourceId: {
            type: Schema.Types.ObjectId,
            ref: "Resource",
            required: true,
            index: true
        },
        date: {
            type: String, // YYYY-MM-DD
            required: true,
            index: true
        },
        startTime: {
            type: String, // HH:mm
            required: true
        },
        endTime: {
            type: String, // HH:mm
            required: true
        },
        purpose: {
            type: String,
            required: true,
            trim: true
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "cancelled", "completed"],
            default: "pending",
            index: true
        },
        approvedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        approvedAt: {
            type: Date,
            default: null
        },
        rejectionReason: {
            type: String,
            trim: true,
            default: ""
        },
        cancelledAt: {
            type: Date,
            default: null
        },
        cancelledBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        isRecurring: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
)

bookingSchema.index({ resourceId: 1, date: 1, status: 1 })

export const Booking = mongoose.model("Booking", bookingSchema)
