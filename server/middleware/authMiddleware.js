const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
    try {
        const authHeader =
            req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                message:
                    "Access denied. No token provided."
            });
        }

        if (
            !authHeader.startsWith("Bearer ")
        ) {
            return res.status(401).json({
                message:
                    "Access denied. Invalid authorization format."
            });
        }

        const token =
            authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message:
                    "Access denied. No token provided."
            });
        }

        const secret =
            process.env.JWT_SECRET;

        if (!secret) {
            console.error(
                "JWT_SECRET is missing from server/.env"
            );

            return res.status(500).json({
                message:
                    "Server authentication configuration error"
            });
        }

        const decoded =
            jwt.verify(
                token,
                secret
            );

        /*
        ============================================
        Support both payload formats
        ============================================
        */

        req.userId =
            decoded.userId ||
            decoded.id ||
            decoded._id;

        req.user =
            decoded;

        if (!req.userId) {
            return res.status(401).json({
                message:
                    "Invalid token payload"
            });
        }

        next();

    } catch (error) {
        console.error(
            "JWT verification error:",
            error.message
        );

        return res.status(401).json({
            message:
                "Invalid or expired token"
        });
    }
}

module.exports =
    authMiddleware;