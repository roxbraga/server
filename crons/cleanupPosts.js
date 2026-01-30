const cron = require("node-cron")
const Post = require("../models/Post")

cron.schedule("0 0 * * *", async () => {
	console.log("Running post cleanup cron...")

	try {
		const oneMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

		const result = await Post.deleteMany({
			createdAt: { $lt: oneMonth }
		})

		console.log(`Deleted ${result.deletedCount} old posts`)
	} catch (err) {
		console.error("Cron error:", err.message)
	}
})
