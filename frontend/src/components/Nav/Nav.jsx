import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import './Nav.css';

const Nav = () => {
  const { isAuthenticated, user, logout, isLoading } = useAuth();
  const location = useLocation();

  console.log('NAV', user)

  /**
   * Проверяет, является ли ссылка активной
   */

  const isActiveLink = (path) => {
    return location.pathname === path;
  }

  /**
  * Обработчик выхода из системы
  */

  const handleLogout = () => {
    logout();
  }

  if (isLoading) {
    <nav className="header__nav nav">
      <ul className="nav__list nav-list">
        <li className="nav-list__item">
          <Link to="/" className={`nav-list__link ${isActiveLink('/') ? 'active-link' : ''}`}>Главная</Link>
        </li>
        <li className="nav-list__item">
          <Link to="/information" className={`nav-list__link ${isActiveLink('/information') ? 'active-link' : ''}`}>Информация</Link>
        </li>
        <li className="nav-list__item">
          Загрузка...
        </li>
      </ul>
    </nav>
  }

  return (
    <nav className="header__nav nav">
      <ul className="nav__list nav-list">
        <li className="nav-list__item">
          <Link to="/" className={`nav-list__link ${isActiveLink('/') ? 'active-link' : ''}`}>Главная</Link>
        </li>
        <li className="nav-list__item">
          <Link to="/information" className={`nav-list__link ${isActiveLink('/information') ? 'active-link' : ''}`}>Информация</Link>
        </li>

        {/* Условный рендеринг для авторизованных/неавторизованных пользователей */}

        {isAuthenticated ? (
          <>
            {/* Личный кабинет для авторизованных пользователей */}

            <li className="nav-list__item">
              <Link to="/account" className={`nav-list__link ${isActiveLink('/account') ? 'active-link' : ''}`}>Личный кабинет - {user?.email}</Link>
            </li>

            {/* Кнопка выхода */}

            <li className="nav-list__item">
              <button className="nav-list__btn" onClick={handleLogout}>Выйти</button>
            </li>
          </>) : (

          /* Ссылка на вход для неавторизованных пользователей */

          <li className="nav-list__item">
            <Link to="/account" className={`nav-list__link ${isActiveLink('/account') ? 'active-link' : ''} auth-link`}>Личный кабинет</Link>
          </li>
        )}
      </ul>
    </nav>
  )
};

export default Nav;
