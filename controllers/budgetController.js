
const Budget = require("../models/budgetModel");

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

function validateTransaction(body) {
    const {
        title,
        type,
        amount,
        description = null,
        transaction_date
    } = body || {};

    if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 200 ||
        !["income", "expense"].includes(type) ||
        !["number", "string"].includes(typeof amount) ||
        !/^\d{1,10}(\.\d{1,2})?$/.test(String(amount)) ||
        Number(amount) <= 0 ||
        !validDate(transaction_date) ||
        (
            description !== null &&
            (
                typeof description !== "string" ||
                Buffer.byteLength(description, "utf8") > 65535
            )
        )
    ) {
        return null;
    }

    return {
        title: title.trim(),
        type,
        amount: String(amount),
        description,
        transaction_date
    };
}

// Бүх гүйлгээ харах
exports.getAll = async (req, res) => {
    try {
        const transactions = await Budget.getAll(
            req.params.clubId
        );

        res.json({
            success: true,
            transactions
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Төсвийн хураангуй
exports.getSummary = async (req, res) => {
    try {
        const summary = await Budget.getSummary(
            req.params.clubId
        );

        res.json({
            success: true,
            summary
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Орлого, зарлага нэмэх
exports.create = async (req, res) => {
    try {
        const data = validateTransaction(req.body);

        if (!data) {
            return res.status(400).json({
                message: "Invalid transaction information"
            });
        }

        const id = await Budget.create(
            req.params.clubId,
            data
        );

        res.status(201).json({
            success: true,
            message: "Transaction created",
            id
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Гүйлгээ засах
exports.update = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const data = validateTransaction(req.body);

        if (
            !Number.isSafeInteger(id) ||
            id <= 0 ||
            !data
        ) {
            return res.status(400).json({
                message: "Invalid transaction information"
            });
        }

        const updated = await Budget.update(
            id,
            req.params.clubId,
            data
        );

        if (!updated) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.json({
            success: true,
            message: "Transaction updated"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Гүйлгээ устгах
exports.remove = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid transaction ID"
            });
        }

        const removed = await Budget.remove(
            id,
            req.params.clubId
        );

        if (!removed) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.json({
            success: true,
            message: "Transaction deleted"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};
