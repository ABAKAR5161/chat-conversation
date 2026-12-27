import useStoreMessage from "../../store/useMessage";
import HeaderMessage from "./HeaderMessage"
import MessageInput from "./MessageInput"
import Messages from "./Messages"
import NoChatSelected from "./NoChatSelected";

const MessageContainer = () => {
  const { selectedConversations } = useStoreMessage();

  return (
    <section
      aria-label="Conversation"
      className={`${selectedConversations ? "flex" : "hidden"} min-h-0 min-w-0 flex-1 flex-col md:flex`}
    >
      {!selectedConversations ? <NoChatSelected /> : (
        <>
          <HeaderMessage />
          {/* La clé remet à zéro le défilement et le brouillon à chaque changement de contact. */}
          <Messages key={`messages-${selectedConversations._id}`} />
          <MessageInput key={`input-${selectedConversations._id}`} />
        </>
      )}
    </section>
  );
}

export default MessageContainer
