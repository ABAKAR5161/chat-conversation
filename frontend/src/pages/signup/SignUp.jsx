import { useState } from "react";
import GenderCheckBox from "./GenderCheckBox";
import { Link } from "react-router";
import FormField from "../../components/FormField";
import useStoreAuth from "../../store/useAuth";
import { getErrorMessage } from "../../utils/errorMessage";

const FIELDS = [
    { name: "fullName", label: "Nom complet", type: "text", placeholder: "Awa Diop", autoComplete: "name", maxLength: 60 },
    { name: "userName", label: "Nom d'utilisateur", type: "text", placeholder: "awadiop", autoComplete: "username", maxLength: 30 },
    { name: "email", label: "Email", type: "email", placeholder: "vous@exemple.com", autoComplete: "email", maxLength: 254 },
    { name: "password", label: "Mot de passe", type: "password", placeholder: "8 caractères minimum", autoComplete: "new-password" },
    { name: "confirmPassword", label: "Confirmer le mot de passe", type: "password", placeholder: "Retapez le mot de passe", autoComplete: "new-password" },
];

const SignUp = () => {
    const [data, setData] = useState({
        fullName: "",
        userName: "",
        email: "",
        password: "",
        confirmPassword: "",
        gender: "",
    });
    const [errors, setErrors] = useState({});
    const { signup, isLoadingSignup } = useStoreAuth();



    const handleChange = (event) => {
        const { name, value } = event.target;
        setData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: "",
            submit: "",
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const nextErrors = {};
        if (!data.fullName.trim()) {
            nextErrors.fullName = "Le nom complet est obligatoire.";
        }
        if (!data.userName.trim()) {
            nextErrors.userName = "Le nom d'utilisateur est obligatoire.";
        }
        if (!data.email.trim()) {
            nextErrors.email = "L'email est obligatoire.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
            nextErrors.email = "Saisissez une adresse email valide.";
        }
        if (!data.password) {
            nextErrors.password = "Le mot de passe est obligatoire.";
        } else if (data.password.length < 8) {
            nextErrors.password = "Le mot de passe doit contenir au moins 8 caractères.";
        }
        if (!data.confirmPassword) {
            nextErrors.confirmPassword = "Confirmez le mot de passe.";
        } else if (data.password !== data.confirmPassword) {
            nextErrors.confirmPassword = "Les deux mots de passe ne correspondent pas.";
        }
        if (!data.gender) {
            nextErrors.gender = "Choisissez un genre.";
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        try {
            await signup(data);
        } catch (error) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                submit: getErrorMessage(error, "Échec de l'inscription. Réessayez."),
            }));
        }
    };

    return (
        <div className="panel mx-auto w-full max-w-md rounded-lg p-4 sm:p-6">
            <h1 className="text-center text-3xl font-semibold text-white">
                Inscription <span className="text-sky-400">ChatApp</span>
            </h1>
            <form onSubmit={handleSubmit} noValidate>
                {FIELDS.map(({ name, ...field }) => (
                    <FormField
                        key={name}
                        id={name}
                        name={name}
                        value={data[name]}
                        onChange={handleChange}
                        error={errors[name]}
                        {...field}
                    />
                ))}
                <GenderCheckBox data={data} errors={errors} handleChange={handleChange} />
                {errors.submit && <p role="alert" className="form-error">{errors.submit}</p>}
                <button type="submit" disabled={isLoadingSignup} className="btn-submit">
                    {isLoadingSignup ? "Création du compte..." : "S'inscrire"}
                </button>
                <Link className="auth-link" to="/login">Déjà un compte ? Se connecter</Link>
            </form>
        </div>
    );
};

export default SignUp;
