const { Router } = require("express");

import { userRegistation, 
    loginUser,
    logOutUser,
    refreshAccessToken,
    changeCurrentUserPassword,
    getCurrentUser,
    getWatchHistory,
    userChannelProfile 
    } from "../controllers/user.controller.js";

import { verifyJWT } from "../middleware/auth.middleware.cjs";

const router = Router();

router.post("/register", userRegistation);
router.post("/login", loginUser);
router.post("/logout", verifyJWT, logOutUser);
router.post("/refresh-token", refreshAccessToken);
router.post("/change-password", verifyJWT, changeCurrentUserPassword);
router.get("/current-user", verifyJWT, getCurrentUser);
router.get("/watch-history", verifyJWT, getWatchHistory);
router.get("/channel/:username", verifyJWT, userChannelProfile);

module.exports = router;

