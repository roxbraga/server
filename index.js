const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const app = express()

const userRoutes = require("./routes/user")
const postRoutes = require("./routes/post")
const commentRoutes = require("./routes/comment")


// middleware
app.use(cors({
	origin: process.env.FRONTEND_URL,
	credentials: false
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))


mongoose.connection.on("error", err => {
	console.error("MongoDB runtime error:", err)
})


// Database connection
const connectDb = async () => {
	try {
		await mongoose.connect(process.env.MONGODB_URL, { autoIndex: true })
		console.log("MongoDB connected successfully")

		// Start cron jobs after DB is connected
		if (require.main === module) {
			require("./crons/cleanupPosts")
			require("./crons/cleanupInactiveUsers")
			require("./crons/dailyStats")
		}

		const PORT = process.env.PORT || 5000
		if (require.main === module) {
			app.listen(PORT, () => {
				console.log(`Server running on http://localhost:${PORT}`)
			})
		}

	} catch (err) {
		console.error("MongoDB connection failed", err.message)
		process.exit(1)
	}
}

connectDb()

app.use("/users", userRoutes)
app.use("/post", postRoutes)
app.use("/comments", commentRoutes)

module.exports = { app, mongoose }
