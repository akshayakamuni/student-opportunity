function adminMiddleware(
    req,
    res,
    next
) {
    try {
        /*
        authMiddleware must run before
        adminMiddleware.
        */

        if (!req.user) {
            return res.status(401).json({
                message:
                    "Authentication required"
            });
        }

        if (
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message:
                    "Admin access required"
            });
        }

        next();

    } catch (error) {
        console.error(
            "Admin middleware error:",
            error.message
        );

        return res.status(403).json({
            message:
                "Admin access required"
        });
    }
}

module.exports =
    adminMiddleware;