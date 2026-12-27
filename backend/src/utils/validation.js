export const LIMITS = {
    userName: 30,
    fullName: 60,
    email: 254,
    passwordMin: 8,
    passwordMaxBytes: 72, // bcrypt ignore tout ce qui dépasse 72 octets
    message: 2000,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const cleanText = (value) => (typeof value === "string" ? value.trim() : "");

export const cleanEmail = (value) => cleanText(value).toLowerCase();

// Retourne { data } si tout est valide, sinon { error }.
export function validateSignup(body) {
    const { password, confirmPassword, gender } = body ?? {};
    const userName = cleanText(body?.userName);
    const fullName = cleanText(body?.fullName);
    const email = cleanEmail(body?.email);

    if (!userName || !fullName || !email || !password || !confirmPassword || !gender) {
        return { error: "Tous les champs sont obligatoires." };
    }
    if (typeof password !== "string") {
        return { error: "Le mot de passe est invalide." };
    }
    if (userName.length > LIMITS.userName) {
        return { error: `Le nom d'utilisateur ne doit pas dépasser ${LIMITS.userName} caractères.` };
    }
    if (fullName.length > LIMITS.fullName) {
        return { error: `Le nom complet ne doit pas dépasser ${LIMITS.fullName} caractères.` };
    }
    if (email.length > LIMITS.email || !EMAIL_PATTERN.test(email)) {
        return { error: "Saisissez une adresse email valide." };
    }
    if (!["male", "female"].includes(gender)) {
        return { error: "Le genre choisi est invalide." };
    }
    if (password.length < LIMITS.passwordMin) {
        return { error: `Le mot de passe doit contenir au moins ${LIMITS.passwordMin} caractères.` };
    }
    if (Buffer.byteLength(password) > LIMITS.passwordMaxBytes) {
        return { error: "Le mot de passe est trop long (72 octets maximum)." };
    }
    if (password !== confirmPassword) {
        return { error: "Les deux mots de passe ne correspondent pas." };
    }

    return { data: { userName, fullName, email, password, gender } };
}
