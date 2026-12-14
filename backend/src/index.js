import dotenv from "dotenv";
dotenv.config({ path: "./.env" })

import connectDB from "./db/index.js";
import { app } from "./app.js";

connectDB()
.then(() => {
    const port = process.env.PORT || 8000
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });
})
.catch((error) => {
    console.log("MONGODB connection failed... ", error);
})
