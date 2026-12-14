import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const resourceSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        category: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        building: {
            type: String,
            trim: true,
            default: ""
        },
        location: {
            type: String,
            required: true,
            trim: true
        },
        capacity: {
            type: Number,
            required: true,
            min: 1
        },
        description: {
            type: String,
            trim: true,
            default: ""
        },
        facilities: {
            type: String,
            trim: true,
            default: ""
        },
        image: {
            type: String,
            default: ""
        },
        status: {
            type: String,
            enum: ["active", "inactive", "maintenance"],
            default: "active",
            index: true
        },
        maintenanceSchedules: [
            {
                date: {
                    type: String,
                    required: true
                },
                startTime: {
                    type: String,
                    required: true
                },
                endTime: {
                    type: String,
                    required: true
                },
                reason: {
                    type: String,
                    trim: true,
                    default: "Scheduled Maintenance"
                }
            }
        ]
    },
    {
        timestamps: true
    }
)

resourceSchema.plugin(mongooseAggregatePaginate)

export const Resource = mongoose.model("Resource", resourceSchema)
