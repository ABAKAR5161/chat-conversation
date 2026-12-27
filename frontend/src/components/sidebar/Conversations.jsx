import { useEffect } from "react";
import useStoreUser from "../../store/useUsers";
import { searchUsers } from "../../utils/searchUsers";
import Conversation from "./Conversation";

const Conversations = ({ search }) => {
  const { users, usersError, isLoadingUsers, getUsers } = useStoreUser();

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const results = searchUsers(users ?? [], search);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto py-2">
      {isLoadingUsers && !users && <p role="status" className="p-2">Chargement des contacts...</p>}
      {usersError && (
        <div role="alert" className="p-2">
          <p className="form-error">{usersError}</p>
          <button type="button" className="btn btn-sm" onClick={getUsers}>Réessayer</button>
        </div>
      )}
      {users && results.length === 0 && (
        <p className="p-2">{search.trim() ? "Aucun contact trouvé." : "Aucun autre utilisateur pour le moment."}</p>
      )}
      <ul>
        {results.map((user) => <Conversation key={user._id} user={user} />)}
      </ul>
    </div>
  );
};

export default Conversations
