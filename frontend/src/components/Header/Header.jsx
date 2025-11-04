import { Link } from 'react-router-dom';
import Nav from '../Nav/Nav';
import './Header.css'

/**
 * Компонент шапки сайта
 * Содержит логотип и навигационное меню
 * Отображает разные ссылки в зависимости от статуса аутентификации
 */

const Header = () => {

   return (
    <header className="header">
      <div className="header__logo">
        <Link className="header__link" to="/">
          DeepDev
        </Link>
      </div>
      <Nav />
    </header>
   )
};

export default Header;
