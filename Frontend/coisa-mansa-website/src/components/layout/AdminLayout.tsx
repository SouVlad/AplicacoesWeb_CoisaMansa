import React from 'react';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Camera, 
  Package, 
  Newspaper,
  Users,
  Settings,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import clsx from 'clsx';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const adminNavigation = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Agenda', href: '/admin/agenda', icon: Calendar },
  { label: 'Galeria', href: '/admin/galeria', icon: Camera },
  { label: 'Merch', href: '/admin/merch', icon: Package },
  { label: 'Notícias', href: '/admin/noticias', icon: Newspaper },
  { label: 'Utilizadores', href: '/admin/utilizadores', icon: Users },
  { label: 'Configurações', href: '/admin/configuracoes', icon: Settings },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const location = useLocation();
  const { user } = useAuth();

  // Verificar se o utilizador é admin ou owner
  if (!user || (user.role !== 'ADMIN' && user.role !== 'OWNER')) {
    return <Navigate to="/login" replace />;
  }

  const isActive = (href: string) => {
    if (href === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-coisa-gray/10">
      {/* Sidebar */}
      <aside className="fixed top-0 left-0 h-full w-64 bg-coisa-black border-r border-coisa-accent/20 z-40">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-coisa-accent/20">
            <Link to="/" className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 bg-coisa-white rounded-full flex items-center justify-center overflow-hidden">
                <img 
                  src="/logo.png" 
                  alt="Coisa Mansa" 
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-coisa-white font-bold text-lg">Coisa Mansa</span>
            </Link>
            <p className="text-coisa-gray text-sm mt-2">Painel de Administração</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {adminNavigation.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={clsx(
                  'flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200',
                  isActive(item.href)
                    ? 'bg-coisa-accent text-white'
                    : 'text-coisa-gray hover:bg-coisa-accent/10 hover:text-coisa-accent'
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-coisa-accent/20">
            <Link
              to="/"
              className="flex items-center space-x-3 px-4 py-3 text-coisa-gray hover:text-coisa-accent transition-colors duration-200"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Voltar ao Site</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="ml-64">
        {/* Top Bar */}
        <header className="bg-white border-b border-coisa-gray/30 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-coisa-black">
                {adminNavigation.find(item => isActive(item.href))?.label || 'Admin'}
              </h1>
              <p className="text-coisa-black/60 text-sm mt-1">
                Bem-vindo, {user?.username}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 bg-coisa-accent/10 text-coisa-accent rounded-full text-sm font-medium">
                {user?.role}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
};
