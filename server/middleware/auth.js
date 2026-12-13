const jwt = require("jsonwebtoken");


function authenticateToken(
    req,
    res,
    next
) {

    try {

        const authHeader =
            req.headers.authorization;


        if (
            !authHeader ||
            !authHeader.startsWith(
                "Bearer "
            )
        ) {

            return res.status(401).json({
                message:
                    "Authentication token is required"
            });
        }


        const token =
            authHeader.substring(
                7
            );


        if (!token) {

            return res.status(401).json({
                message:
                    "Authentication token is required"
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


        if (!decoded.userId) {

            return res.status(401).json({
                message:
                    "Invalid authentication token"
            });
        }


        req.user = decoded;


        next();

    } catch (error) {

        console.error(
            "Authentication error:",
            error.message
        );


        if (
            error.name ===
            "TokenExpiredError"
        ) {

            return res.status(401).json({
                message:
                    "Authentication token has expired"
            });
        }


        return res.status(401).json({
            message:
                "Invalid authentication token"
        });
    }
}


module.exports =
    authenticateToken;