import dotenv from "dotenv";
dotenv.config({ path: "./.env" })

import mongoose from "mongoose";
import connectDB from "./db/index.js";
import { User } from "./models/user.model.js";

const createAdmin = async () => {
    const email = (process.argv[2] || "admin@campusreserve.edu").trim().toLowerCase()
    const password = process.argv[3] || "Admin@123"
    const name = process.argv[4] || "System Administrator"

    try {
        await connectDB()

        const existingUser = await User.findOne({ email })
        if (existingUser) {
            existingUser.role = "admin"
            existingUser.status = "active"
            await existingUser.save({ validateBeforeSave: false })
            console.log(`Updated existing user ${email} to admin role.`)
        } else {
            await User.create({
                name,
                email,
                password,
                role: "admin",
                department: "Administration"
            })
            console.log(`Created admin user: ${email}`)
        }
    } catch (error) {
        console.error("Failed to create admin:", error.message)
        process.exitCode = 1
    } finally {
        await mongoose.disconnect()
    }
}

createAdmin()
