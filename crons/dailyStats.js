const cron = require("node-cron")
const User = require("../models/User")
const Post = require("../models/Post")

cron.schedule("0 1 * * *", async () => {
	try {
		const userCount = await User.countDocuments()
		const postCount = await Post.countDocuments()

		console.log("DAILY STATS")
		console.log("Users:", userCount)
		console.log("Posts:", postCount)

	} catch (err) {
		console.error("Cron dailyStats error:", err.message)
	}
})
