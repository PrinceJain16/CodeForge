const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // Look for the token in the headers
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'No token provided, authorization denied' });
    }

    const token = authHeader.split(' ')[1];

    try {
        // Verify the token using your secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Attach the decoded user data (like userId) to the request
        req.user = decoded;
        next(); // Move on to the actual route handler
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Token is invalid or expired' });
    }
};

module.exports = verifyToken;