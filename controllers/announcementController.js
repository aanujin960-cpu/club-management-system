
const Announcement = require("../models/announcementModel");

function isValid(data) {
    return (
        typeof data.title === "string" &&
        data.title.trim().length > 0 &&
        data.title.trim().length <= 200 &&
        typeof data.content === "string" &&
        data.content.trim().length > 0 &&
        Buffer.byteLength(data.content, "utf8") <= 65535 &&
        ["normal", "important"].includes(data.priority)
    );
}

// Зарлалын жагсаалт
exports.getAll = async (req, res) => {
    try {
        const announcements = await Announcement.getAll(
            req.params.clubId
        );

        res.json({
            success: true,
            announcements
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Зарлал нэмэх
exports.create = async (req, res) => {
    try {
        const {
            title,
            content,
            priority = "normal"
        } = req.body || {};

        if (!isValid({ title, content, priority })) {
            return res.status(400).json({
                message: "Invalid announcement information"
            });
        }

        const id = await Announcement.create(
            req.params.clubId,
            req.user.id,
            title.trim(),
            content.trim(),
            priority
        );

        res.status(201).json({
            success: true,
            message: "Announcement created",
            id
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Зарлал засах
exports.update = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            title,
            content,
            priority = "normal"
        } = req.body || {};

        if (
            !Number.isInteger(id) ||
            id <= 0 ||
            !isValid({ title, content, priority })
        ) {
            return res.status(400).json({
                message: "Invalid announcement information"
            });
        }

        const updated = await Announcement.update(
            id,
            req.params.clubId,
            title.trim(),
            content.trim(),
            priority
        );

        if (!updated) {
            return res.status(404).json({
                message: "Announcement not found"
            });
        }

        res.json({
            success: true,
            message: "Announcement updated"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Зарлал устгах
exports.remove = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid announcement ID"
            });
        }

        const removed = await Announcement.remove(
            id,
            req.params.clubId
        );

        if (!removed) {
            return res.status(404).json({
                message: "Announcement not found"
            });
        }

        res.json({
            success: true,
            message: "Announcement deleted"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};
