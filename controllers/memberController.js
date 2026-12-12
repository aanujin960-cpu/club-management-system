
const Member = require("../models/memberModel");

// Гишүүдийн мэдээлэл авах
exports.getMembers = async (req, res) => {
    try {
        const members = await Member.getByClub(
            req.params.clubId,
            req.membership.role
        );

        res.json({
            success: true,
            members
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// Гишүүн нэмэх
exports.addMember = async (req, res) => {
    try {
        const { userId } = req.body || {};

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const memberId = await Member.add(
            userId,
            req.params.clubId
        );

        res.status(201).json({
            success: true,
            message: "Member added successfully",
            memberId
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "User is already a member"
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(404).json({
                message: "User or club not found"
            });
        }

        console.error(error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// Гишүүн хасах
exports.removeMember = async (req, res) => {
    try {
        const memberId = Number(req.params.memberId);

        if (!Number.isInteger(memberId) || memberId <= 0) {
            return res.status(400).json({
                message: "Invalid member ID"
            });
        }

        const removed = await Member.remove(
            memberId,
            req.params.clubId
        );

        if (!removed) {
            return res.status(404).json({
                message: "Member not found or cannot be removed"
            });
        }

        res.json({
            success: true,
            message: "Member removed successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};
