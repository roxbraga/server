const Post = require("../models/Post")

// Create Post
module.exports.createPost = async (req, res) => {
	try {
		const { title, content } = req.body

		if (!title || !content) {
			return res.status(400).json({ message: "Title and content required" })
		}

		const post = await Post.create({
			title,
			content,
			author: req.user.id
		})

		return res.status(201).json({ message: "Post created", post })

	} catch (err) {
		return res.status(500).json({ message: "Server error" })
	}
}


// Get All Posts
module.exports.getAllPosts = async (req, res) => {
	const posts = await Post.find().populate("author", "firstName email")
	res.json(posts)
}


// Get Single Post
module.exports.getSinglePost = async (req, res) => {
	const post = await Post.findById(req.params.postId)
		.populate("author", "firstName email")

	if (!post) {
		return res.status(404).json({ message: "Post not found" })
	}

	res.json(post)
}


// Update Post (Owner or Admin)
module.exports.updatePost = async (req, res) => {
	const post = await Post.findById(req.params.postId)

	if (!post) {
		return res.status(404).json({ message: "Post not found" })
	}

	if (post.author.toString() !== req.user.id && !req.user.isAdmin) {
		return res.status(403).json({ message: "Not allowed" })
	}

	Object.assign(post, req.body)
	await post.save()

	res.json({ message: "Post updated", post })
}


// Delete Post (Owner or Admin)
module.exports.deletePost = async (req, res) => {
	const post = await Post.findById(req.params.postId)

	if (!post) {
		return res.status(404).json({ message: "Post not found" })
	}

	if (post.author.toString() !== req.user.id && !req.user.isAdmin) {
		return res.status(403).json({ message: "Not allowed" })
	}

	await post.deleteOne()
	res.json({ message: "Post deleted" })
}
