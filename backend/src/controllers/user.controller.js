import User from "../models/auth.model.js";
import { formatAuthUser } from "../utils/formatAuthUser.js";

export async function getUsers(req, res) {
    const users = await User.find({ _id: { $ne: req.user._id } })
        .select("userName fullName gender")
        .sort({ userName: 1 })
        .lean();
    return res.status(200).json(users);
}

export const checkAuth = (req, res) => {
    return res.status(200).json({ authUser: req.user ? formatAuthUser(req.user) : null });
};
