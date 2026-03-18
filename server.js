require("dotenv").config();
const app = require("./src/app")
const connectDB = require("./src/db/db");


connectDB().then(() => {
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`Server is ready to serve on port ${port}`);
    });
}).catch((err) => {
    console.log("DB connection failed, server not started", err);
    process.exit(1);
});
