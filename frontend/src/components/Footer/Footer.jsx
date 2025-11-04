import './Footer.css';

/**
 * Компонент подвала сайта
 * Отображает информацию об авторских правах
 * Простой статический компонент
 */
const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <span className="copyright">Copyright 2025</span>
      </div>
    </footer>
  );
};


export default Footer;
