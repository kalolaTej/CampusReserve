import mongoose, { Schema } from "mongoose";

const auditLogSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        action: {
            type: String,
            required: true,
            trim: true
        },
        entityType: {
            type: String,
            required: true,
            trim: true
        },
        entityId: {
            type: Schema.Types.ObjectId,
            default: null
        },
        details: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
)

export const AuditLog = mongoose.model("AuditLog", auditLogSchema)
