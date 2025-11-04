// Базовый URL API
const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Универсальная функция для выполнения HTTP запросов
 * @param {string} endpoint - endpoint API
 * @param {Object} options - опции запроса
 * @returns {Promise} - Promise с результатом запроса
 */
const fetchAPI = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');

   console.log('API Request:', {
    endpoint,
    token: token ? 'present' : 'missing',
    method: options.method || 'GET'
  });

  // Базовые заголовки
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Добавляем токен авторизации если есть
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Подготовка URL
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

     console.log('API Response:', {
      status: response.status,
      statusText: response.statusText,
      url: response.url
    });

    // Парсим JSON ответ
    const data = await response.json();

    // Если ответ не успешный, выбрасываем ошибку
    if (!response.ok) {
      throw {
        status: response.status,
        statusText: response.statusText,
        data,
        message: data.message || 'Произошла ошибка при выполнении запроса'
      };
    }

    return { data };
  } catch (error) {
    // Если это наша кастомная ошибка, просто пробрасываем ее
    if (error.status) {
       console.error('API Error:', error);
      throw error;
    }

    // Если ошибка сети или парсинга JSON
    throw {
      status: 0,
      statusText: 'Network Error',
      data: null,
      message: 'Ошибка сети или неверный формат ответа'
    };
  }
};

/**
 * Сервис для работы с аутентификацией
 */
export const authAPI = {
  /**
   * Регистрация нового пользователя
   * @param {Object} userData - Данные пользователя
   * @param {string} userData.email - Email
   * @param {string} userData.password - Пароль
   */
  register: (userData) =>
    fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    }),

  /**
   * Вход пользователя
   * @param {Object} credentials - Учетные данные
   * @param {string} credentials.email - Email
   * @param {string} credentials.password - Пароль
   */
  login: (credentials) =>
    fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    })
};

/**
 * Сервис для работы с пользователями
 */
export const userAPI = {
  /**
   * Получение профиля пользователя
   * Требует аутентификации
   */
  getProfile: () =>
    fetchAPI('/users/profile'),

  /**
   * Обновление профиля пользователя
   * @param {Object} userData - Данные для обновления
   */
  updateProfile: (userData) =>
    fetchAPI('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(userData)
    }),

  /**
   * Добавление заметки пользователя
   * @param {Object} noteData - Данные заметки
   * @param {string} noteData.note - Текст заметки
   */
  addNote: (noteData) =>
    fetchAPI('/users/notes', {
      method: 'POST',
      body: JSON.stringify(noteData)
    }),

  /**
   * Удаление заметки пользователя
   * @param {number} noteId - ID заметки
   */
  deleteNote: (noteId) =>
    fetchAPI(`/users/notes/${noteId}`, {
      method: 'DELETE'
    }),

  /**
   * Получение всех пользователей (для администраторов)
   */
  getAllUsers: () =>
    fetchAPI('/users/all')
};

/**
 * Утилиты для работы с API
 */
export const apiUtils = {
  /**
   * Проверка наличия токена
   */
  hasToken: () => {
    return !!localStorage.getItem('token');
  },

  /**
   * Установка токена
   */
  setToken: (token) => {
    localStorage.setItem('token', token);
  },

  /**
   * Удаление токена
   */
  removeToken: () => {
    localStorage.removeItem('token');
  },

  /**
   * Получение токена
   */
  getToken: () => {
    return localStorage.getItem('token');
  }
};

export default fetchAPI;
