import bcrypt from "bcryptjs";
import User from "../models/auth.model.js";
import { disconnectSession } from "../socket/socket.js";
import generateToken, { cookieOptions } from "../utils/generateToken.js";
import { formatAuthUser } from "../utils/formatAuthUser.js";
import { cleanEmail, validateSignup } from "../utils/validation.js";

const SALT_ROUNDS = 10;
const EMAIL_TAKEN = "Un compte existe déjà avec cet email. Connectez-vous.";

// Comparé quand l'email est inconnu, pour que le temps de réponse ne révèle pas les comptes existants.
const DUMMY_HASH = bcrypt.hashSync("compte-inexistant", SALT_ROUNDS);

export const signup = async (req, res) => {
    const { data, error } = validateSignup(req.body);
    if (error) {
        return res.status(400).json({ message: error });
    }

    if (await User.exists({ email: data.email })) {
        return res.status(409).json({ message: EMAIL_TAKEN });
    }

    const password = await bcrypt.hash(data.password, SALT_ROUNDS);

    let newUser;
    try {
        newUser = await User.create({ ...data, password });
    } catch (createError) {
        // Deux inscriptions simultanées avec le même email : l'index unique tranche.
        if (createError.code === 11000) {
            return res.status(409).json({ message: EMAIL_TAKEN });
        }
        throw createError;
    }

    generateToken(newUser._id, res);
    return res.status(201).json({
        message: "Compte créé.",
        authUser: formatAuthUser(newUser),
    });
};

export const login = async (req, res) => {
    const email = cleanEmail(req.body?.email);
    const password = req.body?.password;
    if (!email || typeof password !== "string" || !password) {
        return res.status(400).json({ message: "Email et mot de passe sont obligatoires." });
    }

    const existingUser = await User.findOne({ email });
    const isValidPassword = await bcrypt.compare(password, existingUser?.password ?? DUMMY_HASH);
    if (!existingUser || !isValidPassword) {
        return res.status(401).json({ message: "Email ou mot de passe incorrect." });
    }

    generateToken(existingUser._id, res);
    return res.status(200).json({
        message: "Connexion réussie.",
        authUser: formatAuthUser(existingUser),
    });
};

export const logout = (req, res) => {
    if (req.user) disconnectSession(req.token);
    res.clearCookie("jwt", cookieOptions());
    return res.status(200).json({ message: "Déconnexion réussie." });
};
