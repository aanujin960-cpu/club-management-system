
const bcrypt = require("bcryptjs");
const Profile = require("../models/profileModel");

// Хувийн мэдээлэл харах
exports.getProfile = async (req, res) => {
    try {
        const user = await Profile.getById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            success: true,
            user
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// Хувийн мэдээлэл засах
exports.updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body || {};

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100 ||
            typeof email !== "string" ||
            email.trim().length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                message: "Invalid profile information"
            });
        }

        const updated = await Profile.update(
            req.user.id,
            name.trim(),
            email.trim().toLowerCase()
        );

        if (!updated) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const user = await Profile.getById(req.user.id);

        res.json({
            success: true,
            message: "Profile updated",
            user
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email already in use"
            });
        }

        console.error(error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// Нууц үг солих
exports.changePassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword
        } = req.body || {};

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            !currentPassword ||
            Buffer.byteLength(currentPassword, "utf8") > 72 ||
            newPassword.length < 8 ||
            Buffer.byteLength(newPassword, "utf8") > 72 ||
            currentPassword === newPassword
        ) {
            return res.status(400).json({
                message: "Invalid password information"
            });
        }

        const user = await Profile.getPassword(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Current password is incorrect"
            });
        }

        const passwordHash = await bcrypt.hash(
            newPassword,
            12
        );

        const updated = await Profile.updatePassword(
            req.user.id,
            passwordHash,
            user.password_hash
        );

        if (!updated) {
            return res.status(409).json({
                message: "Password changed. Please try again."
            });
        }

        res.json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// Өөрийн клубуудыг харах
exports.getMyClubs = async (req, res) => {
    try {
        const clubs = await Profile.getClubs(req.user.id);

        res.json({
            success: true,
            clubs
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};
