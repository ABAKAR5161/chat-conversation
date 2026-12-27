import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { SocketContextProvider } from "../src/context/socketContextProvider";
import axiosInstance from "../src/lib/axios";
import useStoreAuth from "../src/store/useAuth";
import useStoreMessage from "../src/store/useMessage";
import useStoreUser from "../src/store/useUsers";

vi.mock("../src/lib/axios", () => ({ default: { get: vi.fn(), post: vi.fn() } }));

const socket = vi.hoisted(() => {
  const handlers = {};
  return {
    handlers,
    on: (event, handler) => { handlers[event] = handler; },
    off: (event) => { delete handlers[event]; },
    close: () => {},
  };
});
vi.mock("socket.io-client", () => ({ io: () => socket }));

const me = { _id: "me", userName: "moi", fullName: "Moi Test", email: "moi@exemple.com" };
const helene = { _id: "u1", userName: "helene", fullName: "Hélène Diop" };
const binta = { _id: "u2", userName: "binta", fullName: "Binta Fall" };
const createdAt = "2026-01-01T10:00:00.000Z";
const history = {
  u1: { messages: [{ _id: "m1", senderId: "u1", receiverId: "me", message: "Salut", createdAt }], hasMore: false },
  u2: { messages: [], hasMore: false },
};

const apiError = (message) => Object.assign(new Error("api"), { response: { data: { message } } });

function mockApi(overrides = {}) {
  const routes = {
    "/users/checkAuth": { authUser: me },
    "/users/": [binta, helene],
    "/messages/u1": history.u1,
    "/messages/u2": history.u2,
    ...overrides,
  };
  axiosInstance.get.mockImplementation(async (url) => ({ data: await routes[url] }));
}

const renderApp = (path = "/") => render(
  <MemoryRouter initialEntries={[path]}>
    <SocketContextProvider><App /></SocketContextProvider>
  </MemoryRouter>
);
const contact = (name) => screen.findByRole("button", { name: new RegExp(name) });
const receive = (message) => act(() => socket.handlers.newMessage({ createdAt, ...message }));

beforeEach(() => {
  useStoreAuth.setState({ authUser: null, isCheckingAuth: true });
  useStoreMessage.getState().reset();
  useStoreUser.getState().reset();
  mockApi();
});

describe("connexion", () => {
  it("affiche l'erreur du serveur quand le mot de passe est faux", async () => {
    mockApi({ "/users/checkAuth": { authUser: null } });
    axiosInstance.post.mockRejectedValue(apiError("Email ou mot de passe incorrect."));
    renderApp();

    await userEvent.type(await screen.findByLabelText("Email"), "moi@exemple.com");
    await userEvent.type(screen.getByLabelText("Mot de passe"), "mauvais123");
    await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email ou mot de passe incorrect.");
  });
});

describe("contacts", () => {
  it("filtre la liste sans tenir compte des accents", async () => {
    renderApp();
    await contact("binta");
    await userEvent.type(screen.getByLabelText("Rechercher un contact"), "hélene d");

    expect(screen.getByRole("button", { name: /helene/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /binta/ })).not.toBeInTheDocument();
  });

  it("signale un échec de chargement", async () => {
    mockApi({ "/users/": Promise.reject(apiError("Erreur interne du serveur.")) });
    renderApp();
    expect(await screen.findByRole("alert")).toHaveTextContent("Erreur interne du serveur.");
  });
});

describe("messages", () => {
  it("place mes messages à droite et ceux reçus à gauche", async () => {
    axiosInstance.post.mockResolvedValue({
      data: { _id: "m2", senderId: "me", receiverId: "u1", message: "Coucou", createdAt },
    });
    renderApp();
    await userEvent.click(await contact("helene"));
    expect((await screen.findByText("Salut")).closest("li")).toHaveClass("chat-start");

    await userEvent.type(screen.getByLabelText("Message"), "Coucou{Enter}");
    expect((await screen.findByText("Coucou")).closest("li")).toHaveClass("chat-end");
    expect(axiosInstance.post).toHaveBeenCalledWith("/messages/send/u1", { message: "Coucou" });
    expect(screen.getByLabelText("Message")).toHaveValue("");
  });

  it("n'affiche pas dans la conversation ouverte le message d'une autre personne", async () => {
    renderApp();
    await userEvent.click(await contact("helene"));
    await screen.findByText("Salut");

    receive({ _id: "m3", senderId: "u2", receiverId: "me", message: "De Binta" });
    expect(screen.queryByText("De Binta")).not.toBeInTheDocument();
    expect(within(await contact("binta")).getByText("message non lu", { exact: false })).toBeInTheDocument();

    receive({ _id: "m4", senderId: "u1", receiverId: "me", message: "De Hélène" });
    receive({ _id: "m4", senderId: "u1", receiverId: "me", message: "De Hélène" });
    expect(screen.getAllByText("De Hélène")).toHaveLength(1);

    await userEvent.click(await contact("binta"));
    expect(within(await contact("binta")).queryByText("message non lu", { exact: false })).not.toBeInTheDocument();
  });

  it("compte un message reçu quand aucune conversation n'est ouverte", async () => {
    renderApp();
    await contact("binta");
    receive({ _id: "m5", senderId: "u2", receiverId: "me", message: "Coucou" });
    expect(await contact("binta.*message non lu")).toBeInTheDocument();
  });

  it("ignore la réponse tardive d'une conversation quittée", async () => {
    let resolveSlow;
    mockApi({ "/messages/u1": new Promise((resolve) => { resolveSlow = resolve; }) });
    renderApp();
    await userEvent.click(await contact("helene"));
    await userEvent.click(await contact("binta"));
    await screen.findByText(/Aucun message/);

    await act(async () => resolveSlow(history.u1));
    expect(screen.queryByText("Salut")).not.toBeInTheDocument();
  });
});

it("efface les données et revient à la connexion, même après une inscription", async () => {
  axiosInstance.post.mockResolvedValue({ data: {} });
  renderApp("/signup");
  await userEvent.click(await contact("helene"));
  await screen.findByText("Salut");
  await userEvent.click(screen.getByRole("button", { name: "Se déconnecter" }));

  expect(await screen.findByRole("button", { name: "Se connecter" })).toBeInTheDocument();
  expect(useStoreMessage.getState().messages).toEqual([]);
  expect(useStoreUser.getState().users).toBeNull();
});
