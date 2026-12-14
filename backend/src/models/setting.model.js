import mongoose, { Schema } from "mongoose";

const settingSchema = new Schema(
    {
        collegeName: {
            type: String,
            default: "CampusReserve University",
            trim: true
        },
        collegeEmail: {
            type: String,
            default: "support@campusreserve.edu",
            trim: true
        },
        collegePhone: {
            type: String,
            default: "",
            trim: true
        },
        bookingRules: {
            maxAdvanceDays: {
                type: Number,
                default: 30
            },
            minDurationMinutes: {
                type: Number,
                default: 30
            },
            maxDurationMinutes: {
                type: Number,
                default: 240
            },
            requireApproval: {
                type: Boolean,
                default: true
            },
            includePendingInConflict: {
                type: Boolean,
                default: true
            }
        },
        operatingHours: {
            startTime: {
                type: String,
                default: "08:00"
            },
            endTime: {
                type: String,
                default: "20:00"
            }
        },
        cancellationPolicy: {
            minNoticeHours: {
                type: Number,
                default: 2
            },
            allowCancelApproved: {
                type: Boolean,
                default: true
            }
        }
    },
    {
        timestamps: true
    }
)

export const Setting = mongoose.model("Setting", settingSchema)
