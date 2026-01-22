import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Compass, Home, Heart, Calendar, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Couple } from '@/types';
import { Button } from '@/components/ui/button';

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, clearAuth } = useAuthStore();

  // Couple is now optional - only needed for legacy deck flow
  const { data: couple } = useQuery({
    queryKey: ['my-couple'],
    queryFn: async () => {
      const response = await api.get<Couple>('/couples/my-couple');
      return response.data;
    },
  });

  const handleLogout = () => {
    clearAuth();
    navigate('/auth');
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            {/* Logo */}
            <Link to="/app/home" className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              <Compass className="w-5 h-5 sm:w-6 sm:h-6 text-rose-500" />
              <span className="font-heading font-semibold text-base sm:text-xl">
                Love<span className="hidden sm:inline"> Compass</span>
              </span>
            </Link>

            {/* Navigation Links */}
            <div className="flex items-center gap-1 sm:gap-2">
              <Link to="/app/home">
                <Button 
                  variant={isActive('/app/home') ? 'default' : 'ghost'} 
                  size="sm"
                  className="h-8 sm:h-9 px-2 sm:px-3"
                  title="Journeys"
                >
                  <Home className="w-4 h-4" />
                  <span className="ml-2 hidden sm:inline">Journeys</span>
                </Button>
              </Link>
              
              {couple && couple.members.length === 2 && (
                <>
                  <Link to="/app/categories">
                    <Button 
                      variant={isActive('/app/categories') || isActive('/app/decks') ? 'default' : 'ghost'} 
                      size="sm"
                      className="h-8 sm:h-9 px-2 sm:px-3"
                      title="Decks"
                    >
                      <Heart className="w-4 h-4" />
                      <span className="ml-2 hidden sm:inline">Decks</span>
                    </Button>
                  </Link>
                  <Link to="/app/date-night">
                    <Button 
                      variant={isActive('/app/date-night') ? 'default' : 'ghost'} 
                      size="sm"
                      className="h-8 sm:h-9 px-2 sm:px-3"
                      title="Dates"
                    >
                      <Calendar className="w-4 h-4" />
                      <span className="ml-2 hidden sm:inline">Dates</span>
                    </Button>
                  </Link>
                </>
              )}

              {/* User Menu */}
              {user && (
                <div className="flex items-center gap-1 sm:gap-2 ml-2 sm:ml-4 pl-2 sm:pl-4 border-l">
                  <span className="text-xs sm:text-sm text-gray-600 hidden md:inline max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleLogout}
                    className="h-8 sm:h-9 px-2 sm:px-3"
                    title={`Logout (${user.name})`}
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
