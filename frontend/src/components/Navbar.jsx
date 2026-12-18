import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRef, useEffect } from 'react';
import gsap from 'gsap';

// 9. Magnetic Navigation Links
const MagneticLink = ({ children, to, className }) => {
  const linkRef = useRef(null);

  useEffect(() => {
    const link = linkRef.current;
    if (!link) return;

    const handleMouseMove = (e) => {
      const rect = link.getBoundingClientRect();
      const x = e.clientX - (rect.left + rect.width / 2);
      const y = e.clientY - (rect.top + rect.height / 2);
      
      // If within 30px, snap
      if (Math.abs(x) < 40 && Math.abs(y) < 40) {
        gsap.to(link, { x: x * 0.4, y: y * 0.4, duration: 0.3, ease: 'power2.out' });
      } else {
        gsap.to(link, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
      }
    };

    const handleMouseLeave = () => {
      gsap.to(link, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    };

    window.addEventListener('mousemove', handleMouseMove);
    link.addEventListener('mouseleave', handleMouseLeave);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      link.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <Link ref={linkRef} to={to} className={`inline-block ${className}`}>
      {children}
    </Link>
  );
};

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="fixed top-0 w-full z-50 bg-slate-950/40 backdrop-blur-xl border-b border-white/10 h-20">
      <div className="flex justify-between items-center px-8 h-full max-w-container-max mx-auto">
        <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent font-h1 tracking-tight">
          StellarVoyage
        </Link>
        <nav className="hidden md:flex items-center gap-8 font-h3 text-sm tracking-tight">
          <MagneticLink to="/" className="text-white/70 hover:text-cyan-300 transition-colors duration-300 px-2 py-1">Home</MagneticLink>
          <MagneticLink to="/planner" className="text-white/70 hover:text-cyan-300 transition-colors duration-300 px-2 py-1">Planner</MagneticLink>
          <MagneticLink to="/tours" className="text-white/70 hover:text-cyan-300 transition-colors duration-300 px-2 py-1">Tours</MagneticLink>
          <MagneticLink to="/dashboard" className="text-white/70 hover:text-cyan-300 transition-colors duration-300 px-2 py-1">Dashboard</MagneticLink>
        </nav>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-white/70 text-sm hidden md:block">Welcome, {user.username}</span>
              <button onClick={logout} className="text-red-400 hover:text-red-300 transition-all font-h3 text-sm px-4 py-2 border border-red-500/20 rounded-full">
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-white/70 hover:text-white transition-all font-h3 text-sm tracking-tight px-4 py-2">
                Log In
              </Link>
              <Link to="/signup" className="bg-gradient-to-r from-cyan-400 to-purple-500 text-on-primary-fixed px-6 py-2.5 rounded-full font-bold hover:shadow-[0_0_15px_rgba(0,242,255,0.5)] transition-all font-h3 text-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
