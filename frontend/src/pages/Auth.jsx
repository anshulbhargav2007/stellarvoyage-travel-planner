import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

// Unsplash Images for the "Pan-and-Scan"
const IMG_LOGIN = "https://images.unsplash.com/photo-1531366936337-77eb9a06ab9d?q=80&w=2000&auto=format&fit=crop"; // Swiss Alps
const IMG_SIGNUP = "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=2000&auto=format&fit=crop"; // Tokyo

// Horizon Image for Button
const IMG_HORIZON = "https://images.unsplash.com/photo-1495344517868-8ebaf0a2044e?q=80&w=800&auto=format&fit=crop"; 

// Quotes
const QUOTES = [
  "The journey of a thousand miles begins with a single step.",
  "To travel is to discover that everyone is wrong about other countries.",
  "Not all those who wander are lost.",
  "The world is a book, and those who do not travel read only a page."
];

// Floating Focus Input Component
const AnimatedInput = ({ label, type, value, onChange, placeholder, isRequired, delayStagger }) => {
  const containerRef = useRef(null);
  const lineRef = useRef(null);
  const iconRef = useRef(null);
  const labelRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);

  useGSAP(() => {
    // Initial entrance materialization
    if (containerRef.current) {
      gsap.fromTo(containerRef.current,
        { opacity: 0, x: 30 },
        { opacity: 1, x: 0, duration: 0.8, delay: delayStagger, ease: "power3.out" }
      );
    }
  }, []);

  useEffect(() => {
    if (!lineRef.current || !iconRef.current || !labelRef.current) return;

    if (isFocused) {
      gsap.to(lineRef.current, { width: '100%', duration: 0.4, ease: "power2.out", backgroundColor: '#22d3ee' }); // cyan-400
      gsap.fromTo(iconRef.current, 
        { x: -20, left: 0, opacity: 0 }, 
        { left: '100%', opacity: 0, duration: 1.2, ease: "power2.inOut", keyframes: { "0%": { opacity: 0 }, "20%": { opacity: 1 }, "80%": { opacity: 1 }, "100%": { opacity: 0 } } }
      );
      // Split text bounce (simulated with standard transform)
      gsap.to(labelRef.current, { y: -5, color: '#22d3ee', duration: 0.2, ease: "back.out(1.7)" });
    } else {
      gsap.to(lineRef.current, { width: '100%', duration: 0.4, ease: "power2.out", backgroundColor: 'rgba(255,255,255,0.2)' });
      gsap.to(iconRef.current, { opacity: 0, duration: 0.2 });
      gsap.to(labelRef.current, { y: 0, color: 'rgba(255,255,255,0.6)', duration: 0.2 });
    }
  }, [isFocused]);

  return (
    <div ref={containerRef} className="relative mb-8 w-full group">
      <label ref={labelRef} className="block text-xs uppercase tracking-widest text-white/60 mb-2 transition-colors">
        {label}
      </label>
      <input
        type={type}
        required={isRequired}
        value={value}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        className="w-full bg-transparent border-none text-white text-lg py-2 focus:outline-none focus:ring-0 placeholder-white/20"
      />
      {/* Editorial Bottom Line */}
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-white/10 overflow-hidden">
        <div ref={lineRef} className="h-full w-0 bg-cyan-400" />
      </div>
      {/* Floating Icon */}
      <div className="absolute bottom-1 left-0 w-full pointer-events-none overflow-hidden">
        <span ref={iconRef} className="material-symbols-outlined text-cyan-400 text-sm opacity-0 block">
          flight_takeoff
        </span>
      </div>
    </div>
  );
};

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [quote] = useState(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  // Refs for GSAP
  const containerRef = useRef(null);
  const bgImageRef = useRef(null);
  const quoteRef = useRef(null);
  const formHeaderRef = useRef(null);
  const submitBtnRef = useRef(null);
  const btnHoverBgRef = useRef(null);
  const btnTextRef = useRef(null);

  // 1. Staggered Materialization
  useGSAP(() => {
    // Fade in bg
    if (bgImageRef.current) {
      gsap.fromTo(bgImageRef.current, { opacity: 0, scale: 1.1 }, { opacity: 0.6, scale: 1, duration: 2, ease: "power3.out" });
    }
    
    // Form header
    if (formHeaderRef.current) {
      gsap.fromTo(formHeaderRef.current, 
        { opacity: 0, y: -20 }, 
        { opacity: 1, y: 0, duration: 1, delay: 0.2, ease: "power3.out" }
      );
    }
    
    // Quote
    if (quoteRef.current) {
      gsap.fromTo(quoteRef.current,
        { opacity: 0, filter: "blur(10px)" },
        { opacity: 1, filter: "blur(0px)", duration: 1.5, delay: 0.5, ease: "power2.out" }
      );
    }
  }, []);

  // 2. Pan-and-Scan Background Transition
  useEffect(() => {
    if (bgImageRef.current) {
      gsap.to(bgImageRef.current, {
        xPercent: isLogin ? 0 : -20, // Slide 20% to the left for signup
        duration: 1.5,
        ease: "expo.inOut"
      });
    }
  }, [isLogin]);

  // 3. Dynamic Quote 3D Tilt
  const handleMouseMove = (e) => {
    if (!quoteRef.current) return;
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    
    // Calculate position from center (-1 to 1)
    const xPos = (clientX / innerWidth - 0.5) * 2;
    const yPos = (clientY / innerHeight - 0.5) * 2;

    gsap.to(quoteRef.current, {
      rotationY: xPos * 10,
      rotationX: -yPos * 10,
      transformPerspective: 900,
      ease: "power2.out",
      duration: 0.5
    });
  };

  // 4. Submit Button Hover (The Horizon)
  const handleBtnHover = (isHovering) => {
    if (isLoading || !btnHoverBgRef.current || !btnTextRef.current) return;
    if (isHovering) {
      gsap.to(btnHoverBgRef.current, { opacity: 1, scale: 1, duration: 0.4, ease: "power2.out" });
      gsap.to(btnTextRef.current, { color: '#ffffff', textShadow: '0px 2px 10px rgba(0,0,0,0.5)', duration: 0.2 });
    } else {
      gsap.to(btnHoverBgRef.current, { opacity: 0, scale: 1.2, duration: 0.4, ease: "power2.out" });
      gsap.to(btnTextRef.current, { color: '#ffffff', textShadow: 'none', duration: 0.2 });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Button collapse animation
    if (submitBtnRef.current && btnTextRef.current) {
      gsap.to(submitBtnRef.current, { width: '50px', borderRadius: '50%', duration: 0.4, ease: "power3.inOut" });
      gsap.to(btnTextRef.current, { opacity: 0, duration: 0.2 });
    }

    const endpoint = isLogin ? '/auth/login' : '/auth/register';
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isLogin ? { email: formData.email, password: formData.password } : formData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        login(data.user, data.token);
        // Small delay to show the "success" loading spin
        setTimeout(() => navigate('/planner'), 800);
      } else {
        // Reset button
        gsap.to(submitBtnRef.current, { width: '100%', borderRadius: '12px', duration: 0.4, ease: "power3.out" });
        gsap.to(btnTextRef.current, { opacity: 1, duration: 0.2, delay: 0.2 });
        setError(data.message || 'Authentication failed');
        setIsLoading(false);
      }
    } catch (err) {
      // Reset button
      gsap.to(submitBtnRef.current, { width: '100%', borderRadius: '12px', duration: 0.4, ease: "power3.out" });
      gsap.to(btnTextRef.current, { opacity: 1, duration: 0.2, delay: 0.2 });
      setError('Server error. Please try again later.');
      setIsLoading(false);
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="min-h-screen w-full flex bg-slate-950 overflow-hidden relative"
      onMouseMove={handleMouseMove}
    >
      {/* Pan-and-Scan Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div 
          ref={bgImageRef}
          className="absolute h-full w-[150%] flex transition-all duration-1000"
        >
          <img src={IMG_LOGIN} alt="Alps" className="w-1/2 h-full object-cover object-center grayscale-[20%]" />
          <img src={IMG_SIGNUP} alt="Tokyo" className="w-1/2 h-full object-cover object-center grayscale-[20%]" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent lg:w-3/4"></div>
      </div>

      {/* Main Content Layout */}
      <div className="relative z-10 w-full max-w-container-max mx-auto flex flex-col lg:flex-row h-screen pt-20">
        
        {/* Dynamic Quote Sidebar (60%) */}
        <div className="hidden lg:flex w-[60%] flex-col justify-center px-16 xl:px-24">
          <div ref={quoteRef} className="max-w-xl">
            <span className="material-symbols-outlined text-4xl text-cyan-400/50 mb-6 block">format_quote</span>
            <h2 className="font-h1 text-4xl xl:text-6xl leading-tight text-white mb-6" style={{textShadow: "0 10px 30px rgba(0,0,0,0.8)"}}>
              {quote}
            </h2>
            <div className="w-12 h-1 bg-cyan-400 mb-4 rounded-full"></div>
            <p className="font-h3 text-white/60 tracking-widest uppercase text-sm">Traveler's Log</p>
          </div>
        </div>

        {/* Auth Form Container (40%) */}
        <div className="w-full lg:w-[40%] h-full flex items-center justify-center px-8 sm:px-16 lg:px-12 xl:px-20 bg-slate-950/40 backdrop-blur-md border-l border-white/5">
          <div className="w-full max-w-sm">
            
            <div ref={formHeaderRef} className="mb-12">
              <h1 className="font-h1 text-h2 text-white mb-2">
                {isLogin ? 'Welcome Back.' : 'Begin Journey.'}
              </h1>
              <p className="text-on-surface-variant font-h3">
                {isLogin ? 'Enter your credentials to continue.' : 'Create an account to unlock the world.'}
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border-l-2 border-red-500 text-red-300 p-3 text-sm mb-8 animate-in fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <AnimatedInput 
                  label="Username" 
                  type="text" 
                  value={formData.username} 
                  onChange={e => setFormData({...formData, username: e.target.value})} 
                  placeholder="Explorer123" 
                  isRequired={true}
                  delayStagger={0.4}
                />
              )}
              
              <AnimatedInput 
                label="Email" 
                type="email" 
                value={formData.email} 
                onChange={e => setFormData({...formData, email: e.target.value})} 
                placeholder="you@example.com" 
                isRequired={true}
                delayStagger={0.5}
              />

              <AnimatedInput 
                label="Password" 
                type="password" 
                value={formData.password} 
                onChange={e => setFormData({...formData, password: e.target.value})} 
                placeholder="••••••••" 
                isRequired={true}
                delayStagger={0.6}
              />

              <div className="mt-12 flex items-center justify-center">
                <button 
                  ref={submitBtnRef}
                  type="submit" 
                  disabled={isLoading}
                  onMouseEnter={() => handleBtnHover(true)}
                  onMouseLeave={() => handleBtnHover(false)}
                  className="relative w-full h-[50px] bg-white/5 border border-white/10 rounded-xl overflow-hidden flex items-center justify-center group"
                >
                  {/* Horizon Hover Image */}
                  <div 
                    ref={btnHoverBgRef}
                    className="absolute inset-0 opacity-0 scale-125 transition-transform"
                    style={{
                      backgroundImage: `url(${IMG_HORIZON})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    <div className="absolute inset-0 bg-cyan-900/40 mix-blend-multiply"></div>
                  </div>

                  {/* Loading Spinner */}
                  {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="material-symbols-outlined animate-spin text-white">autorenew</span>
                    </div>
                  )}

                  {/* Button Text */}
                  <span ref={btnTextRef} className="relative z-10 font-bold tracking-widest uppercase text-sm text-white/80 group-hover:text-white transition-colors">
                    {isLogin ? 'Log In' : 'Sign Up'}
                  </span>
                </button>
              </div>
            </form>

            <div className="mt-8 text-center">
              <button 
                type="button" 
                onClick={() => setIsLogin(!isLogin)}
                className="text-cyan-400/80 hover:text-cyan-400 text-sm font-h3 transition-colors"
              >
                {isLogin ? 'Create a new account' : 'Already have an account?'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
