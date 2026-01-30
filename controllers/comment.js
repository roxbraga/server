const Comment = require("../models/Comment")

// Add Comment
module.exports.addComment = async (req, res) => {
	const { content } = req.body

	if (!content) {
		return res.status(400).json({ message: "Comment required" })
	}

	const comment = await Comment.create({
		content,
		post: req.params.postId,
		user: req.user.id
	})

	res.status(201).json({ message: "Comment added", comment })
}


// Get Comments for Post
module.exports.getComments = async (req, res) => {
	const comments = await Comment.find({ post: req.params.postId })
		.populate("user", "firstName email")

	res.json(comments)
}


// Delete Comment (Admin only)
module.exports.deleteComment = async (req, res) => {
	await Comment.findByIdAndDelete(req.params.commentId)
	res.json({ message: "Comment deleted" })
}
