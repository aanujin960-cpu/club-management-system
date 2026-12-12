
const Application = require("../models/applicationModel");

function validId(id) {
    return Number.isSafeInteger(id) && id > 0;
}

// Бүх хүсэлт харах
exports.getAll = async (req, res) => {
    try {
        const applications = await Application.getAll(
            req.params.clubId
        );

        res.json({ success: true, applications });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Өөрийн хүсэлт харах
exports.getMy = async (req, res) => {
    try {
        const applications = await Application.getMy(
            req.params.clubId,
            req.user.id
        );

        res.json({ success: true, applications });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Хүсэлт илгээх
exports.create = async (req, res) => {
    try {
        const { reason } = req.body || {};

        if (
            typeof reason !== "string" ||
            !reason.trim() ||
            reason.length > 2000
        ) {
            return res.status(400).json({
                message: "Invalid application reason"
            });
        }

        const result = await Application.create(
            req.params.clubId,
            req.user.id,
            reason.trim()
        );

        if (result.error) {
            return res.status(
                result.error === "Club not found" ? 404 : 409
            ).json({
                message: result.error
            });
        }

        res.status(201).json({
            success: true,
            message: "Application submitted",
            id: result.id
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Хүсэлт шийдвэрлэх
exports.updateStatus = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { status } = req.body || {};

        if (
            !validId(id) ||
            !["approved", "rejected"].includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid application information"
            });
        }

        const updated = await Application.updateStatus(
            id,
            req.params.clubId,
            status
        );

        if (!updated) {
            return res.status(404).json({
                message: "Pending application not found"
            });
        }

        res.json({
            success: true,
            message: "Application " + status
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Өөрийн хүсэлт цуцлах
exports.remove = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!validId(id)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        const removed = await Application.remove(
            id,
            req.params.clubId,
            req.user.id
        );

        if (!removed) {
            return res.status(404).json({
                message: "Pending application not found"
            });
        }

        res.json({
            success: true,
            message: "Application cancelled"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};
