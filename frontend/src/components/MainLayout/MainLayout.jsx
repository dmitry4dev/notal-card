import React from 'react';

/**
 * Главный layout компонент
 * Отображает случайный текст и изображение
 * Используется на главной странице
 */
const MainLayout = () => {
  // Случайные данные для демонстрации
  const randomTexts = [
    "DeepDev использует современный стек технологий: React 18 для фронтенда, Node.js с Express для бэкенда, и MySQL для надежного хранения данных. Наша архитектура построена с учетом лучших практик разработки.",
    "Мы реализовали полную систему аутентификации с JWT токенами, защитой маршрутов и валидацией данных. Каждый запрос тщательно проверяется на стороне сервера для обеспечения максимальной безопасности.",
    "Платформа поддерживает различные статусы пользователей - от стандартного до премиум. В будущем мы планируем добавить больше функций для пользователей с премиум статусом."
  ];

  // const randomImages = [
  //   "https://via.placeholder.com/600x400/3498db/ffffff?text=DeepDev+Platform",
  //   "https://via.placeholder.com/600x400/2ecc71/ffffff?text=React+Development",
  //   "https://via.placeholder.com/600x400/e74c3c/ffffff?text=Node.js+Backend"
  // ];

  // Выбор случайного текста и изображения
  const randomText = randomTexts[Math.floor(Math.random() * randomTexts.length)];
  // const randomImage = randomImages[Math.floor(Math.random() * randomImages.length)];

  return (
    <section className="section">
      <div className="container">
        {/* Текстовый контент */}
        <div className="text-container">
          <h3 className="title">Технологический стек</h3>
          <ul className="section__list section-list">
            <li className="section-list__item">⚛️ React 18 с Hooks и Context API</li>
            <li className="section-list__item">🔄 React Query для управления состоянием</li>
            <li className="section-list__item">🛣️ React Router для навигации</li>
            <li className="section-list__item">⚡ Node.js с Express.js</li>
            <li className="section-list__item">🗄️ MySQL с пулом соединений</li>
            <li className="section-list__item">🔐 JWT аутентификация</li>
          </ul>
          <p className="text">
            {randomText}
          </p>
        </div>
        {/* Изображение */}
        {/* <div className="image-container">
          <img src={randomImage} alt="DeepDev Platform" className="image" />
        </div> */}
      </div>
    </section>
  );
};

export default MainLayout;
