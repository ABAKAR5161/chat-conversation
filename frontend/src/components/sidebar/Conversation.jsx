import { useSocketContext } from "../../hooks/useSocketContext";
import useStoreMessage from "../../store/useMessage";
import Avatar from "../Avatar";

const Conversation = ({ user }) => {
    const { selectedConversations, setSelectedConversations, unreadCounts } = useStoreMessage();
    const { onLineUsers } = useSocketContext();
    const isSelected = selectedConversations?._id === user._id;
    const isOnLine = onLineUsers.includes(user._id);
    const unread = unreadCounts[user._id] ?? 0;

    return (
        <li className="border-b border-slate-600/60 py-1 last:border-0">
            <button
                type="button"
                onClick={() => setSelectedConversations(user)}
                aria-current={isSelected ? "true" : undefined}
                className={`${isSelected ? "bg-sky-700" : "hover:bg-slate-700"} flex w-full min-w-0 items-center gap-3 rounded-lg p-2 text-left`}
            >
                <Avatar user={user} isOnLine={isOnLine} />
                <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-white">{user.userName}</span>
                    <span className="block truncate text-sm text-slate-300">{user.fullName}</span>
                    {isOnLine && <span className="sr-only">En ligne</span>}
                </span>
                {unread > 0 && (
                    <span className="badge shrink-0 border-0 bg-red-700 font-semibold text-white">
                        {unread}
                        <span className="sr-only"> {unread > 1 ? "messages non lus" : "message non lu"}</span>
                    </span>
                )}
            </button>
        </li>
    );
};

export default Conversation
