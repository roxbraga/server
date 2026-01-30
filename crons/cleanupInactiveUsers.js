const cron = require("node-cron")
const User = require("../models/User")

cron.schedule("0 3 * * 0", async () => {
	console.log("Cleaning inactive users...")

	const threeMonths = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)

	await User.deleteMany({
		updatedAt: { $lt: threeMonths },
		isAdmin: false
	})

	console.log("Inactive users removed")
})
