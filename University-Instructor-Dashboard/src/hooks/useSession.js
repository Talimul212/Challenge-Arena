import { createContext, useContext } from "react";

// The logged-in person: { _id, name, email, role, department }.
// People with Messages access also have { inbox, loadInbox, newInbox,
// isNewInbox, markSeen, markAllSeen }.
export const SessionContext = createContext(null);

export const useSession = () => useContext(SessionContext);
