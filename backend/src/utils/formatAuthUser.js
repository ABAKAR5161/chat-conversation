// Seuls ces champs du compte connecté sont envoyés au navigateur.
export const formatAuthUser = (user) => ({
    _id: user._id,
    userName: user.userName,
    fullName: user.fullName,
    email: user.email,
    gender: user.gender,
});
