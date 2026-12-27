import MessageContainer from "../../components/messages/MessageContainer"
import Sidebar from "../../components/sidebar/Sidebar"
import { useListenMessages } from "../../hooks/useListenMessage";

const Home = () => {
  useListenMessages();

  return (
    <div className="panel flex h-[100dvh] w-full min-w-0 overflow-hidden sm:h-[min(calc(100dvh-2rem),750px)] sm:max-w-6xl sm:rounded-lg">
      <h1 className="sr-only">ChatApp</h1>
      <Sidebar />
      <MessageContainer />
    </div>
  );
}

export default Home;
