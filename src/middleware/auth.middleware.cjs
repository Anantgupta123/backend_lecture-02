const jwt = require("jsonwebtoken");
const { User } = require("../models/user.model.cjs");

const verifyJWT = async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.headers.authorization?.replace("Bearer ", "");
    
        if (!token) {
            return res.status(401).json({
                message: "Unauthorized request"
            });
        }
    
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
        const user = await User.findById(decoded?._id).select("-password -refreshToken");
    
        if (!user) {
            return res.status(401).json({
                message: "Invalid access token"
            });
        }
    
        req.user = user;
        next();
    } catch (error) {
        console.log(error);
        return res.status(401).json({
            message: "Invalid access token"
        });
    }
};

module.exports = { verifyJWT };

