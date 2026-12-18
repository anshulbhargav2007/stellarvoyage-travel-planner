import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useAuth } from '../context/AuthContext';
import ExploreNearby from '../components/ExploreNearby';

// ========================================================
// MOCK DATA & UTILS
// ========================================================
const mockTrips = [
  { id: '123', title: 'New Delhi & Mumbai', destination: 'India', tz: 'Asia/Kolkata', startDate: new Date(Date.now() + 86400000 * 5).toISOString(), endDate: new Date(Date.now() + 86400000 * 10).toISOString(), status: 'upcoming', prepScore: 30, weatherWarning: 'Monsoon season starts early.', coverImage: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=800&auto=format&fit=crop' },
  { id: '124', title: 'Kyoto Spring Escape', destination: 'Japan', tz: 'Asia/Tokyo', startDate: new Date(Date.now() - 86400000 * 2).toISOString(), endDate: new Date(Date.now() + 86400000 * 2).toISOString(), status: 'ongoing', prepScore: 100, coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800&auto=format&fit=crop' },
  { id: '125', title: 'Swiss Alps Expedition', destination: 'Switzerland', tz: 'Europe/Zurich', startDate: new Date(Date.now() - 86400000 * 30).toISOString(), endDate: new Date(Date.now() - 86400000 * 20).toISOString(), status: 'completed', stats: { km: '4,200', top: 'Matterhorn Hike' }, coverImage: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=800&auto=format&fit=crop', heroQuote: "The silence of the snow was the loudest thing I've ever heard." },
  { id: '126', title: 'Goa Beach Retreat', destination: 'India', tz: 'Asia/Kolkata', startDate: new Date(Date.now() + 86400000 * 15).toISOString(), endDate: new Date(Date.now() + 86400000 * 22).toISOString(), status: 'upcoming', prepScore: 80, coverImage: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=800&auto=format&fit=crop' }
];

const VINTAGE_STAMP = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Postmark_Hamburg_1900.png/220px-Postmark_Hamburg_1900.png";

const getThemeImage = (theme) => {
  const map = {
    mountain: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop',
    beach: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop',
    city: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?q=80&w=800&auto=format&fit=crop',
    forest: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=800&auto=format&fit=crop',
    desert: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=800&auto=format&fit=crop',
    heritage: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=800&auto=format&fit=crop'
  };
  return map[theme] || map.city;
};

const LocationModal = ({ onSave, onClose }) => {
  const [loc, setLoc] = useState('');
  const [loading, setLoading] = useState(false);

  useGSAP(() => {
    gsap.fromTo('.loc-modal', { opacity: 0, scale: 0.9, y: 50 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(1.5)' });
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!loc) return;
    setLoading(true);
    // Forward geocode if typed manually
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(loc)}`);
      const data = await res.json();
      if(data && data.length > 0) {
        await onSave(loc, parseFloat(data[0].lat), parseFloat(data[0].lon));
      } else {
        await onSave(loc, null, null);
      }
    } catch (e) {
      await onSave(loc, null, null);
    }
    setLoading(false);
  };

  const handleDetectGPS = () => {
    setLoading(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
        const data = await res.json();
        const city = data.address.city || data.address.town || data.address.village || "Current Location";
        await onSave(`${city}, ${data.address.country || ''}`, lat, lon);
      } catch (e) {
        await onSave("Current Location", lat, lon);
      }
      setLoading(false);
    }, () => {
      setLoading(false);
      alert("GPS access denied or unavailable. Please type your location.");
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="loc-modal max-w-md w-full glass-panel p-8 rounded-3xl text-center shadow-[0_0_50px_-12px_rgba(34,211,238,0.3)] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 to-purple-500"></div>
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white">
          <span className="material-symbols-outlined">close</span>
        </button>
        <span className="material-symbols-outlined text-6xl text-cyan-400 mb-4 animate-pulse">my_location</span>
        <h2 className="text-2xl font-h2 mb-2 text-white">Where is your Home Base?</h2>
        <p className="text-white/50 mb-6 text-sm">Tell us your location so our AI can recommend nearby expeditions.</p>
        
        <button onClick={handleDetectGPS} disabled={loading} type="button" className="w-full bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-500/30 font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2 mb-4">
          <span className="material-symbols-outlined text-lg">gps_fixed</span>
          {loading ? 'Detecting Signal...' : 'Auto-Detect via GPS'}
        </button>
        
        <div className="relative flex py-2 items-center mb-4">
          <div className="flex-grow border-t border-white/10"></div>
          <span className="flex-shrink-0 mx-4 text-white/40 text-xs font-bold uppercase tracking-widest">OR</span>
          <div className="flex-grow border-t border-white/10"></div>
        </div>

        <form onSubmit={handleSubmit} className="relative mb-6">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/40">explore</span>
          <input 
            type="text" 
            placeholder="e.g., New Delhi, India" 
            value={loc}
            onChange={(e) => setLoc(e.target.value)}
            className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-400 transition-colors"
          />
          <button disabled={loading} type="submit" className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-3 rounded-xl transition-colors mt-4">
            {loading ? 'Scanning Universe...' : 'Set Coordinates'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ========================================================
// 1. NEURAL SIGNATURE WELCOME
// ========================================================
const NeuralWelcome = ({ userName, onComplete }) => {
  const containerRef = useRef();
  
  useGSAP(() => {
    const tl = gsap.timeline({ onComplete });
    tl.from('.neural-text', { opacity: 0, y: 20, duration: 1, stagger: 0.2, ease: 'power2.out' })
      .to('.neural-cursor', { opacity: 0, repeat: 3, yoyo: true, duration: 0.2 })
      .to('.neural-overlay', { opacity: 0, duration: 1, delay: 1, ease: 'power2.inOut' });
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="fixed inset-0 z-[200] bg-slate-950 flex flex-col items-center justify-center neural-overlay pointer-events-none">
      <div className="flex items-center gap-4 mb-4 text-cyan-400 font-mono text-sm tracking-widest neural-text">
        <span className="material-symbols-outlined animate-spin" style={{ animationDuration: '3s' }}>radar</span>
        SYNCHRONIZING TRAVEL DNA...
      </div>
      <h1 className="text-4xl md:text-6xl font-h1 text-white neural-text">
        Welcome, {userName || 'Voyager'}<span className="text-cyan-400 neural-cursor">_</span>
      </h1>
    </div>
  );
};

// ========================================================
// 2. VOYAGE HISTORY MAP BACKGROUND
// ========================================================
const VoyageMap = () => {
  const mapRef = useRef();
  
  useEffect(() => {
    const handleMouseMove = (e) => {
      if(!mapRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 40;
      const y = (e.clientY / window.innerHeight - 0.5) * 40;
      gsap.to(mapRef.current, { x, y, duration: 2, ease: 'power2.out' });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none opacity-30 mix-blend-screen">
      <div ref={mapRef} className="absolute -inset-[100px] bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg')] bg-no-repeat bg-center bg-cover [filter:invert(1)_sepia(1)_hue-rotate(180deg)_saturate(3)_opacity(0.2)]">
        <div className="absolute top-[30%] left-[60%] w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_20px_#22d3ee] animate-pulse"></div>
        <div className="absolute top-[40%] left-[75%] w-2 h-2 bg-purple-400 rounded-full shadow-[0_0_20px_#c084fc] animate-pulse" style={{ animationDelay: '1s'}}></div>
        <div className="absolute top-[60%] left-[20%] w-4 h-4 bg-amber-400 rounded-full shadow-[0_0_20px_#fbbf24] animate-pulse" style={{ animationDelay: '2s'}}></div>
        
        <svg className="absolute inset-0 w-full h-full opacity-20">
          <path d="M 60% 30% Q 65% 20% 75% 40% T 20% 60%" fill="none" stroke="#22d3ee" strokeWidth="2" strokeDasharray="5,5" />
        </svg>
      </div>
    </div>
  );
};

// ========================================================
// 3. DYNAMIC EXPEDITION STATS GRID
// ========================================================
const ExpeditionStats = () => {
  const gridRef = useRef();

  useEffect(() => {
    const cards = gridRef.current.querySelectorAll('.stat-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -15;
        const rotateY = ((x - centerX) / centerX) * 15;
        
        gsap.to(card, { rotateX, rotateY, duration: 0.5, ease: 'power2.out', transformPerspective: 1000 });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'power2.out' });
      });
    });
  }, []);

  return (
    <div ref={gridRef} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
      <div className="stat-card glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-center items-center text-center cursor-pointer relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <span className="material-symbols-outlined text-cyan-400 text-3xl mb-2">language</span>
        <h4 className="text-3xl font-h2 text-white">12</h4>
        <p className="text-white/50 text-xs uppercase tracking-widest mt-1">Meridians Crossed</p>
      </div>
      <div className="stat-card glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-center items-center text-center cursor-pointer relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <span className="material-symbols-outlined text-purple-400 text-3xl mb-2">landscape</span>
        <h4 className="text-3xl font-h2 text-white">Alpine</h4>
        <p className="text-white/50 text-xs uppercase tracking-widest mt-1">Favorite Climate</p>
      </div>
      <div className="stat-card glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-center items-center text-center cursor-pointer relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <span className="material-symbols-outlined text-amber-400 text-3xl mb-2">diamond</span>
        <h4 className="text-3xl font-h2 text-white">8</h4>
        <p className="text-white/50 text-xs uppercase tracking-widest mt-1">Hidden Gems</p>
      </div>
      <div className="stat-card glass-panel p-6 rounded-2xl border border-cyan-500/30 flex flex-col justify-center items-center text-center cursor-pointer bg-cyan-900/20 relative overflow-hidden group">
        <div className="absolute inset-0 bg-cyan-400/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <span className="material-symbols-outlined text-white text-3xl mb-2">hotel_class</span>
        <h4 className="text-lg font-bold text-white uppercase tracking-wider mt-2">The Urban Explorer</h4>
        <p className="text-cyan-400 text-[10px] uppercase tracking-widest mt-1">Current Persona</p>
      </div>
    </div>
  );
};

// ========================================================
// 8. PERSONAL TRAVEL PERSONA BADGE
// ========================================================
const PersonaBadge = () => {
  const badgeRef = useRef();
  useEffect(() => {
    const handleScroll = () => {
      if(!badgeRef.current) return;
      gsap.to(badgeRef.current, { rotation: window.scrollY * 0.2, duration: 0.5, ease: 'none' });
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed bottom-8 left-8 z-50 pointer-events-none hidden lg:block opacity-50 mix-blend-screen">
      <svg ref={badgeRef} width="120" height="120" viewBox="0 0 100 100">
        <path id="curve" d="M 50 10 A 40 40 0 1 1 49.9 10" fill="transparent" />
        <text fill="#22d3ee" fontSize="8" letterSpacing="2" className="uppercase font-mono">
          <textPath href="#curve"> • URBAN EXPLORER • STELLAR VOYAGER </textPath>
        </text>
        <circle cx="50" cy="50" r="20" fill="none" stroke="#22d3ee" strokeWidth="1" strokeDasharray="4 4" />
        <path d="M 50 40 L 60 60 L 40 60 Z" fill="#22d3ee" opacity="0.5" />
      </svg>
    </div>
  );
};

// ========================================================
// 4 & 6 & 7. TRIP CARD COMPLEX COMPONENTS
// ========================================================
const PackingList = () => {
  const [items, setItems] = useState([
    { id: 1, text: "Light trench coat (Showers expected)", checked: false },
    { id: 2, text: "Universal power adapter", checked: false },
    { id: 3, text: "Hiking boots (Alpine trail)", checked: true }
  ]);

  const toggleItem = (id, e) => {
    const el = e.currentTarget;
    setItems(items.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
    
    // Strike-through animation
    if (!items.find(i => i.id === id).checked) {
      const strike = document.createElement('div');
      strike.className = 'absolute left-0 top-1/2 h-[2px] bg-cyan-400 z-10 w-0 pointer-events-none origin-left transform -translate-y-1/2';
      el.appendChild(strike);
      gsap.to(strike, { width: '100%', duration: 0.3, ease: 'power2.out' });
    } else {
      const strike = el.querySelector('.bg-cyan-400.absolute');
      if(strike) gsap.to(strike, { width: 0, opacity: 0, duration: 0.2, onComplete: () => strike.remove() });
    }
  };

  return (
    <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5 mt-4">
      <h5 className="text-white text-xs uppercase tracking-widest font-bold mb-3 flex items-center gap-2">
        <span className="material-symbols-outlined text-[14px] text-cyan-400">check_box</span> Smart Packing
      </h5>
      <ul className="space-y-2 text-sm text-white/70">
        {items.map(item => (
          <li key={item.id} onClick={(e) => toggleItem(item.id, e)} className="relative cursor-pointer hover:text-white transition-colors flex items-start gap-2">
            <span className={`material-symbols-outlined text-[18px] mt-[2px] ${item.checked ? 'text-cyan-400' : 'text-white/20'}`}>
              {item.checked ? 'check_circle' : 'radio_button_unchecked'}
            </span>
            <span className={item.checked ? 'opacity-50' : ''}>{item.text}</span>
            {item.checked && <div className="absolute left-6 right-0 top-1/2 h-[1px] bg-cyan-400/50 -translate-y-1/2"></div>}
          </li>
        ))}
      </ul>
    </div>
  );
};

const TransitPulse = () => {
  const pulseRef = useRef();
  
  const handleMapExpand = (e) => {
    e.stopPropagation();
    // Quick mock map expand
    gsap.to(pulseRef.current, { height: 150, duration: 0.4, ease: 'back.out(1.2)' });
  };

  return (
    <div ref={pulseRef} className="h-24 bg-amber-950/30 p-4 rounded-xl border border-amber-500/20 mt-4 relative overflow-hidden group/transit cursor-pointer flex flex-col justify-between">
      <div className="absolute inset-0 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/e0/OpenStreetMap_routing_machine.png')] bg-cover opacity-10 group-hover/transit:opacity-30 transition-opacity duration-700"></div>
      <div className="relative z-10 flex justify-between items-start">
        <h5 className="text-amber-400 text-xs uppercase tracking-widest font-bold flex items-center gap-2">
          <span className="material-symbols-outlined text-[14px] animate-pulse">sensors</span> Transit Pulse
        </h5>
        <span className="text-white/40 text-xs">22°C Clear</span>
      </div>
      <div className="relative z-10 flex justify-between items-end mt-auto">
        <div>
          <p className="text-white text-sm font-bold">En Route to Shinjuku</p>
          <p className="text-white/50 text-xs mt-1">ETA: 14 mins</p>
        </div>
        <button onClick={handleMapExpand} className="bg-amber-500 hover:bg-amber-400 text-slate-900 text-[10px] font-bold px-3 py-1.5 rounded uppercase tracking-wider transition-colors z-20">
          Map View
        </button>
      </div>
    </div>
  );
};

const TheArchive = ({ trip, onClose }) => {
  useGSAP(() => {
    gsap.fromTo('.archive-overlay', { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
  });

  return (
    <div className="archive-overlay absolute inset-0 z-50 bg-slate-950 flex flex-col rounded-3xl overflow-hidden shadow-2xl">
      <div className="h-[60%] relative overflow-hidden">
        <img src={trip.coverImage} className="w-full h-full object-cover opacity-60 mix-blend-luminosity" alt="archive" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent"></div>
        <div className="absolute top-6 left-6 right-6 flex justify-between items-center">
          <span className="text-white/50 font-mono text-xs tracking-widest">THE ARCHIVE // {trip.id}</span>
          <button onClick={onClose} className="text-white/50 hover:text-white bg-black/40 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
        <div className="absolute bottom-10 left-10 max-w-[80%]">
          <h2 className="text-3xl font-serif text-white mb-2 italic leading-tight">"{trip.heroQuote || 'A journey beyond the ordinary.'}"</h2>
        </div>
      </div>
      <div className="p-8 flex-1 flex flex-col items-center justify-center text-center border-t border-white/5 relative">
        <div className="absolute -top-5 bg-slate-950 border border-white/10 px-6 py-1.5 rounded-full text-xs text-white/50 tracking-widest uppercase">
          {new Date(trip.startDate).getFullYear()}
        </div>
        <p className="text-white/60 text-sm leading-relaxed mb-6">
          This expedition is crystallized in your archive. Enrich this memory by uploading high-resolution imagery.
        </p>
        <button className="border border-white/20 hover:border-cyan-400 hover:bg-cyan-950/30 text-white px-6 py-3 rounded-xl flex items-center gap-3 transition-all group">
          <span className="material-symbols-outlined text-cyan-400 group-hover:scale-110 transition-transform">cloud_upload</span>
          <span className="tracking-widest uppercase text-xs font-bold">Upload Hero Image</span>
        </button>
      </div>
    </div>
  );
};

const TripCard = ({ trip, onShare }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [archiveMode, setArchiveMode] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    if (contentRef.current) {
      if (isExpanded) {
        gsap.to(contentRef.current, { height: 'auto', opacity: 1, duration: 0.4, ease: "power2.out" });
      } else {
        gsap.to(contentRef.current, { height: 0, opacity: 0, duration: 0.3, ease: "power2.in" });
      }
    }
  }, [isExpanded]);

  const glowClass = trip.status === 'ongoing' ? 'shadow-[0_0_40px_-10px_rgba(251,191,36,0.3)] border-amber-400/30' : 
                    trip.status === 'upcoming' ? 'shadow-[0_0_40px_-10px_rgba(34,211,238,0.3)] border-cyan-400/30' : 
                    'shadow-[0_0_40px_-10px_rgba(148,163,184,0.1)] border-slate-500/30';

  return (
    <div className={`relative w-full h-full glass-panel rounded-3xl overflow-hidden flex flex-col ${glowClass} bg-slate-900/60 transition-colors`}>
      {archiveMode && <TheArchive trip={trip} onClose={() => setArchiveMode(false)} />}
      
      <div className="h-48 relative overflow-hidden flex-shrink-0 group">
        <img src={trip.coverImage} alt={trip.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-[1.15]" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
        <img src={VINTAGE_STAMP} alt="stamp" className="absolute -top-4 -right-4 w-24 opacity-0 group-hover:opacity-40 transition-opacity duration-700 mix-blend-overlay rotate-12" />

        <div className="absolute top-4 left-4 flex gap-2 items-center">
          <div className={`px-3 py-1 rounded-full border flex items-center gap-2 backdrop-blur-md
            ${trip.status === 'ongoing' ? 'bg-amber-500/20 border-amber-500/30' : trip.status === 'upcoming' ? 'bg-cyan-400/20 border-cyan-400/30' : 'bg-slate-500/20 border-slate-500/30'}`}>
            {trip.status === 'ongoing' && <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div>}
            <span className={`text-[10px] font-bold tracking-widest uppercase ${trip.status === 'ongoing' ? 'text-amber-400' : trip.status === 'upcoming' ? 'text-cyan-400' : 'text-slate-400'}`}>
              {trip.status}
            </span>
          </div>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col relative z-10 bg-slate-900/60">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-h3 text-h3 text-white leading-tight pr-4">{trip.title}</h3>
          <button onClick={() => onShare(trip)} className="text-white/30 hover:text-cyan-400 transition-colors mt-1 shrink-0">
            <span className="material-symbols-outlined text-sm">group_add</span>
          </button>
        </div>
        
        <div className="flex items-center gap-1 text-white/50 mb-4 text-xs">
          <span className="material-symbols-outlined text-sm">calendar_month</span>
          {new Date(trip.startDate).toLocaleDateString()}
        </div>

        <div ref={contentRef} className="h-0 opacity-0 overflow-hidden text-xs text-white/50 flex-col">
          <div className="border-l border-white/10 pl-4 space-y-2 mb-4">
            <p><strong className="text-white">Day 1:</strong> Arrival & City Center</p>
            <Link to={`/itinerary/${trip.id}`} className="text-cyan-400 hover:underline inline-block mt-1 font-bold uppercase tracking-wider">Full Itinerary →</Link>
          </div>
          {trip.status === 'upcoming' && <PackingList />}
          {trip.status === 'ongoing' && <TransitPulse />}
        </div>

        <div className="mt-auto pt-4 flex justify-between items-center border-t border-white/5 relative">
          {trip.status === 'completed' ? (
            <button onClick={() => setArchiveMode(true)} className="text-purple-400 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1 w-full justify-center">
              <span className="material-symbols-outlined text-sm">auto_stories</span> View Archive
            </button>
          ) : (
            <button onClick={() => setIsExpanded(!isExpanded)} className="text-cyan-400 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1 mx-auto">
              {isExpanded ? 'Close Tools' : 'Trip Tools'} <span className={`material-symbols-outlined text-sm transition-transform ${isExpanded ? 'rotate-180' : ''}`}>expand_more</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ========================================================
// 5. COLLABORATIVE INVITE A VOYAGER
// ========================================================
const ShareModal = ({ trip, onClose }) => {
  useGSAP(() => {
    gsap.fromTo('.share-modal', { scale: 0.8, opacity: 0, y: 50 }, { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.2)" });
    gsap.to('.orbit-avatar', {
      rotation: 360,
      transformOrigin: '150px center',
      duration: 10,
      repeat: -1,
      ease: 'none',
      stagger: 3.3
    });
  });

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
      <div className="share-modal w-full max-w-[500px] bg-slate-900 rounded-3xl overflow-hidden relative shadow-[0_0_100px_-20px_rgba(34,211,238,0.2)] border border-cyan-500/20 flex flex-col items-center py-16">
        <button onClick={onClose} className="absolute top-6 right-6 text-white/50 hover:text-white"><span className="material-symbols-outlined">close</span></button>
        
        <h2 className="font-h2 text-3xl text-white mb-2">Invite Voyagers</h2>
        <p className="text-white/50 mb-12 text-sm tracking-widest uppercase">Collaborate in real-time</p>

        <div className="relative w-[300px] h-[300px] flex justify-center items-center mb-12">
          <div className="w-24 h-24 rounded-full border-4 border-slate-900 bg-cyan-500 shadow-[0_0_40px_rgba(34,211,238,0.5)] z-10 flex items-center justify-center overflow-hidden">
            <img src={trip.coverImage} className="w-full h-full object-cover opacity-80 mix-blend-luminosity" alt="trip" />
          </div>
          <div className="absolute inset-0 border border-white/5 rounded-full"></div>
          <div className="absolute inset-[40px] border border-white/10 rounded-full border-dashed animate-[spin_60s_linear_infinite]"></div>
          
          <div className="orbit-avatar absolute left-0 w-8 h-8 rounded-full bg-purple-500 border-2 border-slate-900 flex justify-center items-center text-xs font-bold text-white shadow-lg">A</div>
          <div className="orbit-avatar absolute left-0 w-8 h-8 rounded-full bg-amber-500 border-2 border-slate-900 flex justify-center items-center text-xs font-bold text-white shadow-lg">K</div>
          <div className="orbit-avatar absolute left-0 w-8 h-8 rounded-full bg-rose-500 border-2 border-slate-900 flex justify-center items-center text-xs font-bold text-white shadow-lg">J</div>
        </div>

        <div className="flex gap-4 w-full px-12">
          <input type="text" readOnly value={`https://stellarvoyage.com/join/${trip.id}`} className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 text-white/50 text-sm focus:outline-none" />
          <button className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3 rounded-xl transition-colors whitespace-nowrap">
            Copy Link
          </button>
        </div>
      </div>
    </div>
  );
};

// ========================================================
// 10. AI VIBE REFINER SIDEBAR
// ========================================================
const VibeRefiner = ({ onShuffle }) => {
  const [vibe, setVibe] = useState(50);
  
  const handleRelease = () => onShuffle();

  const getVibeLabel = () => {
    if (vibe < 30) return 'Total Relaxation';
    if (vibe < 70) return 'Balanced Journey';
    return 'Extreme Adventure';
  };

  return (
    <div className="fixed left-0 md:left-4 top-1/2 -translate-y-1/2 w-2 hover:w-64 bg-slate-900/80 backdrop-blur-xl border border-white/5 rounded-r-3xl md:rounded-3xl transition-all duration-500 overflow-hidden group z-50 h-96 flex flex-col items-center py-8">
      <span className="material-symbols-outlined text-cyan-400 text-2xl mb-8 opacity-0 md:opacity-100 group-hover:mb-4 transition-all">tune</span>
      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500 w-full px-6 text-center flex-1 flex flex-col items-center">
        <h4 className="text-white font-bold tracking-widest uppercase text-xs mb-2 whitespace-nowrap">AI Vibe Refiner</h4>
        <p className="text-cyan-400 text-sm font-serif italic mb-8 whitespace-nowrap">{getVibeLabel()}</p>
        
        <div className="relative flex-1 w-full flex justify-center py-4">
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={vibe} 
            onChange={(e) => setVibe(e.target.value)}
            onMouseUp={handleRelease}
            onTouchEnd={handleRelease}
            className="h-full w-2 bg-white/10 rounded-full appearance-none outline-none cursor-ns-resize"
            style={{ writingMode: 'vertical-lr', direction: 'rtl', WebkitAppearance: 'slider-vertical' }}
          />
        </div>
      </div>
    </div>
  );
};

// ========================================================
// MAIN DASHBOARD COMPONENT
// ========================================================
const Dashboard = () => {
  const { user, token, login } = useAuth();
  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sharedTrip, setSharedTrip] = useState(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const dashboardRef = useRef();

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [userLat, setUserLat] = useState(null);
  const [userLon, setUserLon] = useState(null);

  // Fetch recommendations
  useEffect(() => {
    const fetchRecs = async () => {
      if (user?.location) {
        // Also fetch coordinates for ExploreNearby if we don't have them
        if(!userLat || !userLon) {
           fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(user.location)}`)
             .then(r => r.json())
             .then(data => { if(data && data.length>0) { setUserLat(parseFloat(data[0].lat)); setUserLon(parseFloat(data[0].lon)); } })
             .catch(console.error);
        }

        try {
          const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/ai/recommendations?location=${encodeURIComponent(user.location)}`);
          const data = await res.json();
          if (data.success && data.data) {
            const mapped = data.data.map(r => ({ ...r, img: getThemeImage(r.theme) }));
            setRecommendations(mapped);
          }
        } catch (e) {
          console.error("Failed to fetch recommendations", e);
        }
      }
    };
    fetchRecs();
  }, [user]);

  const handleSaveLocation = async (loc, lat, lon) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ location: loc })
      });
      const data = await res.json();
      if(data.success) {
        login({ ...user, location: loc }, token);
        if(lat && lon) { setUserLat(lat); setUserLon(lon); }
        setShowLocationModal(false);
      }
    } catch(e) {
      console.error(e);
      login({ ...user, location: loc }, token);
      if(lat && lon) { setUserLat(lat); setUserLon(lon); }
      setShowLocationModal(false);
    }
  };

  // 9. Dark-Mode "Night Light" Transition
  useEffect(() => {
    const hour = new Date().getHours();
    // Transition to deeper midnight indigo if night time
    if (hour >= 18 || hour <= 5) {
      gsap.to(dashboardRef.current, {
        backgroundColor: '#020617', // Deeper slate/indigo
        duration: 3,
        ease: 'power2.inOut'
      });
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTrips([...mockTrips]);
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleShuffle = () => {
    gsap.to('.trip-card-container', {
      scale: 0.95,
      opacity: 0.5,
      y: 10,
      duration: 0.2,
      stagger: 0.05,
      yoyo: true,
      repeat: 1,
      onComplete: () => {
        setTrips(prev => [...prev].sort(() => Math.random() - 0.5));
      }
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-8 relative z-10 bg-slate-950">
        <div>
          <span className="material-symbols-outlined text-6xl text-cyan-400 mb-4">lock</span>
          <h2 className="text-3xl font-h2 text-white mb-4">Voyager Access Required</h2>
          <p className="text-white/50 mb-8 max-w-md mx-auto">You must log in to access the highly personalized Expedition Dashboard.</p>
          <Link to="/login" className="bg-cyan-500 text-slate-900 px-8 py-3 rounded-xl font-bold hover:bg-cyan-400 inline-block mt-4 relative z-20">Log In</Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={dashboardRef} className="min-h-screen relative overflow-x-hidden bg-slate-950 transition-colors">
      {showWelcome && <NeuralWelcome userName={user?.name} onComplete={() => setShowWelcome(false)} />}
      
      <VoyageMap />
      <PersonaBadge />
      <VibeRefiner onShuffle={handleShuffle} />

      {sharedTrip && <ShareModal trip={sharedTrip} onClose={() => setSharedTrip(null)} />}
      {showLocationModal && <LocationModal onSave={handleSaveLocation} onClose={() => setShowLocationModal(false)} />}

      <div className="max-w-container-max mx-auto px-8 md:pl-24 lg:pl-32 py-20 w-full relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
          <div>
            <h1 className="font-h1 text-h2 mb-2 text-white">Your Expeditions</h1>
            <p className="text-white/60 font-mono text-sm tracking-widest uppercase">Command Center</p>
          </div>
          <Link to="/planner" className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border border-white/10 hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.2)]">
            <span className="material-symbols-outlined">add</span>
            New Plan
          </Link>
        </div>

        <ExpeditionStats />

        {/* Recommended Near You Section */}
        {recommendations.length > 0 && !isLoading && (
          <div className="mb-16 relative">
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-xl font-h2 text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400">explore_nearby</span> 
                Recommended near {user?.location?.split(',')[0]}
              </h2>
              <button onClick={() => setShowLocationModal(true)} className="text-xs text-cyan-400 hover:text-cyan-300 underline tracking-widest uppercase font-bold">
                Change Location
              </button>
            </div>
            <div className="flex gap-6 overflow-x-auto pb-4 hide-scrollbar">
              {recommendations.map(rec => (
                <Link to="/planner" key={rec.id} className="min-w-[280px] h-[180px] glass-panel rounded-2xl relative overflow-hidden group flex-shrink-0 border-white/5 hover:border-cyan-400/30 transition-colors block">
                  <img src={rec.img} alt={rec.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h4 className="text-white font-bold text-lg leading-tight mb-1">{rec.title}</h4>
                    <span className="text-xs text-white/60 uppercase tracking-widest">{rec.destination}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Explore Nearby Component */}
        {user?.location && userLat && userLon && (
          <ExploreNearby userLat={userLat} userLon={userLon} />
        )}

        {/* Explore Nearby CTA (If location not set) */}
        {!user?.location && !isLoading && (
          <div className="mb-16 glass-panel rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-dashed border-white/20">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-cyan-400 text-3xl animate-pulse">radar</span>
              </div>
              <div>
                <h3 className="text-xl font-h2 text-white mb-1">Discover Hidden Gems Nearby</h3>
                <p className="text-white/60 text-sm">Provide your location to unlock exclusive, AI-curated weekend getaways near you.</p>
              </div>
            </div>
            <button onClick={() => setShowLocationModal(true)} className="w-full md:w-auto bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-xl font-bold transition-colors whitespace-nowrap border border-white/10">
              Set Home Base
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="glass-panel rounded-3xl overflow-hidden h-[450px] animate-pulse bg-white/5 border border-white/5"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 auto-rows-[auto]">
            {trips.map(trip => (
              <div key={trip.id} className="trip-card-container">
                <TripCard trip={trip} onShare={setSharedTrip} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
