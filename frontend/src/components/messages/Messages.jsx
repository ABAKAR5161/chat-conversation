import { useEffect, useLayoutEffect, useRef } from "react";
import useStoreAuth from "../../store/useAuth";
import useStoreMessage from "../../store/useMessage";
import Message from "./Message"

const Messages = () => {
  const currentUserId = useStoreAuth((state) => state.authUser?._id);
  const {
    messages,
    hasMoreMessages,
    messagesError,
    isLoadingMessage,
    isLoadingOlder,
    getOlderMessages,
  } = useStoreMessage();
  const containerRef = useRef(null);
  const previousRef = useRef({ lastId: undefined, scrollHeight: 0, scrollTop: 0 });
  const lastId = messages.at(-1)?._id;

  useLayoutEffect(() => {
    const container = containerRef.current;
    const previous = previousRef.current;

    if (lastId !== previous.lastId) {
      container.scrollTop = container.scrollHeight;
    } else {
      // Messages plus anciens ajoutés en haut : garder la même position de lecture.
      container.scrollTop = previous.scrollTop + container.scrollHeight - previous.scrollHeight;
    }
    previousRef.current = {
      lastId,
      scrollHeight: container.scrollHeight,
      scrollTop: container.scrollTop,
    };
  }, [messages, lastId]);

  // Quand la zone rétrécit (clavier mobile, rotation), rester sur les derniers messages.
  useEffect(() => {
    const container = containerRef.current;
    let height = container.clientHeight;
    const observer = new ResizeObserver(() => {
      const distanceToBottom = container.scrollHeight - container.scrollTop - height;
      height = container.clientHeight;
      if (distanceToBottom < 50) container.scrollTop = container.scrollHeight;
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const handleScroll = (event) => {
    previousRef.current.scrollTop = event.currentTarget.scrollTop;
    previousRef.current.scrollHeight = event.currentTarget.scrollHeight;
  };

  const isEmpty = !isLoadingMessage && !messagesError && messages.length === 0;

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="min-h-0 flex-1 overflow-y-auto px-3 py-2 [overflow-anchor:none] sm:px-4"
    >
      {hasMoreMessages && (
        <button
          type="button"
          className="btn btn-ghost mx-auto block h-11 min-h-0"
          onClick={getOlderMessages}
          disabled={isLoadingOlder}
        >
          {isLoadingOlder ? "Chargement..." : "Messages précédents"}
        </button>
      )}
      {isLoadingMessage && <p role="status" className="p-3 text-center">Chargement des messages...</p>}
      {messagesError && <p role="alert" className="form-error text-center">{messagesError}</p>}
      {isEmpty && <p className="p-3 text-center">Aucun message. Écrivez le premier !</p>}
      <ul aria-live="polite" aria-label="Messages">
        {messages.map((message) => (
          <Message
            key={message._id}
            message={message}
            isMine={message.senderId === currentUserId}
          />
        ))}
      </ul>
    </div>
  );
}

export default Messages
