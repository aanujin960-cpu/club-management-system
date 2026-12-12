
const express = require("express");
const router = express.Router();

const clubController = require("../controllers/clubController");
const memberController = require("../controllers/memberController");

const authenticate = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/roleMiddleware");

router.use(authenticate);

router.get("/", clubController.getAll);

router.get("/my", clubController.getMyClubs);

router.get(
    "/:clubId",
    authorizeRole("member", "leader"),
    clubController.getById
);

router.put(
    "/:clubId",
    authorizeRole("leader"),
    clubController.update
);

router.get(
    "/:clubId/members",
    authorizeRole("member", "leader"),
    memberController.getMembers
);

router.post(
    "/:clubId/members",
    authorizeRole("leader"),
    memberController.addMember
);

router.delete(
    "/:clubId/members/:memberId",
    authorizeRole("leader"),
    memberController.removeMember
);

module.exports = router;
