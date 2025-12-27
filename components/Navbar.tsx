
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  toggleDarkMode: () => void;
  isDarkMode: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ toggleDarkMode, isDarkMode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const navLinks = [
    { name: 'The Library', path: '/library' },
    { name: 'The Salon', path: '/salon' },
    { name: 'Typewriter', path: '/typewriter' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed w-full z-40 top-0 left-0 py-6 px-8 flex justify-between items-center backdrop-blur-md bg-background-light/80 dark:bg-background-dark/80 border-b border-primary/10">
      <Link to="/" className="flex items-center space-x-2">
        <span className="material-icons text-primary text-3xl">history_edu</span>
        <span className="font-display font-bold text-xl tracking-widest text-primary dark:text-gray-200 uppercase">Poetica</span>
      </Link>
      
      <div className="hidden md:flex space-x-12 text-lg font-body italic">
        {navLinks.map((link) => (
          <Link 
            key={link.path}
            to={link.path} 
            className={`hover:text-primary transition-colors relative group ${
              location.pathname === link.path ? 'text-primary' : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            {link.name}
            <span className={`absolute -bottom-1 left-0 w-full h-px bg-primary scale-x-0 group-hover:scale-x-100 transition-transform ${
              location.pathname === link.path ? 'scale-x-100' : ''
            }`}></span>
          </Link>
        ))}
      </div>

      <div className="flex items-center space-x-6">
        {isAuthenticated ? (
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              {user?.role === 'writer' && user.profilePic && (
                <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20 bg-gray-200">
                  <img src={user.profilePic} alt="Me" className="w-full h-full object-cover grayscale" />
                </div>
              )}
              <span className="font-serif italic text-gray-500 hidden sm:inline">{user?.penName}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="text-[10px] font-display tracking-widest text-primary hover:opacity-70 border border-primary/20 px-3 py-1.5 uppercase"
            >
              Exit
            </button>
          </div>
        ) : (
          <Link 
            to="/login"
            className="bg-primary text-white px-6 py-2 font-display text-sm tracking-widest hover:bg-opacity-90 transition-all border border-transparent hover:border-primary/20 hover:scale-105"
          >
            JOIN SOCIETY
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
