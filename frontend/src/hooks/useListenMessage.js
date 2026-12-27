import { useEffect } from "react";
import { useSocketContext } from "./useSocketContext"
import useStoreAuth from "../store/useAuth";
import useStoreMessage from "../store/useMessage";
import useStoreUser from "../store/useUsers";
import notification from "../assets/notification-facebook.mp3"

const playNotification = () => {
    // Le navigateur refuse le son tant que l'utilisateur n'a pas interagi avec la page.
    new Audio(notification).play()?.catch(() => {});
};

export const useListenMessages = () => {
    const { socket } = useSocketContext();
    const currentUserId = useStoreAuth((state) => state.authUser?._id);
    const receiveMessage = useStoreMessage((state) => state.receiveMessage);

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (message) => {
            receiveMessage(message, currentUserId);
            if (message.senderId === currentUserId) return;

            playNotification();
            // Message d'un compte créé après le chargement de la liste.
            const { users, getUsers } = useStoreUser.getState();
            if (users && !users.some((user) => user._id === message.senderId)) getUsers();
        };

        socket.on("newMessage", handleNewMessage);
        return () => socket.off("newMessage", handleNewMessage);
    }, [socket, currentUserId, receiveMessage]);
};
