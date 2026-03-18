const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
    subscriber: {
        type: mongoose.Schema.Types.ObjectId,  // one who is subscriber
        ref: "User"
    },
    channel: {
        type: mongoose.Schema.Types.ObjectId,  // one who is subscribed to
        ref: "User"
    }
}, { timestamps: true });

const Subscription = mongoose.model("Subscription", subscriptionSchema);

module.exports = { Subscription };

