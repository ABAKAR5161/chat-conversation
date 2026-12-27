import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
}, { timestamps: true });

// Sert à lire une conversation du plus récent au plus ancien.
messageSchema.index({ senderId: 1, receiverId: 1, _id: -1 });

const Message = mongoose.model("Message", messageSchema);
export default Message;