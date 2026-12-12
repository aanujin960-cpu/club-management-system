
const express = require("express");

const router = express.Router({
    mergeParams: true
});

const controller = require("../controllers/attendanceController");
const authenticate = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/roleMiddleware");

router.use(authenticate);

router.get(
    "/my",
    authorizeRole("member", "leader"),
    controller.getMy
);

router.get(
    "/event/:eventId",
    authorizeRole("leader"),
    controller.getByEvent
);

router.get(
    "/",
    authorizeRole("leader"),
    controller.getAll
);

router.post(
    "/",
    authorizeRole("leader"),
    controller.create
);

router.put(
    "/:id",
    authorizeRole("leader"),
    controller.update
);

router.delete(
    "/:id",
    authorizeRole("leader"),
    controller.remove
);

module.exports = router;
