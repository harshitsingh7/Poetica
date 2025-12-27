
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Typewriter from './components/Typewriter';
import Library from './components/Library';
import Salon from './components/Salon';
import Footer from './components/Footer';
import Login from './components/Login';
import Signup from './components/Signup';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';

const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col transition-colors duration-500">
          <Navbar toggleDarkMode={toggleDarkMode} isDarkMode={isDarkMode} />
          
          <main className="flex-grow pt-20">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/library" element={<Library />} />
              <Route path="/salon" element={<Salon />} />
              <Route 
                path="/typewriter" 
                element={
                  <ProtectedRoute>
                    <Typewriter />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>

          <Footer />

          <button 
            onClick={toggleDarkMode}
            className="fixed bottom-6 right-6 z-50 p-4 bg-primary text-white rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center"
            aria-label="Toggle Dark Mode"
          >
            <span className="material-icons">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
          </button>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
