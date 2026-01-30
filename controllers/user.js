const User = require('../models/User');
const bcrypt = require('bcryptjs');
const auth = require('../auth');
const { errorHandler } = auth
const mongoose = require('mongoose')



// Register User
module.exports.registerUser = async (req, res) => {
	try {
		const {firstName, lastName, email, password, mobileNo} = req.body;
		const values = [firstName, lastName].filter(Boolean)
			if(!firstName || !lastName || !email || !password || !mobileNo) {
				return res.status(400).json({message: "All fields are required"})
			}

			if(values.some(v => !/^[a-zA-Z\s]+$/.test(v))) {
				return res.status(400).json({message: "First and last name must contain letters only"})
			}

			if(password.length <8) {
				return res.status(400).json({message: "Password must be at least 8 characters"})
			}

			if(!/^\S+@\S+\.\S+$/.test(email)) {
				return res.status(400).json({message: "Invalid email format"})
			}

			if(!/^09\d{9}$/.test(mobileNo)) {
				return res.status(400).json({message: "Invalid mobile number"})
			}

		const existingUser = await User.findOne({email})
			if(existingUser) {
				return res.status(409).json({message: "Email already taken"})
			}

		const hashed = await bcrypt.hash(password, 8)

		const user = new User ({
			firstName,
			lastName,
			email,
			password: hashed,
			mobileNo
		})

		await user.save()
		return res.status(201).json({message: "User created successfully"})

	} catch (err) {
		return errorHandler(err, req, res)
	}

}


// Login User
module.exports.login = async (req, res) => {
	try {
		const {email, password} = req.body;

		if(!email || !password) {
			return res.status(400).json({message: "Email and password are required"})
		}

		const existingUser = await User.findOne({email}).select("+password")
			if(!existingUser) {
				return res.status(401).json({message: "Incorrect email or password"})
			}

		const passwordCorrect = await bcrypt.compare(password, existingUser.password)
			if(!passwordCorrect) {
				return res.status(401).json({message: "Incorrect email or password"})
			}

		const accessToken = auth.createAccessToken(existingUser)

		return res.status(200).json({message: "User logged in successfully", userId: existingUser.id, 
		accessToken })

	} catch (err) {
		return errorHandler(err, req, res)
	}
}



// Get user details
module.exports.getUserDetails = async (req, res) => {
	try {
		const {userId} = req.params
			if (!mongoose.Types.ObjectId.isValid(userId)) {
			return res.status(400).json({ message: "Invalid user ID" })
			}

		const details = await User.findById(userId)
			if(!details) {
				return res.status(404).json({message: "User not found"})
			}

		const userDetails = {
			id: details.id,
			firstName: details.firstName,
			lastName: details.lastName,
			email: details.email,
			mobileNo: details.mobileNo,
			isAdmin: details.isAdmin
		}
		return res.status(200).json({success: true, userDetails})

	} catch (err) {
		return errorHandler(err, req, res)
	}
}



// Update User (admin only)
module.exports.updateUser = async (req, res) => {
	try {
		const { userId } = req.params
		const { firstName, lastName, email, password, mobileNo, isAdmin } = req.body

		if (!mongoose.Types.ObjectId.isValid(userId)) {
			return res.status(400).json({ message: "Invalid user ID" })
		}

		// Validate names if provided
		const nameValues = [firstName, lastName].filter(Boolean)
		if (nameValues.some(v => !/^[a-zA-Z\s]+$/.test(v))) {
			return res.status(400).json({ message: "First and last name must contain letters only" })
		}

		// Validate email if provided
		if (email && !/^\S+@\S+\.\S+$/.test(email)) {
			return res.status(400).json({ message: "Invalid email format" })
		}

		// Validate mobile if provided
		if (mobileNo && !/^09\d{9}$/.test(mobileNo)) {
			return res.status(400).json({ message: "Invalid mobile number" })
		}

		const updateData = {
			firstName,
			lastName,
			email,
			mobileNo,
			isAdmin
		}

		// Hash password only if provided
		if (password) {
			if (password.length < 8) {
				return res.status(400).json({ message: "Password must be at least 8 characters" })
			}
			updateData.password = await bcrypt.hash(password, 10)
		}

		const updated = await User.findByIdAndUpdate(userId, updateData, { new: true })

		if (!updated) {
			return res.status(404).json({ message: "User not found" })
		}

		return res.status(200).json({
			message: "User updated successfully",
			user: {
				id: updated._id,
				firstName: updated.firstName,
				lastName: updated.lastName,
				email: updated.email,
				mobileNo: updated.mobileNo,
				isAdmin: updated.isAdmin
			}
		})

	} catch (err) {
		return errorHandler(err, req, res)
	}
}


// Update Password
module.exports.changePassword = async (req, res) => {
	try {
		const userId = req.user.id
		const { oldPassword, newPassword } = req.body

		if (!oldPassword || !newPassword) {
			return res.status(400).json({ message: "Old and new password are required" })
		}

		if (newPassword.length < 8) {
			return res.status(400).json({ message: "New password must be at least 8 characters" })
		}

		const user = await User.findById(userId).select("+password")

		if (!user) {
			return res.status(404).json({ message: "User not found" })
		}

		const passwordMatch = await bcrypt.compare(oldPassword, user.password)

		if (!passwordMatch) {
			return res.status(401).json({ message: "Old password is incorrect" })
		}

		const hashed = await bcrypt.hash(newPassword, 10)

		user.password = hashed
		await user.save()

		return res.status(200).json({ message: "Password updated successfully" })

	} catch (err) {
		return errorHandler(err, req, res)
	}
}


// Delete User
module.exports.deleteUser = async (req, res) => {
	try {
		const { userId } = req.params

		// Validate ObjectId
		if (!mongoose.Types.ObjectId.isValid(userId)) {
			return res.status(400).json({ message: "Invalid user ID" })
		}

		const deleted = await User.findByIdAndDelete(userId)

		if (!deleted) {
			return res.status(404).json({ message: "User not found" })
		}

		return res.status(200).json({
			message: "User deleted successfully",
			deletedUserId: deleted._id
		})

	} catch (err) {
		return errorHandler(err, req, res)
	}
}