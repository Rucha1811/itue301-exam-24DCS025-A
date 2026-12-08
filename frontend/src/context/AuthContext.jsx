import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const stored = JSON.parse(localStorage.getItem('swiftparcel_auth') || 'null');
  const [customer, setCustomer] = useState(stored?.customer || null);
  const [token, setToken] = useState(stored?.token || null);
  const [role, setRole] = useState(stored?.role || null);

  function login(customerData, jwt, userRole) {
    setCustomer(customerData);
    setToken(jwt);
    setRole(userRole);
    localStorage.setItem('swiftparcel_auth', JSON.stringify({ customer: customerData, token: jwt, role: userRole }));
  }

  function logout() {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('swiftparcel_auth');
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
