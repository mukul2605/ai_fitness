import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-800 text-white shadow-lg border-b border-gray-700">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="text-xl font-bold flex items-center space-x-2">
            <span className="text-2xl">💪</span>
            <span>FitNutrition AI</span>
          </Link>
          
          <div className="flex gap-6 items-center">
            <Link to="/dashboard" className="hover:text-blue-400 transition-colors">
              Dashboard
            </Link>
            <Link to="/chat" className="hover:text-blue-400 transition-colors">
              AI Coach
            </Link>
            <Link to="/profile" className="hover:text-blue-400 transition-colors">
              Profile
            </Link>
            <button 
              onClick={handleLogout} 
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
