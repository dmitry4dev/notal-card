import React, { createContext, useState, useContext, useEffect } from 'react';
import { userAPI } from '../services/api';

// Создание контекста для глобального состояния аутентификации
const AuthContext = createContext();

/**
 * Провайдер аутентификации
 * Управляет глобальным состоянием пользователя и токеном
 * Предоставляет методы для входа, выхода и регистрации
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

   // Восстановление пользователя при загрузке приложения
  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem('token');

      if (savedToken) {
        try {
          // Используем существующий endpoint профиля для проверки токена
          const response = await userAPI.getProfile();
          setUser(response.data.user);
          setToken(savedToken);
        } catch (error) {
          console.error('Token verification failed:', error);
          // Если токен невалиден, очищаем его
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  /**
   * Вход пользователя
   * @param {Object} userData - Данные пользователя
   * @param {string} authToken - JWT токен
   */
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('token', authToken);
  };

  /**
   * Выход пользователя
   * Очищает состояние и localStorage
   */
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  /**
   * Регистрация пользователя
   * Аналогична входу, так как после регистрации пользователь автоматически входит
   */
  const register = (userData, authToken) => {
     login(userData, authToken);
  };

  const value = {
    user,
    token,
    login,
    logout,
    register,
    isAuthenticated: !!token,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Хук для удобного использования контекста аутентификации
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
