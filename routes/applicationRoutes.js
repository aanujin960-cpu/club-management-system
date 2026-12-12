
const express = require("express");

const router = express.Router({
    mergeParams: true
});

const controller = require("../controllers/applicationController");
const authenticate = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/roleMiddleware");

router.use(authenticate);

router.use((req, res, next) => {
    const clubId = Number(req.params.clubId);

    if (!Number.isSafeInteger(clubId) || clubId <= 0) {
        return res.status(400).json({
            message: "Invalid club ID"
        });
    }

    next();
});

router.get(
    "/my",
    controller.getMy
);

router.get(
    "/",
    authorizeRole("leader"),
    controller.getAll
);

router.post(
    "/",
    controller.create
);

router.put(
    "/:id",
    authorizeRole("leader"),
    controller.updateStatus
);

router.delete(
    "/:id",
    controller.remove
);

module.exports = router;
