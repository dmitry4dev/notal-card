import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header/Header';
import MainPage from './pages/MainPage/MainPage';
import Footer from './components/Footer/Footer';
import './App.css'
import PersonalAccount from './pages/PersonalAccount/PersonalAccount';

// Создание клиента React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 минут
    },
  },
});

/**
 * Главный компонент приложения
 * Оборачивает все приложение в провайдеры для:
 * - Кэширования и состояния запросов (React Query)
 * - Глобального состояния аутентификации (AuthContext)
 * - Маршрутизации (React Router)
 */

function App() {

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="app">
            {/* Header отображается на всех страницах */}
            <Header />
            <Routes>
              <Route path='/' element={<MainPage />} />
              {/* Личный кабинет */}
              <Route path='/account' element={<PersonalAccount />} />
            </Routes>
            {/* Footer отображается на всех страницах */}
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
