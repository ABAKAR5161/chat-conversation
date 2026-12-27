// Ignore la casse et les accents : « helene » trouve « Hélène ».
const normalize = (text) => (text ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function searchUsers(users, query) {
    const term = normalize(query.trim());
    if (!term) return users;
    return users.filter((user) => normalize(`${user.userName} ${user.fullName}`).includes(term));
}
