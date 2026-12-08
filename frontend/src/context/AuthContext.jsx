import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user,  setUser]  = useState(() => JSON.parse(localStorage.getItem('ms_user')  || 'null'));
  const [token, setToken] = useState(() => localStorage.getItem('ms_token') || null);
  const role = user?.role || null;

  const login = (authData) => {
    setUser(authData.user);
    setToken(authData.token);
    localStorage.setItem('ms_user',  JSON.stringify(authData.user));
    localStorage.setItem('ms_token', authData.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ms_user');
    localStorage.removeItem('ms_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
