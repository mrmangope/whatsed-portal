import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('whatsed_jwt'));

  const signIn = (jwt) => {
    localStorage.setItem('whatsed_jwt', jwt);
    setToken(jwt);
  };

  const signOut = () => {
    localStorage.removeItem('whatsed_jwt');
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, signIn, signOut, isAuthed: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
