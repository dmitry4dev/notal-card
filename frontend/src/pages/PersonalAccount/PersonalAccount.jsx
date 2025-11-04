import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../contexts/AuthContext';
import { userAPI, authAPI } from '../../services/api';
import './PersonalAccount.css';

/**
 * Страница личного кабинета
 * Содержит форму входа/регистрации и полноценный кабинет после авторизации
 * Использует React Query для управления состоянием мутаций и запросов
 */

const PersonalAccount = () => {
  const { login, register, isAuthenticated, user, logout } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const queryClient = useQueryClient();

  // Состояние формы

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [newNote, setNewNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [isDeletingNote, setIsDeletingNote] = useState(false);

  // Регулярные выражения для валидации
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^.{6,}$/;

  /**
  * Запрос для получения полного профиля пользователя
  * Выполняется только если пользователь авторизован
  */

  const {
    data: profileData,
    isLoading: profileLoading,
    error: profileError,
    refetch: refetchProfile
  } = useQuery({
    queryKey: ['userProfile'],
    queryFn: userAPI.getProfile,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    onError: (error) => {
      console.error('Детали ошибки профиля:', {
        status: error.status,
        message: error.message,
        data: error.data
      });

      // Если ошибка авторизации, разлогиниваем пользователя
      if (error.status === 401) {
        console.log('Токен невалиден, выполняем выход');
        logout();
      }
    },
    onSuccess: (data) => {
      console.log('Профиль успешно загружен:', data);
    }
  });

  useEffect(() => {
    if (profileData) {
      console.log('profileData', profileData);
    }
  }, [profileData]);

  /**
     * Обработчик входа пользователя
     */

  const handleLogin = async (credentials) => {
    setIsLoading(true);
    try {
      const response = await authAPI.login(credentials);
      const { user: userData, token } = response.data;
      login(userData, token);
      setErrors({});
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    } catch (error) {
      setErrors({
        submit: error.data?.message || 'Ошибка при входе'
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Обработчик регистрации пользователя
   */

  const handleRegister = async (userData) => {
    setIsLoading(true);
    try {
      const response = await authAPI.register(userData);
      const { user: userDataResponse, token } = response.data;
      register(userDataResponse, token);
      setErrors({});
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    } catch (error) {
      setErrors({
        submit: error.data?.message || 'Ошибка при регистрации'
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Обработчик удаления заметки
   */
  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту заметку?')) return;

    setIsDeletingNote(true);
    try {
      await userAPI.deleteNote(noteId);
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    } catch (error) {
      alert('Ошибка при удалении заметки: ' + (error.data?.message || 'Неизвестная ошибка'));
    } finally {
      setIsDeletingNote(false);
    }
  };

  /**
   * Обработчик изменения полей формы
   */

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Очистка ошибок при изменении поля

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  /**
* Валидация формы
*/

  const validateForm = () => {
    const newErrors = {};

    // Валидация email

    if (!formData.email) {
      newErrors.email = 'Email обязателен';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    // Валидация пароля

    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (!passwordRegex.test(formData.password)) {
      newErrors.password = 'Пароль должен содержать минимум 6 символов';
    }

    // Валидация подтверждения пароля (только для регистрации)
    if (!isLoginMode && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  /**
   * Обработчик отправки формы входа/регистрации
   */

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (isLoginMode) {
      handleLogin({
        email: formData.email,
        password: formData.password
      });
    } else {
      handleRegister({
        email: formData.email,
        password: formData.password
      });
    }
  }

    /**
   * Обработчик добавления заметки
   */

const handleAddNote = async (noteText) => {
  setIsAddingNote(true);
  try {
    await userAPI.addNote({ note: noteText });
    setNewNote('');
    await queryClient.refetchQueries({ queryKey: ['userProfile'] });
  } catch (error) {
    alert('Ошибка при добавлении заметки: ' + (error.data?.message || 'Неизвестная ошибка'));
  } finally {
    setIsAddingNote(false);
  }
};

  /**
   * Обработчик отправки формы добавления заметки
   */
  const handleAddNoteSubmit = (e) => {
    e.preventDefault();
    if (!newNote.trim()) {
      alert('Введите текст заметки');
      return;
    }
    handleAddNote(newNote);
  };

  /**
   * Переключение между режимами входа и регистрации
   */

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setErrors({});
    setFormData({
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  /**
   * Обработчик выхода из системы
   */

  const handleLogout = () => {
    logout();
    // Очищаем кэш запросов при выходе
    queryClient.removeQueries({ queryKey: ['userProfile'] });
  };

  // Если пользователь авторизован, показываем полноценный личный кабинет

  if (isAuthenticated) {
    const userProfile = profileData?.data?.user;
    const userNotes = profileData?.data?.user?.user_data?.notes || [];

    return (
      <div className="dashboard">
        <div className="container">
          {/* Шапка личного кабинета */}
          <div className="dashboard__header">
            <div className="dashboard__userinfo">
              <h1 className="dashboard__title">Добро пожаловать {user?.email}</h1>
              <div className="dashboard-user user">
                <div className="user__item">
                  <span className="user__item-label">Статус аккаунта:</span>
                  <span className="user__item-value">{userProfile?.status || 'standard'}</span>
                </div>
                <div className="user__item">
                  <span className="user__item-label">Дата регистрации:</span>
                  <span className="user__item-value">{userProfile?.created_at ? new Date(userProfile.created_at).toLocaleDateString('ru-RU') : 'Неизвестно'}</span>
                </div>
                <div className="user__item">
                  <span className="user__item-label">Количество заметок:</span>
                  <span className="user__item-value">{userNotes.length}</span>
                </div>
              </div>
            </div>
            <button className="dashboard__exit-btn" onClick={handleLogout}>Выйти</button>
          </div>
          {/* Основной контент кабинета */}
          <div className="dashboard__main">
            {/* Секция добавления заметки */}
            <section className="notes">
              <div className="container">
                <h2 className="notes__title">Добавить новую заметку</h2>
                <form onSubmit={handleAddNoteSubmit} className="notes__form notes-form">
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Введите текст вашей заметки..."
                    className="notes-form__textarea"
                    rows="4"
                  />
                  <button
                    type="submit"
                    className="notes-form__btn"
                    disabled={isAddingNote}
                  >
                    {isAddingNote ? 'Добавление...' : 'Добавить заметку'}
                  </button>
                </form>
              </div>
            </section>
            {/* Секция списка заметок */}
            <section className="notes-list">
              <div className="container">
                <h2 className="notes-list__title">Мои заметки {userNotes.length > 0 && `(${userNotes.length})`}</h2>
                {profileLoading ? (
                  <div className="loading">Загрузка заметок...</div>
                ) : profileError ? (
                  <div className="error">
                    Ошибка загрузки заметок: {profileError.message}
                    <button className="retry-btn" onClick={refetchProfile}>Попробовать снова</button>
                  </div>
                ) : userNotes.length === 0 ? (
                  <div className="empty">
                    <p>У вас пока нет заметок</p>
                    <p className="empty-subtext">Добавьте первую заметку выше</p>
                  </div>
                ) : (
                  <ul className="my-notes-list">
                    {userNotes.map((note) => (
                      <li className="my-notes-list__item" key={note.id}>
                        <p className="my-notes-list__text">{note.text}</p>
                        <small className="my-notes-list__small">
                          {new Date(note.created_at).toLocaleString('ru-RU')}
                        </small>
                        <button
                          className="my-notes-list__btn"
                          disabled={isDeletingNote}
                          onClick={() => handleDeleteNote(note.id)}
                        >
                          Удалить заметку 🗑️
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
            {/* Секция информации о пользователе */}
            <section className="user">
              <div className="container">
                <h2 className="user__title">
                  Информация о профиле
                </h2>
                <div className="user-info">
                  <div className="user-info__row">
                    <span className="user-info__row-label">ID пользователя:</span>
                    <span className="user-info__row-value">{userProfile?.id}</span>
                  </div>
                  <div className="user-info__row">
                    <span className="user-info__row-label">Email:</span>
                    <span className="user-info__row-value">{userProfile?.email}</span>
                  </div>
                  <div className="user-info__row">
                    <span className="user-info__row-label">Статус:</span>
                    <span
                      className={`user-info__row-value ${userProfile?.status === 'premium' ? 'premium-style' : 'standart-style'}`}>
                      {userProfile?.status === 'premium' ? '⭐ Премиум' : '📝 Стандарт'}
                    </span>
                  </div>
                  <div className="user-info__row">
                    <span className="user-info__row-label">Зарегистрирован:</span>
                    <span className="user-info__row-value">
                      {userProfile?.created_at ? new Date(userProfile.created_at).toLocaleString('ru-RU') : 'Неизвестно'}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    )
  }

  // Форма входа/регистрации (показывается только неавторизованным пользователям)

  return (
    <div className="account">
      <div className="container">
        <div className="form-container">
          <h1 className="account__title">Личный кабинет</h1>
          {/* Переключение между режимами входа и регистрации */}
          <div className="mode-switch">
            <button className={`mode-btn ${isLoginMode ? 'active-mode-btn' : ''}`} onClick={() => setIsLoginMode(true)}>Войти</button>
            <button className={`mode-btn ${!isLoginMode ? 'active-mode-btn' : ''}`} onClick={() => setIsLoginMode(false)}>Регистрация</button>
            {/* Форма */}
            <form action="" onSubmit={handleSubmit} className="account__form account-form">
              <div className="form-input-group">
                <label htmlFor="email" className="form__label">Ваш email</label>
                <input type="email" id="email" className={`form__input ${errors.email ? 'input-error' : ''}`} name="email" value={formData.email} onChange={handleInputChange} placeholder="example@mail.ru" />
                {errors.email && (
                  <span className="text-error">{errors.email}</span>
                )}
              </div>
              <div className="form-input-group">
                <label htmlFor="password" className="form__label">Ваш пароль</label>
                <input type="password" id="password" className={`form__input ${errors.password ? 'input-error' : ''}`} name="password" value={formData.password} onChange={handleInputChange} placeholder="Не менее 6 символов" />
                {errors.password && (
                  <span className="text-error">{errors.password}</span>
                )}
              </div>
              {/* Поле подтверждения пароля (только для регистрации) */}
              {!isLoginMode && (
                <div className="form-input-group">
                  <label htmlFor="confirmPassword" className="form__label">Ваш пароль</label>
                  <input type="password" id="confirmPassword" className={`form__input ${errors.password ? 'input-error' : ''}`} name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} placeholder="повторите ваш пароль" />
                  {errors.confirmPassword && (
                    <span className="text-error">{errors.confirmPassword}</span>
                  )}
                </div>
              )}
              {/* Общая ошибка формы */}
              {errors.submit && (
                <div className="submit-error">
                  {errors.submit}
                </div>
              )}
              {/* Кнопка отправки */}
              <button type="submit" disabled={isLoading} className={`form__submit-btn ${isLoading ? 'disable-btn' : ''}`}>
                {isLoading ? 'Загрузка...' : (isLoginMode ? 'Войти' : 'Создать профиль')}
              </button>
            </form>

            {/* Ссылка для переключения режима */}
            <div className="switch-mode">
              <span>
                {isLoginMode ? 'Еще нет аккаунта?' : 'Уже есть аккаунт?'}
              </span>
              <button className="switch-btn" onClick={toggleMode}>
                {isLoginMode ? 'Зарегистрироваться' : 'Войти'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
};

export default PersonalAccount;
