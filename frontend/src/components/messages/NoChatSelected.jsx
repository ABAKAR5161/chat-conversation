import { TiMessages } from "react-icons/ti";
import useStoreAuth from "../../store/useAuth";

const NoChatSelected = () => {
  const { authUser } = useStoreAuth();
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex flex-col items-center gap-2 px-4 text-center text-xl font-semibold text-slate-100">
        <p className="[overflow-wrap:anywhere]">Bienvenue 👋 {authUser?.userName}</p>
        <p>Choisissez un contact pour commencer à discuter.</p>
        <TiMessages className="text-6xl" aria-hidden="true" />
      </div>
    </div>
  );
};

export default NoChatSelected
