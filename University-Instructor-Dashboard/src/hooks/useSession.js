import { createContext, useContext } from "react";

// The logged-in person: { _id, name, email, role, department }.
// The admin also has { inbox, loadInbox }.
export const SessionContext = createContext(null);

export const useSession = () => useContext(SessionContext);
