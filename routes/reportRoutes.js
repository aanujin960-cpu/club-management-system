
const express = require("express");

const router = express.Router({
    mergeParams: true
});

const controller = require("../controllers/reportController");
const authenticate = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/roleMiddleware");

router.use(authenticate);

router.get(
    "/",
    authorizeRole("member", "leader"),
    controller.getAll
);

router.get(
    "/:id",
    authorizeRole("member", "leader"),
    controller.getById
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
