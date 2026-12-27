import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { getErrorMessage } from "../utils/errorMessage";

const initialState = {
    users: null,
    usersError: "",
    isLoadingUsers: false,
};

const useStoreUser = create((set) => ({
    ...initialState,
    reset: () => set(initialState),
    getUsers: async () => {
        set({ isLoadingUsers: true, usersError: "" });
        try {
            const response = await axiosInstance.get("/users/");
            set({ users: response.data });
        } catch (error) {
            set({ usersError: getErrorMessage(error, "Impossible de charger les contacts.") });
        } finally {
            set({ isLoadingUsers: false });
        }
    },
}));
export default useStoreUser;
