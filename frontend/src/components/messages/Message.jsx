const formatDate = (value) => new Date(value).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
});

const Message = ({ message, isMine }) => (
    <li className={`chat ${isMine ? "chat-end" : "chat-start"}`}>
        <div className={`chat-bubble max-w-[85%] whitespace-pre-wrap text-white [overflow-wrap:anywhere] sm:max-w-[75%] ${isMine ? "bg-sky-700" : "bg-slate-700"}`}>
            <span className="sr-only">{isMine ? "Vous : " : "Reçu : "}</span>
            {message.message}
        </div>
        <time className="chat-footer mt-1 text-xs text-slate-300" dateTime={message.createdAt}>
            {formatDate(message.createdAt)}
        </time>
    </li>
);

export default Message
