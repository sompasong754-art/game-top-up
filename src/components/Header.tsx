import { Gamepad2, User, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export default function Header({ onNavigate, currentPage }: HeaderProps) {
  const { user, isAdmin, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
  };

  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
          >
            <Gamepad2 className="w-8 h-8" />
            <span className="text-base font-bold">GameTopUp</span>
          </button>

          <nav className="flex items-center space-x-6">
            <button
              onClick={() => onNavigate('home')}
              className={`hover:text-blue-200 transition-colors ${
                currentPage === 'home' ? 'font-semibold' : ''
              }`}
            >
              Home
            </button>

            {isAdmin && (
              <button
                onClick={() => onNavigate('admin')}
                className={`hover:text-blue-200 transition-colors flex items-center space-x-1 ${
                  currentPage === 'admin' ? 'font-semibold' : ''
                }`}
              >
                <User className="w-4 h-4" />
                <span>Admin</span>
              </button>
            )}

            {!isAdmin && !user && (
              <button
                onClick={() => onNavigate('admin-login')}
                className="hover:text-blue-200 transition-colors flex items-center space-x-1"
              >
                <User className="w-4 h-4" />
                <span>Admin</span>
              </button>
            )}

            {user && (
              <button
                onClick={handleSignOut}
                className="hover:text-blue-200 transition-colors flex items-center space-x-1"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
