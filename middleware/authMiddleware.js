const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config");

const authMiddleware = (req, res, next) => {

    // Accepts "Bearer <token>" or the bare token
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "No token provided"
        });
    }

    try {

        const decoded = jwt.verify(
            token,
            JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        res.status(401).json({
            success: false,
            message: "Invalid token"
        });

    }
};

module.exports = authMiddleware;