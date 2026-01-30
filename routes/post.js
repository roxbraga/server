const express = require("express")
const { verify, verifyAdmin } = require("../auth")
const postController = require("../controllers/post")

const router = express.Router()

router.post("/", verify, postController.createPost)
router.get("/", postController.getAllPosts)
router.get("/:postId", postController.getSinglePost)
router.patch("/:postId", verify, postController.updatePost)
router.delete("/:postId", verify, postController.deletePost)

module.exports = router
