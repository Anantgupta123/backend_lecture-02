const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}));

app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));
app.use(cookieParser());

app.get("/", (req, res) => {
    res.send("Hello world");
});

const userRoute = require("./routers/user.route.js");
app.use("/api/auth", userRoute);

module.exports = app;

