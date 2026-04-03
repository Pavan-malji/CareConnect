import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, User } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [activeHash, setActiveHash] = useState(location.hash);

  useEffect(() => {
    setActiveHash(location.hash);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleHomeClick = () => {
    if (location.pathname === '/' && location.hash !== '') {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (location.pathname === '/' && location.hash === '') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav className="fixed top-0 w-full z-50 glass-nav shadow-sm dark:shadow-none bg-surface transition-all duration-300">
      <div className="flex justify-between items-center px-6 md:px-12 py-5 max-w-[1400px] mx-auto font-['Public_Sans'] text-base tracking-tight">
        <Link to="/" onClick={handleHomeClick} className="flex items-center gap-3 text-3xl font-extrabold text-[#074469] dark:text-[#97ccf4] tracking-tighter">
          <img src="/logo.png" alt="CareConnect Logo" className="w-10 h-10 object-contain rounded-full shadow-sm bg-white border-2 border-primary" />
          <span>CareConnect</span>
        </Link>
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" onClick={handleHomeClick} className={`pb-1 transition-all duration-300 ease-in-out ${location.pathname === '/' && !activeHash ? 'text-[#074469] dark:text-[#97ccf4] border-b-2 border-primary font-bold' : 'text-[#191c1e]/70 hover:text-[#074469]'}`}>
            Home
          </Link>
          <a className={`pb-1 transition-all duration-300 ease-in-out ${activeHash === '#how-it-works' ? 'text-[#074469] dark:text-[#97ccf4] border-b-2 border-primary font-bold' : 'text-[#191c1e]/70 hover:text-[#074469]'}`} href="/#how-it-works">How It Works</a>
          <a className={`pb-1 transition-all duration-300 ease-in-out ${activeHash === '#features' ? 'text-[#074469] dark:text-[#97ccf4] border-b-2 border-primary font-bold' : 'text-[#191c1e]/70 hover:text-[#074469]'}`} href="/#features">Features</a>
          <a className={`pb-1 transition-all duration-300 ease-in-out ${activeHash === '#impact' ? 'text-[#074469] dark:text-[#97ccf4] border-b-2 border-primary font-bold' : 'text-[#191c1e]/70 hover:text-[#074469]'}`} href="/#impact">Impact</a>
        </div>
        <div className="flex items-center gap-4">
          {!user ? (
            <>
              <Link to="/login" className="text-[#074469] text-base font-semibold active:scale-95 transition-transform px-6 py-2.5">
                Login
              </Link>
              <Link to="/register" className="bg-primary text-on-primary text-base px-8 py-2.5 rounded-full font-semibold active:scale-95 transition-transform hover:bg-primary-container">
                Register
              </Link>
            </>
          ) : (
            <>
              <span className="flex items-center gap-2 font-medium text-on-surface-variant mr-4">
                <User size={16} /> Hello, {user.name} 
              </span>
              {user.role === 'requester' && (
                <Link to="/requester" className="text-[#074469] font-semibold hover:underline mr-2">Dashboard</Link>
              )}
              {user.role === 'volunteer' && (
                <Link to="/volunteer" className="text-[#074469] font-semibold hover:underline mr-2">Dashboard</Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className="text-[#2c694f] font-semibold hover:underline mr-2 bg-[#e7f7ed] px-3 py-1 rounded-full text-sm">Admin Console</Link>
              )}
              <button onClick={handleLogout} className="text-error font-semibold flex items-center px-4 py-2 active:scale-95 transition-transform hover:bg-error-container rounded-full">
                <LogOut size={16} className="mr-1" /> Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
