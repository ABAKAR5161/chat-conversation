import { useState } from "react";
import Conversations from "./Conversations"
import LogoutButton from "./LogoutButton"
import SearchInput from "./SearchInput"
import useStoreMessage from "../../store/useMessage"

const Sidebar = () => {
  const { selectedConversations } = useStoreMessage();
  const [search, setSearch] = useState("");

  return (
    <aside
      aria-label="Contacts"
      className={`${selectedConversations ? "hidden" : "flex"} min-h-0 w-full shrink-0 flex-col border-slate-600 p-3 md:flex md:w-80 md:border-r`}
    >
      <SearchInput value={search} onChange={setSearch} />
      <Conversations search={search} />
      <LogoutButton />
    </aside>
  )
}

export default Sidebar
