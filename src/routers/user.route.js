const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller.js");
const { verifyJWT } = require("../middleware/auth.middleware.js");

router.post("/register", userController.userRegistation);
router.post("/login", userController.loginUser);
router.post("/logout", verifyJWT, userController.logOutUser);
router.post("/refresh-token", userController.refreshAccessToken);
router.post("/change-password", verifyJWT, userController.changeCurrentUserPassword);
router.get("/current-user", verifyJWT, userController.getCurrentUser);
router.get("/watch-history", verifyJWT, userController.getWatchHistory);
router.get("/channel/:username", verifyJWT, userController.userChannelProfile);

module.exports = router;

