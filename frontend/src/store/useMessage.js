import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { getErrorMessage } from "../utils/errorMessage";
import { mergeMessages } from "../utils/mergeMessages";

const initialState = {
    selectedConversations: null,
    messages: [],
    hasMoreMessages: false,
    unreadCounts: {},
    messagesError: "",
    isLoadingMessage: false,
    isLoadingOlder: false,
    isSendingMessage: false,
};

const useStoreMessage = create((set, get) => ({
    ...initialState,

    reset: () => set(initialState),

    setSelectedConversations: (user) => {
        if (user?._id === get().selectedConversations?._id) return;

        set((state) => ({
            selectedConversations: user,
            messages: [],
            hasMoreMessages: false,
            messagesError: "",
            isLoadingMessage: false,
            isLoadingOlder: false,
            unreadCounts: user ? { ...state.unreadCounts, [user._id]: 0 } : state.unreadCounts,
        }));
        if (user) get().getMessage(user._id);
    },

    // Range un message (reçu, ou envoyé depuis un autre onglet) dans la bonne conversation.
    receiveMessage: (message, currentUserId) => set((state) => {
        const isMine = message.senderId === currentUserId;
        const otherId = isMine ? message.receiverId : message.senderId;

        if (state.selectedConversations?._id === otherId) {
            return { messages: mergeMessages(state.messages, [message]) };
        }
        if (isMine) return state;
        return {
            unreadCounts: {
                ...state.unreadCounts,
                [otherId]: (state.unreadCounts[otherId] ?? 0) + 1,
            },
        };
    }),

    getMessage: async (userId) => {
        // Une réponse arrivée après un changement de conversation est ignorée.
        const isStale = () => get().selectedConversations?._id !== userId;

        set({ isLoadingMessage: true, messagesError: "" });
        try {
            const { data } = await axiosInstance.get(`/messages/${userId}`);
            if (isStale()) return;
            set((state) => ({
                messages: mergeMessages(state.messages, data.messages),
                hasMoreMessages: data.hasMore,
                isLoadingMessage: false,
            }));
        } catch (error) {
            if (isStale()) return;
            set({
                isLoadingMessage: false,
                messagesError: getErrorMessage(error, "Impossible de charger les messages."),
            });
        }
    },

    getOlderMessages: async () => {
        const { selectedConversations, messages, isLoadingOlder } = get();
        if (!selectedConversations || !messages.length || isLoadingOlder) return;

        const userId = selectedConversations._id;
        const isStale = () => get().selectedConversations?._id !== userId;

        set({ isLoadingOlder: true, messagesError: "" });
        try {
            const { data } = await axiosInstance.get(`/messages/${userId}`, {
                params: { before: messages[0]._id },
            });
            if (isStale()) return;
            set((state) => ({
                messages: mergeMessages(state.messages, data.messages),
                hasMoreMessages: data.hasMore,
                isLoadingOlder: false,
            }));
        } catch (error) {
            if (isStale()) return;
            set({
                isLoadingOlder: false,
                messagesError: getErrorMessage(error, "Impossible de charger les messages précédents."),
            });
        }
    },

    sendMessage: async (userId, message) => {
        set({ isSendingMessage: true });
        try {
            const { data } = await axiosInstance.post(`/messages/send/${userId}`, { message });
            get().receiveMessage(data, data.senderId);
        } finally {
            set({ isSendingMessage: false });
        }
    },
}));
export default useStoreMessage;
