const COLORS = [
    "bg-sky-700",
    "bg-emerald-700",
    "bg-violet-700",
    "bg-rose-700",
    "bg-amber-700",
    "bg-teal-700",
];

const getInitials = (user) => {
    const words = (user.fullName || user.userName || "?").trim().split(/\s+/);
    const letters = words.length > 1 ? [words[0], words.at(-1)] : [words[0]];
    return letters.map((word) => [...word][0]).join("").toUpperCase();
};

// La couleur dépend de l'identifiant : elle reste la même partout pour une personne.
const getColor = (user) => {
    const sum = [...(user._id ?? "")].reduce((total, char) => total + char.charCodeAt(0), 0);
    return COLORS[sum % COLORS.length];
};

const Avatar = ({ user, isOnLine = false, size = "h-12 w-12" }) => (
    <div className={`avatar placeholder shrink-0 ${isOnLine ? "online" : ""}`} aria-hidden="true">
        <div className={`${size} ${getColor(user)} rounded-full font-semibold text-white`}>
            <span>{getInitials(user)}</span>
        </div>
    </div>
);

export default Avatar;
