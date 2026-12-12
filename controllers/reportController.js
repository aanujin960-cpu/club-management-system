
const Report = require("../models/reportModel");

function validId(id) {
    return Number.isSafeInteger(id) && id > 0;
}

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
        date.toISOString().slice(0, 10) === value &&
        value >= "1000-01-01"
    );
}

function validateReport(body) {
    const {
        title,
        content,
        report_date
    } = body || {};

    if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 200 ||
        typeof content !== "string" ||
        !content.trim() ||
        Buffer.byteLength(content, "utf8") > 65535 ||
        !validDate(report_date)
    ) {
        return null;
    }

    return {
        title: title.trim(),
        content: content.trim(),
        report_date
    };
}

// Бүх тайлан харах
exports.getAll = async (req, res) => {
    try {
        const reports = await Report.getAll(
            req.params.clubId
        );

        res.json({
            success: true,
            reports
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Нэг тайлан харах
exports.getById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!validId(id)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const report = await Report.getById(
            id,
            req.params.clubId
        );

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            success: true,
            report
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Тайлан үүсгэх
exports.create = async (req, res) => {
    try {
        const data = validateReport(req.body);

        if (!data) {
            return res.status(400).json({
                message: "Invalid report information"
            });
        }

        const id = await Report.create(
            req.params.clubId,
            req.user.id,
            data
        );

        res.status(201).json({
            success: true,
            message: "Report created",
            id
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Тайлан засах
exports.update = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const data = validateReport(req.body);

        if (!validId(id) || !data) {
            return res.status(400).json({
                message: "Invalid report information"
            });
        }

        const updated = await Report.update(
            id,
            req.params.clubId,
            data
        );

        if (!updated) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            success: true,
            message: "Report updated"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Тайлан устгах
exports.remove = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!validId(id)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const removed = await Report.remove(
            id,
            req.params.clubId
        );

        if (!removed) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            success: true,
            message: "Report deleted"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};
