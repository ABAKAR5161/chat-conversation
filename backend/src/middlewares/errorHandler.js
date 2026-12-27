export function notFound(req, res) {
    res.status(404).json({ message: "Route introuvable." });
}

// Express 5 transmet ici les erreurs des contrôleurs async.
// Les 4 paramètres sont nécessaires pour qu'Express reconnaisse un gestionnaire d'erreurs.
export function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);

    const status = error.status ?? 500;
    if (status >= 400 && status < 500) {
        const message = status === 413 ? "Requête trop volumineuse." : "Requête invalide.";
        return res.status(status).json({ message });
    }

    console.error(`Erreur sur ${req.method} ${req.path}`, error);
    return res.status(500).json({ message: "Erreur interne du serveur." });
}
