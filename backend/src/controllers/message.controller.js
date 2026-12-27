import mongoose from "mongoose";
import User from "../models/auth.model.js";
import Message from "../models/message.model.js";
import { emitToUsers } from "../socket/socket.js";
import { LIMITS } from "../utils/validation.js";

const PAGE_SIZE = 50;

export async function sendMessage(req, res) {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const { userId: receiverId } = req.params;
    const senderId = req.user._id;

    if (!mongoose.isObjectIdOrHexString(receiverId)) {
        return res.status(400).json({ message: "Destinataire invalide." });
    }
    if (senderId.equals(receiverId)) {
        return res.status(400).json({ message: "Vous ne pouvez pas vous écrire à vous-même." });
    }
    if (!message) {
        return res.status(400).json({ message: "Le message est obligatoire." });
    }
    if (message.length > LIMITS.message) {
        return res.status(400).json({ message: `Le message ne doit pas dépasser ${LIMITS.message} caractères.` });
    }
    if (!(await User.exists({ _id: receiverId }))) {
        return res.status(404).json({ message: "Destinataire introuvable." });
    }

    const newMessage = await Message.create({ senderId, receiverId, message });

    // L'expéditeur est inclus pour synchroniser ses autres onglets.
    emitToUsers([receiverId, senderId], "newMessage", newMessage);

    return res.status(201).json(newMessage);
}

export async function getMessages(req, res) {
    const { userId: otherId } = req.params;
    const { before } = req.query;
    const userId = req.user._id;

    if (!mongoose.isObjectIdOrHexString(otherId)) {
        return res.status(400).json({ message: "Destinataire invalide." });
    }
    if (before !== undefined && !mongoose.isObjectIdOrHexString(before)) {
        return res.status(400).json({ message: "Paramètre de pagination invalide." });
    }

    const cursor = before ? { _id: { $lt: before } } : {};
    // Un message de plus que la page indique s'il en reste d'autres.
    const newestFirst = await Message.find({
        $or: [
            { senderId: userId, receiverId: otherId, ...cursor },
            { senderId: otherId, receiverId: userId, ...cursor },
        ],
    })
        .sort({ _id: -1 })
        .limit(PAGE_SIZE + 1)
        .lean();

    return res.status(200).json({
        messages: newestFirst.slice(0, PAGE_SIZE).reverse(),
        hasMore: newestFirst.length > PAGE_SIZE,
    });
}
