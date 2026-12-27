import { useState } from "react";
import { BsSend } from "react-icons/bs";
import useStoreMessage from "../../store/useMessage";
import { getErrorMessage } from "../../utils/errorMessage";

const MAX_LENGTH = 2000;

const MessageInput = () => {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { sendMessage, selectedConversations, isSendingMessage } = useStoreMessage();

  const handleChange = (event) => {
    setMessage(event.target.value);
    setError("");
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSendingMessage) return;
    if (!message.trim()) {
      setError("Le message est obligatoire.");
      return;
    }

    try {
      await sendMessage(selectedConversations._id, message);
      setMessage("");
    } catch (sendError) {
      setError(getErrorMessage(sendError, "Échec de l'envoi du message. Réessayez."));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="shrink-0 px-3 pb-3 pt-2 sm:px-4">
      {error && <p id="message-error" role="alert" className="form-error">{error}</p>}
      <div className="flex items-center gap-2">
        <input
          onChange={handleChange}
          value={message}
          name="message"
          type="text"
          autoComplete="off"
          maxLength={MAX_LENGTH}
          readOnly={isSendingMessage}
          className="input input-bordered h-11 min-w-0 flex-1 text-base"
          placeholder="Écrivez un message"
          aria-label="Message"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "message-error" : undefined}
        />
        <button
          type="submit"
          className="btn btn-square h-11 min-h-0 w-11 border-0 bg-sky-700 text-white hover:bg-sky-600"
          aria-label="Envoyer le message"
        >
          <BsSend aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}

export default MessageInput
