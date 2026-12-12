
const Club = require("../models/clubModel");

exports.getAll = async (req, res) => {
    try {
        const clubs = await Club.getAll();

        res.json({ success: true, clubs });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

exports.getMyClubs = async (req, res) => {
    try {
        const clubs = await Club.getMyClubs(req.user.id);

        res.json({ success: true, clubs });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

exports.getById = async (req, res) => {
    try {
        const club = await Club.getById(req.params.clubId);

        if (!club) {
            return res.status(404).json({
                message: "Club not found"
            });
        }

        res.json({ success: true, club });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};

exports.update = async (req, res) => {
    try {
        const { name, description } = req.body || {};

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 150 ||
            (description != null &&
             typeof description !== "string")
        ) {
            return res.status(400).json({
                message: "Invalid club information"
            });
        }

        await Club.update(
            req.params.clubId,
            name.trim(),
            description ?? null
        );

        res.json({
            success: true,
            message: "Club updated successfully"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};
