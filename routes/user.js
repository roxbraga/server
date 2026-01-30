const express = require('express');
const userController = require('../controllers/user');
const { verify, verifyAdmin } = require("../auth");
const router = express.Router()


router.post("/register", userController.registerUser)
router.post("/login", userController.login)
router.get("/:userId", verify, userController.getUserDetails)
router.patch("/:userId", verify, verifyAdmin, userController.updateUser)
router.put("/change-password", verify, userController.changePassword)
router.delete("/:userId", verify, verifyAdmin, userController.deleteUser)


module.exports = router;