import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import useStoreAuth from "../store/useAuth";
import { SocketContext } from "./socketContext";

export const SocketContextProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [onLineUsers, setOnLineUsers] = useState([]);
    const userId = useStoreAuth((state) => state.authUser?._id);

    useEffect(() => {
        const connect = () => {
            if (!userId) return;

            // Le serveur identifie l'utilisateur grâce au cookie de session.
            const newSocket = io();
            newSocket.on("getOnLineUsers", setOnLineUsers);
            setSocket(newSocket);

            return () => {
                newSocket.close();
                setSocket(null);
                setOnLineUsers([]);
            };
        };

        return connect();
    }, [userId]);

    return (
        <SocketContext.Provider value={{ socket, onLineUsers }}>
            {children}
        </SocketContext.Provider>
    );
};
