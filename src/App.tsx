import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import TopUpPage from './pages/TopUpPage';
import PaymentPage from './pages/PaymentPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboard from './pages/AdminDashboard';

type Page = 'home' | 'topup' | 'payment' | 'success' | 'admin-login' | 'admin';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedGame, setSelectedGame] = useState<string>('');
  const [currentOrderId, setCurrentOrderId] = useState<string>('');

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
  };

  const handleSelectGame = (gameSlug: string) => {
    setSelectedGame(gameSlug);
    setCurrentPage('topup');
  };

  const handleProceedToPayment = (orderId: string) => {
    setCurrentOrderId(orderId);
    setCurrentPage('payment');
  };

  const handlePaymentComplete = () => {
    setCurrentPage('success');
  };

  const handleBackToHome = () => {
    setCurrentPage('home');
    setSelectedGame('');
    setCurrentOrderId('');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onSelectGame={handleSelectGame} />;
      case 'topup':
        return (
          <TopUpPage
            gameSlug={selectedGame}
            onBack={handleBackToHome}
            onProceedToPayment={handleProceedToPayment}
          />
        );
      case 'payment':
        return (
          <PaymentPage
            orderId={currentOrderId}
            onComplete={handlePaymentComplete}
          />
        );
      case 'success':
        return <PaymentSuccessPage onBackToHome={handleBackToHome} />;
      case 'admin-login':
        return (
          <AdminLoginPage
            onLoginSuccess={() => handleNavigate('admin')}
            onBack={handleBackToHome}
          />
        );
      case 'admin':
        return <AdminDashboard onNavigate={handleNavigate} />;
      default:
        return <HomePage onSelectGame={handleSelectGame} />;
    }
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        {currentPage !== 'admin-login' && (
          <Header onNavigate={handleNavigate} currentPage={currentPage} />
        )}
        {renderPage()}
      </div>
    </AuthProvider>
  );
}

export default App;
