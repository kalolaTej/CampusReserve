import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.set("trust proxy", 1)

const corsOrigin = process.env.CORS_ORIGIN === "*"
    ? true
    : (process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : true)

app.use(cors({
    origin: corsOrigin,
    credentials: true
}))

app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(express.static("public"))
app.use(cookieParser())

// routes import
import healthcheckRouter from "./routes/healthcheck.routes.js"
import authRouter from "./routes/auth.routes.js"
import userRouter from "./routes/user.routes.js"
import resourceRouter from "./routes/resource.routes.js"
import bookingRouter from "./routes/booking.routes.js"
import notificationRouter from "./routes/notification.routes.js"
import reportRouter from "./routes/report.routes.js"
import settingRouter from "./routes/setting.routes.js"
import dashboardRouter from "./routes/dashboard.routes.js"
import feedbackRouter from "./routes/feedback.routes.js"
import { errorHandler } from "./middlewares/error.middleware.js"
import { ApiError } from "./utils/ApiError.js"

// routes declaration
app.use("/api/healthcheck", healthcheckRouter)
app.use("/api/auth", authRouter)
app.use("/api/users", userRouter)
app.use("/api/resources", resourceRouter)
app.use("/api/bookings", bookingRouter)
app.use("/api/notifications", notificationRouter)
app.use("/api/reports", reportRouter)
app.use("/api/settings", settingRouter)
app.use("/api/dashboard", dashboardRouter)
app.use("/api/feedback", feedbackRouter)

// serve frontend files
const frontendPath = path.resolve(__dirname, "../../frontend")
if (fs.existsSync(frontendPath)) {
    app.use(express.static(frontendPath))
}

// unknown api route
app.use("/api", (req, res, next) => {
    next(new ApiError(404, "API route not found"))
})

// error handler
app.use(errorHandler)

export { app }
