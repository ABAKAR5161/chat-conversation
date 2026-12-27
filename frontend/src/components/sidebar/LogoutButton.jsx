import { useState } from "react";
import { BiLogOut } from "react-icons/bi";
import useStoreAuth from "../../store/useAuth";
import { getErrorMessage } from "../../utils/errorMessage";

const LogoutButton = () => {
  const { logout } = useStoreAuth();
  const [error, setError] = useState("");

  const handleLogout = async () => {
    setError("");
    try {
      await logout();
    } catch (logoutError) {
      setError(getErrorMessage(logoutError, "Échec de la déconnexion. Réessayez."));
    }
  }

  return (
    <div className="shrink-0 border-t border-slate-600 pt-2">
      {error && <p role="alert" className="form-error">{error}</p>}
      <button type="button" onClick={handleLogout} className="btn btn-ghost h-11 min-h-0 justify-start gap-2 px-2 text-white">
        <BiLogOut className="h-6 w-6" aria-hidden="true" />
        Se déconnecter
      </button>
    </div>
  )
}

export default LogoutButton
