
const Event = require("../models/eventModel");

function validDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(value + "T00:00:00Z");

    return (
        !isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

function validTime(value) {
    return (
        value === null ||
        (
            typeof value === "string" &&
            /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
        )
    );
}

function validateEvent(body) {
    const {
        title,
        description = null,
        event_date,
        start_time = null,
        end_time = null,
        location = null
    } = body || {};

    if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 200 ||
        !validDate(event_date) ||
        !validTime(start_time) ||
        !validTime(end_time) ||
        (description !== null &&
         (typeof description !== "string" ||
          Buffer.byteLength(description, "utf8") > 65535)) ||
        (location !== null &&
         (typeof location !== "string" ||
          location.length > 200))
    ) {
        return null;
    }

    if (
        start_time && end_time &&
        end_time <= start_time
    ) {
        return null;
    }

    return {
        title: title.trim(),
        description,
        event_date,
        start_time,
        end_time,
        location
    };
}

// Хуваарь харах
exports.getAll = async (req, res) => {
    try {
        const events = await Event.getAll(
            req.params.clubId
        );

        res.json({
            success: true,
            events
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Хуваарь нэмэх
exports.create = async (req, res) => {
    try {
        const data = validateEvent(req.body);

        if (!data) {
            return res.status(400).json({
                message: "Invalid event information"
            });
        }

        const id = await Event.create(
            req.params.clubId,
            data
        );

        res.status(201).json({
            success: true,
            message: "Event created",
            id
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Хуваарь засах
exports.update = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const data = validateEvent(req.body);

        if (!Number.isInteger(id) || id <= 0 || !data) {
            return res.status(400).json({
                message: "Invalid event information"
            });
        }

        const updated = await Event.update(
            id,
            req.params.clubId,
            data
        );

        if (!updated) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.json({
            success: true,
            message: "Event updated"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Хуваарь устгах
exports.remove = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const removed = await Event.remove(
            id,
            req.params.clubId
        );

        if (!removed) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.json({
            success: true,
            message: "Event deleted"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};
