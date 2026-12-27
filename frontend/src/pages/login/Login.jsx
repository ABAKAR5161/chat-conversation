import { useState } from "react";
import { Link } from "react-router";
import FormField from "../../components/FormField";
import useStoreAuth from "../../store/useAuth";
import { getErrorMessage } from "../../utils/errorMessage";

const Login = () => {
    const [data, setData] = useState({
        email: "",
        password: "",
    });
    const [errors, setErrors] = useState({});
    const { login, isLoadingLogin } = useStoreAuth();

    const handleChange = (event) => {
        const { name, value } = event.target;
        setData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: "",
            login: "",
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const nextErrors = {};
        if (!data.email.trim()) {
            nextErrors.email = "L'email est obligatoire.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
            nextErrors.email = "Saisissez une adresse email valide.";
        }
        if (!data.password) {
            nextErrors.password = "Le mot de passe est obligatoire.";
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        try {
            await login(data);
        } catch (error) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                login: getErrorMessage(error, "Échec de la connexion. Réessayez."),
            }));
        }
    };

    return (
        <div className="panel mx-auto w-full max-w-md rounded-lg p-4 sm:p-6">
            <h1 className="text-center text-3xl font-semibold text-white">
                Connexion <span className="text-sky-400">ChatApp</span>
            </h1>
            <form onSubmit={handleSubmit} noValidate>
                <FormField
                    id="email"
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="vous@exemple.com"
                    value={data.email}
                    onChange={handleChange}
                    error={errors.email}
                />
                <FormField
                    id="password"
                    label="Mot de passe"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Votre mot de passe"
                    value={data.password}
                    onChange={handleChange}
                    error={errors.password}
                />
                {errors.login && <p role="alert" className="form-error">{errors.login}</p>}
                <button type="submit" disabled={isLoadingLogin} className="btn-submit">
                    {isLoadingLogin ? "Connexion..." : "Se connecter"}
                </button>
                <Link to="/signup" className="auth-link">Pas encore de compte ? S'inscrire</Link>
            </form>
        </div>
    );
};

export default Login;
