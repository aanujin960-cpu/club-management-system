
const express = require("express");

const router = express.Router({
    mergeParams: true
});

const controller = require("../controllers/announcementController");
const authenticate = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/roleMiddleware");

router.use(authenticate);

router.get(
    "/",
    authorizeRole("member", "leader"),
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
