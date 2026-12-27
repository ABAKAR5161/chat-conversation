// Fusionne sans doublon. Les identifiants MongoDB se trient par ordre de création.
export function mergeMessages(current, incoming) {
    const byId = new Map([...current, ...incoming].map((message) => [message._id, message]));
    return [...byId.values()].sort((a, b) => (a._id < b._id ? -1 : 1));
}
