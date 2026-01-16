// src/contexts/ThemeContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import getCookie from '../component/GetCookie/index';
import axios from 'axios';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [loading, setLoading] = useState(true);

  // Lấy theme từ localStorage hoặc system preference
  const getInitialTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    
    // Detect system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  };

  // Load theme khi component mount
  useEffect(() => {
    const loadTheme = async () => {
      const token = getCookie('tokenUser');
      
      if (token) {
        try {
          // Lấy thông tin user từ API
          const response = await axios.post('http://localhost:5000/api/user', {
            tokenUser: token,
          });
          
          if (response.data.code === 200 && response.data.data?.data?.theme) {
            const userTheme = response.data.data.data.theme;
            setTheme(userTheme);
            localStorage.setItem('theme', userTheme);
            document.documentElement.setAttribute('data-theme', userTheme);
          } else {
            // Nếu user không có theme, dùng theme mặc định
            const initialTheme = getInitialTheme();
            setTheme(initialTheme);
            document.documentElement.setAttribute('data-theme', initialTheme);
          }
        } catch (error) {
          console.error('Error loading theme:', error);
          const initialTheme = getInitialTheme();
          setTheme(initialTheme);
          document.documentElement.setAttribute('data-theme', initialTheme);
        }
      } else {
        // Không có token, dùng theme từ localStorage hoặc system
        const initialTheme = getInitialTheme();
        setTheme(initialTheme);
        document.documentElement.setAttribute('data-theme', initialTheme);
      }
      
      setLoading(false);
    };

    loadTheme();
  }, []);

  // Update theme
  const updateTheme = async (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);

    // Update theme to database if user is logged in
    const token = getCookie('tokenUser');
    if (token) {
      try {
        await axios.patch('http://localhost:5000/api/user/update-theme', {
          theme: newTheme
        }, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      } catch (error) {
        console.error('Error updating theme:', error);
      }
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    updateTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme: updateTheme, toggleTheme, loading }}>
      {children}
    </ThemeContext.Provider>
  );
};