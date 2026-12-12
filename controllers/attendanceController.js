
const Attendance = require("../models/attendanceModel");

const validStatuses = [
    "present",
    "absent",
    "late",
    "excused"
];

function validId(id) {
    return Number.isSafeInteger(id) && id > 0;
}

// Бүх ирц харах
exports.getAll = async (req, res) => {
    try {
        const attendance = await Attendance.getAll(
            req.params.clubId
        );

        res.json({ success: true, attendance });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Өөрийн ирц харах
exports.getMy = async (req, res) => {
    try {
        const attendance = await Attendance.getMy(
            req.params.clubId,
            req.user.id
        );

        res.json({ success: true, attendance });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Арга хэмжээний ирц харах
exports.getByEvent = async (req, res) => {
    try {
        const eventId = Number(req.params.eventId);

        if (!validId(eventId)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const attendance = await Attendance.getByEvent(
            req.params.clubId,
            eventId
        );

        res.json({ success: true, attendance });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Ирц бүртгэх
exports.create = async (req, res) => {
    try {
        const {
            eventId,
            memberId,
            status
        } = req.body || {};

        if (
            !validId(eventId) ||
            !validId(memberId) ||
            !validStatuses.includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid attendance information"
            });
        }

        const id = await Attendance.create(
            req.params.clubId,
            eventId,
            memberId,
            status
        );

        if (!id) {
            return res.status(404).json({
                message: "Event or member not found in this club"
            });
        }

        res.status(201).json({
            success: true,
            message: "Attendance recorded",
            id
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Attendance already recorded"
            });
        }

        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Ирц засах
exports.update = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { status } = req.body || {};

        if (
            !validId(id) ||
            !validStatuses.includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid attendance information"
            });
        }

        const updated = await Attendance.update(
            id,
            req.params.clubId,
            status
        );

        if (!updated) {
            return res.status(404).json({
                message: "Attendance not found"
            });
        }

        res.json({
            success: true,
            message: "Attendance updated"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Ирц устгах
exports.remove = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!validId(id)) {
            return res.status(400).json({
                message: "Invalid attendance ID"
            });
        }

        const removed = await Attendance.remove(
            id,
            req.params.clubId
        );

        if (!removed) {
            return res.status(404).json({
                message: "Attendance not found"
            });
        }

        res.json({
            success: true,
            message: "Attendance deleted"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
};
