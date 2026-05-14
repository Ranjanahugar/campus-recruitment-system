// server/middleware/auth.js
const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  // Get token from headers
  const token = req.header('Authorization');

  // If no token, deny access
  if (!token) return res.status(401).json({ message: "Access Denied. No token provided." });

  try {
    // Usually sent as "Bearer [token]", so we split it
    const actualToken = token.split(" ")[1]; 
    
    // Verify the token
    const verified = jwt.verify(actualToken, process.env.JWT_SECRET|| "campus_recruitment_fallback_secret_123");
    
    // Attach the decoded user data (including USN) to the request
    req.user = verified; 
    next(); // Move to the next function (the job application logic)
  } catch (error) {
    res.status(400).json({ message: "Invalid Token" });
  }
}

module.exports = verifyToken;