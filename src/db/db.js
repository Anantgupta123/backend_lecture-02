const mongoose = require("mongoose")


async function connectDB(){
    try{
        const db = await mongoose.connect(process.env.MONGO_URI)

        console.log("Your data base is connect to DB")

    } catch(err){

        console.log("Your data base is not connect")
        console.log(err)
        process.exit(1)

    }
}


module.exports = connectDB