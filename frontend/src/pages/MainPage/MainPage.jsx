import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import MainLayout from '../../components/MainLayout/MainLayout';

/**
* Главная страница сайта DeepDev
* Содержит приветствие, основные разделы и призывы к действию
* Включает в себя MainLayout и добавляет дополнительный контент
*/

const MainPage = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <main className="main">
      <section className="hero">
        <div className="container">
          <h1 className="hero__title">Добро пожаловать в DeepDev</h1>
          <p className="hero__subtxt">
            Современная платформа для разработчиков, предлагающая мощные инструменты
            для создания веб-приложений следующего поколения
          </p>

          {/* Призывы к действию */}

          <div className="hero-links">
            {!isAuthenticated ? (
              <>
                <Link to="/account" className="hero-links__link-primary">Начать работу</Link>
                <Link to="/information" className="hero-links__link-secondary">Узнать больше</Link>
              </>
            ) : (
              <>
                <p className="hero-links__text">Рады снова видеть вас, <strong>{user?.email}</strong>!</p>
                <Link to="/account" className="hero-links__link-primary">Личный кабинет</Link>
                <Link to="/information" className="hero-links__link-secondary">Дополнительная информация</Link>
              </>
            )}
          </div>
        </div>
        <div className="hero-graphic">
          <div className="hero-graphic__code">
            <pre className="code">
              {`// DeepDev Platform
            function createApp() {
              return {
                frontend: "React",
                backend: "Node.js",
                database: "MySQL",
                features: ["Auth", "API", "Dashboard"]
              };
            }`}
            </pre>
          </div>
        </div>
      </section>
      <section className="features">
        <div className="container">
          <h2 className="features__title">
            Наши возможности
          </h2>
          <ul className="features__list features-list">
            <li className="features-list__card feature-card">
              <div className="feature-card__icon">⚛️</div>
              <h3 className="feature-card__title">Modern React</h3>
              <p className="feature-card__text">
                Используем последние версии React с хуками, Context API
                и React Query для оптимальной производительности
              </p>
            </li>
            <li className="features-list__card feature-card">
              <div className="feature-card__icon">🔐</div>
              <h3 className="feature-card__title">Безопасная аутентификация</h3>
              <p className="feature-card__text">
                JWT токены, хеширование паролей и защищенные маршруты
                для вашей безопасности
              </p>
            </li>
            <li className="features-list__card feature-card">
              <div className="feature-card__icon">🚀</div>
              <h3 className="feature-card__title">Высокая производительность</h3>
              <p className="feature-card__text">
                Оптимизированная архитектура приложения с кэшированием
                и эффективной работой с API
              </p>
            </li>
            <li className="features-list__card feature-card">
              <div className="feature-card__icon">📱</div>
              <h3 className="feature-card__title">Адаптивный дизайн</h3>
              <p className="feature-card__text">
                Полная адаптивность для всех устройств - от десктопов
                до мобильных телефонов
              </p>
            </li>
          </ul>
        </div>
      </section>
      <section className="notal">
        <h2 className="notal__title">Астрологическая хрень</h2>
        <MainLayout />
      </section>
      <section className="stats">
        <div className="container">
          <h2 className="stats__title">
            Статистика
          </h2>
          <ul className="stats__list stats-list">
            <li className="stats-list__item">
              <p className="stats-list__text">100%</p>
              <p className="stats-list__text">Безопасность</p>
            </li>
            <li className="stats-list__item">
              <p className="stats-list__text">24/7</p>
              <p className="stats-list__text">Доступность</p>
            </li>
            <li className="stats-list__item">
              <p className="stats-list__text">99.9%</p>
              <p className="stats-list__text">Uptime</p>
            </li>
            <li className="stats-list__item">
              <p className="stats-list__text">500+</p>
              <p className="stats-list__text">Пользователей</p>
            </li>
          </ul>
        </div>
      </section>
    </main>
  )
};

export default MainPage;
