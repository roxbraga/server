const jwt = require('jsonwebtoken')
require('dotenv').config()

module.exports.createAccessToken = (user) => {
	const payload =  {
		id: user._id,
		email: user.email,
		isAdmin: user.isAdmin
	}

	return jwt.sign(payload, process.env.JWT_SECRET_KEY, {expiresIn: "1h"})
}

module.exports.verify = (req, res, next) => {
	const authHeader = req.headers.authorization;

	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		return res.status(401).json({ auth: "Failed", message: "No token provided" });
	}

	const token = authHeader.split(" ")[1];


	try {
		 const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)
		 req.user = decoded
		 next()

	} catch (err) {
		return res.status(403).json({message: "Invalid or expired token"})
	}
}

module.exports.verifyAdmin = (req, res, next) => {
	if(!req.user || !req.user.isAdmin) {
		return res.status(403).json({message: "Admin access only"})
	}

	next()
}

module.exports.errorHandler = (err, req, res, next) => {
	const statusCode = err.status || 500
	const errorMessage = err.message || "Internal server error"

	 return res.status(statusCode).json({
		message: errorMessage, 
		errorCode: err.code || "SERVER_ERROR", 
		details: err.details || null
	})
}