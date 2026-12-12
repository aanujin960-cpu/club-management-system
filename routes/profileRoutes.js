
const express = require("express");
const router = express.Router();

const controller = require("../controllers/profileController");
const authenticate = require("../middleware/authMiddleware");

router.use(authenticate);

router.get("/", controller.getProfile);

router.put("/", controller.updateProfile);

router.put("/password", controller.changePassword);

router.get("/clubs", controller.getMyClubs);

module.exports = router;
