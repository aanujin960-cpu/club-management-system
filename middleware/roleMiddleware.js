
const db = require("../config/database");

const authorizeRole = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            const userId = req.user.id;
            const clubId = Number(req.params.clubId);

            if (!Number.isInteger(clubId) || clubId <= 0) {
                return res.status(400).json({
                    message: "Invalid club ID"
                });
            }

            const [rows] = await db.execute(
                `SELECT id, role FROM members
                 WHERE user_id = ? AND club_id = ?`,
                [userId, clubId]
            );

            if (rows.length === 0) {
                return res.status(403).json({
                    message: "You are not a club member"
                });
            }

            const membership = rows[0];

            if (!allowedRoles.includes(membership.role)) {
                return res.status(403).json({
                    message: "Permission denied"
                });
            }

            req.membership = membership;
            next();

        } catch (error) {
            console.error(error.message);

            res.status(500).json({
                message: "Server error"
            });
        }
    };
};

module.exports = authorizeRole;
