import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [organization, setOrganization] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loadingOrg, setLoadingOrg] = useState(true);
  const [loadingAdmin, setLoadingAdmin] = useState(true);

  const refreshOrg = useCallback(async () => {
    setLoadingOrg(true);
    try {
      const data = await apiRequest('/api/auth/me');
      setOrganization(data.organization);
    } catch {
      setOrganization(null);
    } finally {
      setLoadingOrg(false);
    }
  }, []);

  const refreshAdmin = useCallback(async () => {
    setLoadingAdmin(true);
    try {
      const data = await apiRequest('/api/admin/me');
      setAdmin(data.admin);
    } catch {
      setAdmin(null);
    } finally {
      setLoadingAdmin(false);
    }
  }, []);

  useEffect(() => {
    refreshOrg();
    refreshAdmin();
  }, [refreshOrg, refreshAdmin]);

  const registerOrg = async (payload) => {
    const data = await apiRequest('/api/auth/register', { method: 'POST', body: payload });
    setOrganization(data.organization);
    return data.organization;
  };

  const loginOrg = async (payload) => {
    const data = await apiRequest('/api/auth/login', { method: 'POST', body: payload });
    setOrganization(data.organization);
    return data.organization;
  };

  const logoutOrg = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    setOrganization(null);
  };

  const loginAdmin = async (payload) => {
    const data = await apiRequest('/api/admin/login', { method: 'POST', body: payload });
    setAdmin(data.admin);
    return data.admin;
  };

  const logoutAdmin = async () => {
    await apiRequest('/api/admin/logout', { method: 'POST' });
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        organization,
        setOrganization,
        admin,
        loadingOrg,
        loadingAdmin,
        refreshOrg,
        refreshAdmin,
        registerOrg,
        loginOrg,
        logoutOrg,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
