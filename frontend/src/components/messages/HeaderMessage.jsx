import { IoArrowBack } from "react-icons/io5";
import { useSocketContext } from "../../hooks/useSocketContext";
import useStoreMessage from "../../store/useMessage";
import Avatar from "../Avatar";

const HeaderMessage = () => {
    const { selectedConversations, setSelectedConversations } = useStoreMessage();
    const { onLineUsers } = useSocketContext();
    const isOnLine = onLineUsers.includes(selectedConversations._id);

    return (
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-600 bg-slate-800/80 px-3 py-2 sm:px-4">
            <button
                type="button"
                className="btn btn-square btn-ghost h-11 min-h-0 w-11 md:hidden"
                onClick={() => setSelectedConversations(null)}
                aria-label="Retour aux conversations"
            >
                <IoArrowBack className="h-5 w-5" />
            </button>
            <Avatar user={selectedConversations} size="h-10 w-10" />
            <div className="min-w-0">
                <h2 className="truncate font-bold text-white">{selectedConversations.userName}</h2>
                <p className="text-xs text-slate-300">{isOnLine ? "En ligne" : "Hors ligne"}</p>
            </div>
        </header>
    );
};

export default HeaderMessage
