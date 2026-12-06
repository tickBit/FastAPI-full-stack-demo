import { createContext, useContext, useState, useEffect, useLayoutEffect, useRef } from 'react';
import { api, authApi } from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(localStorage.getItem('isLoggedIn') === 'true');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [is_admin, setIs_admin] = useState(localStorage.getItem('is_admin') || '');
  const session = useRef({ username, token });
  const pendingRefresh = useRef(null);

  useEffect(() => {
    localStorage.setItem('isLoggedIn', isLoggedIn.toString());
    localStorage.setItem('username', username);
    localStorage.setItem('token', token);
    localStorage.setItem('is_admin', is_admin.toString());
  }, [isLoggedIn, username, token, is_admin]);

  const login = ( name, token, is_admin ) => {
    session.current = { username: name, token };
    setIsLoggedIn(true);
    setUsername(name);
    setToken(token);
    setIs_admin(is_admin);
  };

  const clearSession = () => {
    session.current = { username: '', token: '' };
    setIsLoggedIn(false);
    setUsername('');
    setToken('');
    setIs_admin('');
  };

  const logout = async () => {
    clearSession();
    try {
      await authApi.post('/logout');
    } catch (error) {
      console.error('Could not revoke the server session:', error);
    }
  };

  useLayoutEffect(() => {
    const requestId = api.interceptors.request.use(config => {
      const current = session.current;
      if (config.headers.get('Authorization')) {
        config.authSession ??= current;
        if (config.authSession !== current || !current.token) {
          throw new Error('The active session has changed');
        }
        config.headers.set('Authorization', `Bearer ${current.token}`);
      }
      return config;
    });

    const responseId = api.interceptors.response.use(undefined, async error => {
      const config = error.config;
      const current = session.current;
      if (error.response?.status !== 401 || config?.authSession !== current || config.authRetried) {
        throw error;
      }
      config.authRetried = true;

      // Requests rejected for an older access token can reuse a completed refresh.
      if (config.headers.get('Authorization') === `Bearer ${current.token}`) {
        if (pendingRefresh.current?.session !== current) {
          const promise = authApi.post('/refresh').then(({ data }) => {
            if (session.current !== current) return;
            if (data.username !== current.username) {
              clearSession();
              return;
            }
            current.token = data.access_token;
            setToken(data.access_token);
            setIs_admin(data.is_admin);
          }).catch(refreshError => {
            if (session.current === current && refreshError.response?.status === 401) {
              clearSession();
            }
            throw refreshError;
          }).finally(() => {
            if (pendingRefresh.current?.promise === promise) pendingRefresh.current = null;
          });
          pendingRefresh.current = { session: current, promise };
        }
        await pendingRefresh.current.promise;
      }
      if (session.current !== current) throw error;
      return api.request(config);
    });

    return () => {
      api.interceptors.request.eject(requestId);
      api.interceptors.response.eject(responseId);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, username, token, is_admin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
