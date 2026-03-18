const User = require("../models/user.model.js");
const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler.js");
const mongoose = require("mongoose");

const generateAccessAndRefreshTokens = asyncHandler(async (userId) => {
    const user = await User.findById(userId);
    const accessToken = user.generatejwtToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
});

const userRegistation = asyncHandler(async (req, res) => {
    const { username, email, password, fullname, avatar, coverImage } = req.body;

    if (!username || !email || !password || !fullname || !avatar) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const existedUser = await User.findOne({
        $or: [{ username }, { email }]
    });

    if (existedUser) {
        return res.status(409).json({
            message: "User already exists"
        });
    }

    const user = await User.create({
        username: username.toLowerCase(),
        email,
        password,
        fullname,
        avatar,
        coverImage
    });

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    const createdUser = await User.findById(user._id).select("-password -refreshToken");

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production"
    };

    return res.status(201)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json({
            user: createdUser,
            accessToken,
            refreshToken
        });
});

const loginUser = asyncHandler(async (req, res) => {
    const { email, username, password } = req.body;

    if (!username && !email) {
        return res.status(400).json({
            message: "Username or email is required"
        });
    }

    const user = await User.findOne({
        $or: [{ username }, { email }]
    });

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        return res.status(401).json({
            message: "Invalid password"
        });
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production"
    };

    return res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json({
            user: loggedInUser,
            accessToken,
            refreshToken
        });
});

const logOutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: { refreshToken: undefined }
        },
        { new: true }
    );

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production"
    };

    return res.status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json({
            message: "User logged out successfully"
        });
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingToken = req.cookies.refreshToken || req.body.refreshToken;

    if (!incomingToken) {
        return res.status(401).json({
            message: "Unauthorized request"
        });
    }

    try {
        const decodedToken = jwt.verify(incomingToken, process.env.JWT_REFRESH);

        const user = await User.findById(decodedToken._id);

        if (!user) {
            return res.status(401).json({
                message: "Invalid refresh token"
            });
        }

        if (incomingToken !== user?.refreshToken) {
            return res.status(401).json({
                message: "Refresh token expired or invalid"
            });
        }

        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production"
        };

        const { accessToken, newRefreshToken } = await generateAccessAndRefreshTokens(user._id);

        user.refreshToken = newRefreshToken;
        await user.save({ validateBeforeSave: false });

        return res.status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", newRefreshToken, options)
            .json({
                accessToken,
                refreshToken: newRefreshToken
            });
    } catch (error) {
        return res.status(401).json({
            message: "Invalid refresh token"
        });
    }
});

const changeCurrentUserPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user?._id);
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

    if (!isPasswordCorrect) {
        return res.status(400).json({
            message: "Invalid old password"
        });
    }

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json({
        message: "Password changed successfully"
    });
});

const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(req.user);
});

const getWatchHistory = asyncHandler(async (req, res) => {
    const videos = await User.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory",
                pipeline: [{
                    $lookup: {
                        from: "users",
                        localField: "owner",
                        foreignField: "_id",
                        as: "owner",
                        pipeline: [{
                            $project: {
                                fullname: 1,
                                username: 1,
                                avatar: 1
                            }
                        }]
                    }
                },
                {
                    $addFields: {
                        owner: {
                            $arrayElemAt: ["$owner", 0]
                        }
                    }
                }]
            }
        }
    ]);

    return res.status(200).json(videos[0].watchHistory);
});

// Placeholder for channel profile (broken aggregate fixed minimally)
const userChannelProfile = asyncHandler(async (req, res) => {
    const { username } = req.params;

    if (!username) {
        return res.status(400).json({
            message: "Username is missing"
        });
    }

    const user = await User.findOne({ username: username.toLowerCase() }).select("-password -refreshToken");

    if (!user) {
        return res.status(404).json({
            message: "Channel not found"
        });
    }

    return res.status(200).json({
        user: {
            _id: user._id,
            fullname: user.fullname,
            username: user.username,
            avatar: user.avatar,
            coverImage: user.coverImage,
            email: user.email
        }
    });
});

module.exports = {
    userRegistation,
    loginUser,
    logOutUser,
    refreshAccessToken,
    changeCurrentUserPassword,
    getCurrentUser,
    userChannelProfile,
    getWatchHistory
};

