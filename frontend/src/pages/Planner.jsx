import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const POPULAR_DESTINATIONS = [
  // Himachal & North India
  'Shimla, Himachal Pradesh', 'Manali, Himachal Pradesh', 'Dharamshala, Himachal Pradesh', 'Dalhousie, Himachal Pradesh', 'Kullu, Himachal Pradesh',
  'Kasol, Himachal Pradesh', 'Spiti Valley, Himachal Pradesh', 'Kaza, Himachal Pradesh', 'Chamba, Himachal Pradesh', 'Palampur, Himachal Pradesh',
  'Narkanda, Himachal Pradesh', 'Kufri, Himachal Pradesh', 'Chitkul, Himachal Pradesh', 'Kinnaur, Himachal Pradesh', 'Jibhi, Himachal Pradesh',
  'Tirthan Valley, Himachal Pradesh', 'Bir Billing, Himachal Pradesh', 'McLeod Ganj, Himachal Pradesh', 'Mashobra, Himachal Pradesh',
  'Rishikesh, Uttarakhand', 'Nainital, Uttarakhand', 'Mussoorie, Uttarakhand', 'Auli, Uttarakhand', 'Dehradun, Uttarakhand',
  'Haridwar, Uttarakhand', 'Almora, Uttarakhand', 'Ranikhet, Uttarakhand', 'Kausani, Uttarakhand', 'Mukteshwar, Uttarakhand',
  'Jim Corbett, Uttarakhand', 'Valley of Flowers, Uttarakhand', 'Kedarnath, Uttarakhand', 'Badrinath, Uttarakhand',
  'Leh, Ladakh', 'Nubra Valley, Ladakh', 'Pangong Tso, Ladakh', 'Kargil, Ladakh', 'Zanskar Valley, Ladakh',
  'Srinagar, Kashmir', 'Gulmarg, Kashmir', 'Pahalgam, Kashmir', 'Sonamarg, Kashmir', 'Patnitop, J&K',
  // Rajasthan & West India
  'Jaipur, Rajasthan', 'Udaipur, Rajasthan', 'Jodhpur, Rajasthan', 'Jaisalmer, Rajasthan', 'Pushkar, Rajasthan',
  'Bikaner, Rajasthan', 'Mount Abu, Rajasthan', 'Ranthambore, Rajasthan', 'Chittorgarh, Rajasthan', 'Ajmer, Rajasthan',
  'Goa, India', 'North Goa, India', 'South Goa, India', 'Panjim, Goa',
  'Mumbai, Maharashtra', 'Pune, Maharashtra', 'Lonavala, Maharashtra', 'Mahabaleshwar, Maharashtra', 'Panchgani, Maharashtra',
  'Alibaug, Maharashtra', 'Matheran, Maharashtra', 'Nashik, Maharashtra', 'Aurangabad, Maharashtra',
  'Ahmedabad, Gujarat', 'Kutch, Gujarat', 'Somnath, Gujarat', 'Dwarka, Gujarat', 'Gir National Park, Gujarat',
  // South India
  'Kerala, India', 'Munnar, Kerala', 'Alleppey, Kerala', 'Kochi, Kerala', 'Wayanad, Kerala', 'Varkala, Kerala',
  'Kovalam, Kerala', 'Thekkady, Kerala', 'Kumarakom, Kerala', 'Thiruvananthapuram, Kerala',
  'Bengaluru, Karnataka', 'Mysore, Karnataka', 'Coorg, Karnataka', 'Hampi, Karnataka', 'Gokarna, Karnataka',
  'Chikmagalur, Karnataka', 'Udupi, Karnataka', 'Bandipur, Karnataka',
  'Chennai, Tamil Nadu', 'Ooty, Tamil Nadu', 'Kodaikanal, Tamil Nadu', 'Pondicherry, India', 'Mahabalipuram, Tamil Nadu',
  'Madurai, Tamil Nadu', 'Rameshwaram, Tamil Nadu', 'Kanyakumari, Tamil Nadu', 'Coimbatore, Tamil Nadu',
  'Hyderabad, Telangana', 'Tirupati, Andhra Pradesh', 'Araku Valley, Andhra Pradesh', 'Visakhapatnam, Andhra Pradesh',
  // East & Central India
  'New Delhi, India', 'Agra, Uttar Pradesh', 'Varanasi, Uttar Pradesh', 'Mathura, Uttar Pradesh', 'Lucknow, Uttar Pradesh',
  'Darjeeling, West Bengal', 'Kolkata, West Bengal', 'Sundarbans, West Bengal', 'Kalimpong, West Bengal',
  'Gangtok, Sikkim', 'Pelling, Sikkim', 'Lachung, Sikkim', 'Nathu La, Sikkim',
  'Shillong, Meghalaya', 'Cherrapunji, Meghalaya', 'Kaziranga, Assam', 'Guwahati, Assam', 'Tawang, Arunachal Pradesh',
  'Bodh Gaya, Bihar', 'Puri, Odisha', 'Bhubaneswar, Odisha', 'Konark, Odisha',
  'Bhopal, Madhya Pradesh', 'Indore, Madhya Pradesh', 'Khajuraho, Madhya Pradesh', 'Kanha National Park, Madhya Pradesh',
  'Pachmarhi, Madhya Pradesh', 'Gwalior, Madhya Pradesh', 'Ujjain, Madhya Pradesh',
  'Andaman Islands, India', 'Havelock Island, Andaman', 'Port Blair, Andaman', 'Neil Island, Andaman', 'Lakshadweep, India',
  // International Global
  'Tokyo, Japan', 'Kyoto, Japan', 'Osaka, Japan', 'Hokkaido, Japan', 'Mount Fuji, Japan', 'Nara, Japan',
  'Paris, France', 'Nice, France', 'Lyon, France', 'Bordeaux, France', 'Marseille, France',
  'Rome, Italy', 'Venice, Italy', 'Florence, Italy', 'Milan, Italy', 'Amalfi Coast, Italy', 'Naples, Italy',
  'New York, USA', 'Los Angeles, USA', 'Las Vegas, USA', 'San Francisco, USA', 'Miami, USA', 'Honolulu, Hawaii',
  'London, UK', 'Edinburgh, UK', 'Manchester, UK', 'Bath, UK',
  'Bali, Indonesia', 'Jakarta, Indonesia', 'Komodo, Indonesia',
  'Dubai, UAE', 'Abu Dhabi, UAE', 'Sharjah, UAE',
  'Sydney, Australia', 'Melbourne, Australia', 'Gold Coast, Australia', 'Perth, Australia',
  'Cape Town, South Africa', 'Johannesburg, South Africa', 'Kruger National Park, South Africa',
  'Barcelona, Spain', 'Madrid, Spain', 'Seville, Spain', 'Ibiza, Spain', 'Valencia, Spain',
  'Swiss Alps, Switzerland', 'Zurich, Switzerland', 'Geneva, Switzerland', 'Lucerne, Switzerland', 'Zermatt, Switzerland',
  'Santorini, Greece', 'Athens, Greece', 'Mykonos, Greece', 'Crete, Greece',
  'Machu Picchu, Peru', 'Cusco, Peru', 'Lima, Peru',
  'Bangkok, Thailand', 'Phuket, Thailand', 'Chiang Mai, Thailand', 'Pattaya, Thailand', 'Krabi, Thailand',
  'Singapore', 'Maldives', 'Male, Maldives',
  'Amsterdam, Netherlands', 'Rotterdam, Netherlands',
  'Prague, Czech Republic', 'Vienna, Austria', 'Salzburg, Austria',
  'Cancun, Mexico', 'Mexico City, Mexico', 'Tulum, Mexico',
  'Rio de Janeiro, Brazil', 'Sao Paulo, Brazil',
  'Seoul, South Korea', 'Busan, South Korea', 'Jeju Island, South Korea',
  'Hanoi, Vietnam', 'Ho Chi Minh City, Vietnam', 'Da Nang, Vietnam', 'Ha Long Bay, Vietnam',
  'Istanbul, Turkey', 'Cappadocia, Turkey', 'Antalya, Turkey',
  'Cairo, Egypt', 'Luxor, Egypt', 'Giza, Egypt',
  'Marrakech, Morocco', 'Casablanca, Morocco', 'Fes, Morocco',
  'Lisbon, Portugal', 'Porto, Portugal', 'Algarve, Portugal',
  'Berlin, Germany', 'Munich, Germany', 'Frankfurt, Germany',
  'Toronto, Canada', 'Vancouver, Canada', 'Montreal, Canada', 'Banff, Canada'
];

const getDestImage = (name) => {
  const lower = name.toLowerCase();
  if (lower.includes('himachal')) return 'https://images.unsplash.com/photo-1605649487212-4d4ce3e30d66?q=80&w=200&auto=format&fit=crop';
  if (lower.includes('uttarakhand')) return 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?q=80&w=200&auto=format&fit=crop';
  if (lower.includes('rajasthan')) return 'https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=200&auto=format&fit=crop';
  if (lower.includes('kerala')) return 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=200&auto=format&fit=crop';
  if (lower.includes('goa')) return 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=200&auto=format&fit=crop';
  if (lower.includes('india')) return 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=200&auto=format&fit=crop';
  if (lower.includes('japan')) return 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=200&auto=format&fit=crop';
  if (lower.includes('paris') || lower.includes('france')) return 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?q=80&w=200&auto=format&fit=crop';
  if (lower.includes('new york') || lower.includes('usa')) return 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=200&auto=format&fit=crop';
  return 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=200&auto=format&fit=crop';
};

const GHOST_CITIES = ['Goa, India', 'Paris, France', 'Santorini, Greece', 'Kerala, India', 'Bali, Indonesia'];

const THUMBNAILS = [
  "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=200&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?q=80&w=200&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1542051812871-75850247df87?q=80&w=200&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1528360983277-13d401cdc186?q=80&w=200&auto=format&fit=crop"  
];

const VINTAGE_MAP_BG = "https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2000&auto=format&fit=crop";

const TRAVEL_FACTS = [
  "Kyoto has over 1,000 Buddhist temples.",
  "Paris is known as the City of Light.",
  "Rome has a sovereign state within it: Vatican City.",
  "Bali is part of the Coral Triangle.",
  "New York has over 800 languages spoken.",
  "The Great Wall of China is not visible from space.",
  "Venice is built on 118 islands."
];

// 2. Ghost Placeholder Loop
const GhostPlaceholder = ({ isVisible }) => {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      gsap.to(textRef.current, {
        y: -20, opacity: 0, duration: 0.4, onComplete: () => {
          setIndex(prev => (prev + 1) % GHOST_CITIES.length);
          gsap.fromTo(textRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 });
        }
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;
  return (
    <div ref={containerRef} className="absolute left-10 top-1/2 -translate-y-1/2 pointer-events-none overflow-hidden h-6">
      <div ref={textRef} className="text-white/20 text-2xl font-light">
        e.g. {GHOST_CITIES[index]}
      </div>
    </div>
  );
};

// Ambient Travel Stamps
const AmbientStamps = () => {
  useGSAP(() => {
    gsap.to('.stamp-1', { rotation: 360, x: 50, y: -50, duration: 100, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to('.stamp-2', { rotation: -360, x: -80, y: 60, duration: 120, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to('.stamp-3', { rotation: 180, scale: 1.2, duration: 80, repeat: -1, yoyo: true, ease: "sine.inOut" });
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <span className="stamp-1 material-symbols-outlined absolute top-[15%] left-[5%] text-[15rem] text-white/5 font-thin transform -rotate-12" style={{fontVariationSettings: "'wght' 100"}}>explore</span>
      <span className="stamp-2 material-symbols-outlined absolute bottom-[5%] right-[10%] text-[20rem] text-white/5 font-thin transform rotate-45" style={{fontVariationSettings: "'wght' 100"}}>public</span>
      <span className="stamp-3 material-symbols-outlined absolute top-[60%] left-[25%] text-[10rem] text-white/5 font-thin transform rotate-90" style={{fontVariationSettings: "'wght' 100"}}>flight</span>
    </div>
  );
};

const AnimatedHeadline = ({ text }) => {
  const containerRef = useRef(null);

  useGSAP(() => {
    if (!containerRef.current) return;
    const chars = containerRef.current.querySelectorAll('.char');
    gsap.fromTo(chars, 
      { opacity: 0, y: 20 }, 
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.05, ease: "power3.out" }
    );
  }, []);

  return (
    <h1 ref={containerRef} className="font-h1 text-h2 mb-2 bg-gradient-to-b from-white to-white/80 bg-clip-text text-transparent flex flex-wrap justify-center overflow-hidden">
      {text.split('').map((char, i) => (
        <span key={i} className="char inline-block" style={{ whiteSpace: char === ' ' ? 'pre' : 'normal' }}>
          {char}
        </span>
      ))}
    </h1>
  );
};

const MagneticButton = ({ children, onClick, disabled, className, isValid }) => {
  const btnRef = useRef(null);
  const pulseRef = useRef(null);

  const handleMouseMove = (e) => {
    if (disabled || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    if (Math.abs(x) < rect.width / 2 + 30 && Math.abs(y) < rect.height / 2 + 30) {
      gsap.to(btnRef.current, { x: x * 0.3, y: y * 0.3, duration: 0.4, ease: "power2.out" });
    } else {
      handleMouseLeave();
    }
  };

  const handleMouseLeave = () => {
    if (btnRef.current) {
      gsap.to(btnRef.current, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.3)" });
    }
  };

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [disabled]);

  // 5. Next Button Pulse
  useEffect(() => {
    if (isValid && pulseRef.current) {
      gsap.to(pulseRef.current, { scale: 1.5, opacity: 0, duration: 1.5, repeat: -1, ease: "power2.out" });
    } else if (pulseRef.current) {
      gsap.killTweensOf(pulseRef.current);
      gsap.set(pulseRef.current, { scale: 1, opacity: 0 });
    }
  }, [isValid]);

  return (
    <div className="relative">
      <div ref={pulseRef} className="absolute inset-0 bg-cyan-400/20 rounded-xl pointer-events-none opacity-0"></div>
      <button
        ref={btnRef}
        onClick={onClick}
        disabled={disabled}
        className={className}
        onMouseLeave={handleMouseLeave}
      >
        {children}
      </button>
    </div>
  );
};

// Removed drifting MapPins component to ensure spatial accuracy on moving background

const Planner = () => {
  const [step, setStep] = useState(1);
  const [nextStepData, setNextStepData] = useState(1);
  const [formData, setFormData] = useState({ destination: '', duration: 5, budget: 15000 });
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [thumbIndex, setThumbIndex] = useState(0);
  const [showTooltip, setShowTooltip] = useState(false);
  const [factIndex, setFactIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(-1);
  
  const navigate = useNavigate();
  const { token, user } = useAuth();
  
  const wrapperRef = useRef(null);
  const bgRef = useRef(null);
  const cardRef = useRef(null);
  const stepContainerRef = useRef(null);
  const tooltipRef = useRef(null);
  const trailRef = useRef(null);
  const reflectionRef = useRef(null);
  const inputLineRef = useRef(null);
  const orbitDotRef = useRef(null);
  const iconWrapperRef = useRef(null);

  // 4. Semantic Search Icons
  const semanticIcon = useMemo(() => {
    const text = formData.destination.toLowerCase();
    if (text.match(/beach|sand|ocean|sea|island/)) return 'beach_access';
    if (text.match(/mountain|peak|alps|hill|climb/)) return 'landscape';
    if (text.match(/city|urban|town|metro/)) return 'location_city';
    if (text.match(/history|temple|ruin|ancient/)) return 'account_balance';
    return 'rocket_launch';
  }, [formData.destination]);

  useEffect(() => {
    if (iconWrapperRef.current) {
      gsap.fromTo(iconWrapperRef.current, { rotationX: -90, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.4, ease: "back.out(1.7)" });
    }
  }, [semanticIcon]);

  // Effect for closing suggestions removed slider logic
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setShowSuggestions(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const handleDestinationChange = (e) => {
    const val = e.target.value;
    setFormData({...formData, destination: val});
    
    if (trailRef.current) gsap.to(trailRef.current, { width: `${Math.min((val.length / 15) * 100, 100)}%`, duration: 0.2 });
    setThumbIndex(prev => (prev + 1) % THUMBNAILS.length);
    
    if (val.length > 2) setFactIndex(prev => (prev + 1) % TRAVEL_FACTS.length); // Change fact

    if (val.length > 0) {
      const filtered = POPULAR_DESTINATIONS.filter(dest => dest.toLowerCase().includes(val.toLowerCase()));
      setSuggestions(filtered);
      setShowSuggestions(true);
      setActiveIndex(-1);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
      setActiveIndex(-1);
    }
  };

  const selectSuggestion = (dest) => {
    setFormData({...formData, destination: dest});
    setShowSuggestions(false);
    setActiveIndex(-1);
    if (trailRef.current) gsap.to(trailRef.current, { width: '100%', duration: 0.4 });
  };

  const handleKeyDown = (e) => {
    if (showSuggestions && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev > 0 ? prev - 1 : -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < suggestions.length) {
          selectSuggestion(suggestions[activeIndex]);
        } else {
          setShowSuggestions(false);
        }
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (step === 1 && formData.destination.length > 3) {
        handleNext();
      }
    }
  };

  // 10. Haptic Input Shake
  const triggerShake = () => {
    if (inputLineRef.current) {
      gsap.to(inputLineRef.current, { x: 5, yoyo: true, repeat: 5, duration: 0.05 });
    }
  };

  // 8. Dive-In Transitions
  const handleNext = () => {
    if (step === 1 && formData.destination.length === 0) {
      triggerShake();
      return;
    }
    if (step === 2 && (!formData.duration || formData.duration < 1)) {
      triggerShake();
      return;
    }
    if (step < 3) {
      gsap.to(stepContainerRef.current, { 
        scale: 1.5, opacity: 0, duration: 0.5, ease: "power2.in", 
        onComplete: () => setNextStepData(step + 1)
      });
    }
  };

  const handleBack = () => {
    if (step > 1) {
      gsap.to(stepContainerRef.current, { 
        scale: 0.5, opacity: 0, duration: 0.5, ease: "power2.in", 
        onComplete: () => setNextStepData(step - 1)
      });
    }
  };

  useEffect(() => {
    if (step !== nextStepData) {
      setStep(nextStepData);
      const isForward = nextStepData > step;
      gsap.fromTo(stepContainerRef.current, 
        { scale: isForward ? 0.5 : 1.5, opacity: 0 }, 
        { scale: 1, opacity: 1, duration: 0.6, ease: "expo.out" }
      );
    }
  }, [nextStepData]);

  // 1. Compass Needle Loader
  useEffect(() => {
    if (orbitDotRef.current) {
      if (isLoading || step !== nextStepData) {
        gsap.to(orbitDotRef.current, { rotation: "+=720", duration: 1, repeat: -1, ease: "none" });
      } else {
        gsap.killTweensOf(orbitDotRef.current);
        const orbitAngle = (step - 1) * 120;
        gsap.to(orbitDotRef.current, { rotation: orbitAngle, duration: 1.5, ease: "elastic.out(1, 0.3)" });
      }
    }
  }, [isLoading, step, nextStepData]);

  useGSAP(() => {
    if (bgRef.current) {
      gsap.fromTo(bgRef.current, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(150% at 50% 50%)", duration: 1.5, ease: "power2.inOut" });
      // 3. Background Map Drift
      gsap.to(bgRef.current, { backgroundPosition: "100px 100px", duration: 60, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }
    if (tooltipRef.current) gsap.to(tooltipRef.current, { y: -5, duration: 1.5, yoyo: true, repeat: -1, ease: "sine.inOut" });
  }, []);

  // 7. Glassmorphism Reflection via quickSetter
  const setReflectionX = gsap.quickSetter(reflectionRef.current, "x", "px");
  const setReflectionY = gsap.quickSetter(reflectionRef.current, "y", "px");

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const xPos = (clientX / innerWidth - 0.5) * 2;
    const yPos = (clientY / innerHeight - 0.5) * 2;

    if (bgRef.current) gsap.to(bgRef.current, { x: -xPos * 20, y: -yPos * 20, duration: 1, ease: "power2.out" });
    if (cardRef.current) gsap.to(cardRef.current, { x: xPos * 10, y: yPos * 10, duration: 1, ease: "power2.out" });

    // Reflection math relative to card
    if (cardRef.current && reflectionRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const relX = clientX - rect.left - rect.width / 2;
      const relY = clientY - rect.top - rect.height / 2;
      setReflectionX(relX);
      setReflectionY(relY);
    }
  };

  const buildFallbackItinerary = ({ destination, duration, budget }) => {
    const dest = destination?.trim() || 'Your Destination';
    const daysCount = Math.max(1, Number(duration) || 1);
    const estimatedBudget = Number(budget) || 15000;
    const dLower = dest.toLowerCase();
    const destLibrary = {
      manali: [
        { title: "Solang Valley Adventure", desc: "Enjoy breathtaking views and adventure sports.", loc: "Solang Valley, Manali", q: "Solang+Valley" },
        { title: "Hadimba Devi Temple", desc: "Ancient cave temple surrounded by cedar forest.", loc: "Hadimba Temple, Manali", q: "Hadimba+Temple" },
        { title: "Rohtang Pass Excursion", desc: "High mountain pass with spectacular snow views.", loc: "Rohtang Pass, Manali", q: "Rohtang+Pass" },
        { title: "Mall Road Stroll", desc: "Shopping and dining in the heart of the town.", loc: "Mall Road, Manali", q: "Mall+Road,+Manali" }
      ],
      goa: [
        { title: "Baga Beach", desc: "Popular beach known for water sports and nightlife.", loc: "Baga Beach, Goa", q: "Baga+Beach" },
        { title: "Basilica of Bom Jesus", desc: "Historic church and UNESCO World Heritage site.", loc: "Old Goa", q: "Basilica+of+Bom+Jesus" },
        { title: "Fort Aguada", desc: "17th-century Portuguese fort overlooking the ocean.", loc: "Fort Aguada, Goa", q: "Fort+Aguada" },
        { title: "Anjuna Flea Market", desc: "Famous market for souvenirs and local crafts.", loc: "Anjuna, Goa", q: "Anjuna+Flea+Market" }
      ],
      delhi: [
        { title: "India Gate", desc: "Iconic war memorial arch.", loc: "Rajpath, New Delhi", q: "India+Gate" },
        { title: "Red Fort", desc: "Historic fort complex from the Mughal era.", loc: "Chandni Chowk, Delhi", q: "Red+Fort" },
        { title: "Qutub Minar", desc: "Tallest brick minaret in the world.", loc: "Mehrauli, New Delhi", q: "Qutub+Minar" },
        { title: "Humayun's Tomb", desc: "Stunning garden tomb of the Mughal Emperor.", loc: "Nizamuddin, New Delhi", q: "Humayun+Tomb" }
      ]
    };
    const knownPlaces = dLower.includes('manali')
      ? destLibrary.manali
      : dLower.includes('goa')
      ? destLibrary.goa
      : dLower.includes('delhi')
      ? destLibrary.delhi
      : null;

    const now = Date.now();
    return {
      id: `trip-${now}`,
      title: `Trip to ${dest}`,
      destination: dest,
      duration: daysCount,
      budgetLevel: "moderate",
      estimatedBudget,
      days: Array.from({ length: daysCount }).map((_, i) => ({
        id: `day-${i + 1}-${now}`,
        dayNumber: i + 1,
        theme: `Day ${i + 1} in ${dest}`,
        location: dest,
        activities: [
          {
            id: `act-1-${i}-${now}`,
            title: knownPlaces ? knownPlaces[i % knownPlaces.length].title : `Explore Central ${dest}`,
            description: knownPlaces ? knownPlaces[i % knownPlaces.length].desc : `Visit the main attractions and historical landmarks in ${dest}.`,
            time: "Morning",
            icon: "explore",
            location: knownPlaces ? knownPlaces[i % knownPlaces.length].loc : `Central ${dest}`,
            mapsLink: `https://www.google.com/maps/search/?api=1&query=${knownPlaces ? knownPlaces[i % knownPlaces.length].q : encodeURIComponent(`${dest} central area`)}`,
            estimatedCost: Math.floor((estimatedBudget / daysCount) * 0.3)
          },
          {
            id: `act-2-${i}-${now}`,
            title: knownPlaces ? knownPlaces[(i + 1) % knownPlaces.length].title : `Local Cuisine Dining`,
            description: knownPlaces ? knownPlaces[(i + 1) % knownPlaces.length].desc : `Experience the authentic local flavors of ${dest}.`,
            time: "Afternoon",
            icon: "restaurant",
            location: knownPlaces ? knownPlaces[(i + 1) % knownPlaces.length].loc : `Downtown ${dest}`,
            mapsLink: `https://www.google.com/maps/search/?api=1&query=${knownPlaces ? knownPlaces[(i + 1) % knownPlaces.length].q : encodeURIComponent(`${dest} restaurants`)}`,
            estimatedCost: Math.floor((estimatedBudget / daysCount) * 0.4)
          }
        ]
      }))
    };
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError('');
    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL;
      if (!apiUrl) {
        navigate('/itinerary/new', { state: { itinerary: buildFallbackItinerary(formData), isGuest: !token } });
        return;
      }

      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${apiUrl}/ai/itinerary`, {
        method: 'POST',
        headers,
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (data.success) {
        navigate('/itinerary/new', { state: { itinerary: data.data, isGuest: !token } });
      } else {
        setError(data.message || "Failed to generate itinerary");
      }
    } catch (error) {
      console.error(error);
      navigate('/itinerary/new', { state: { itinerary: buildFallbackItinerary(formData), isGuest: !token } });
    } finally {
      setIsLoading(false);
    }
  };

  const progressDashArray = 2 * Math.PI * 20; 
  const progressDashOffset = progressDashArray - (step / 3) * progressDashArray;

  return (
    <section className="min-h-screen flex items-center justify-center py-20 px-4 overflow-hidden relative" onMouseMove={handleMouseMove}>
      <div 
        ref={bgRef}
        className="absolute inset-[-10%] z-0"
        style={{ backgroundImage: `url(${VINTAGE_MAP_BG})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.3, mixBlendMode: 'luminosity' }}
      />
      <div className="absolute inset-0 bg-slate-950/80 z-0 pointer-events-none"></div>

      <AmbientStamps />

      <div ref={cardRef} className="glass-card glass-card-accent w-full max-w-2xl p-8 rounded-3xl relative z-10 overflow-hidden shadow-2xl">
        
        {/* 7. Glassmorphism Reflection */}
        <div className="absolute inset-0 z-[-1] overflow-hidden rounded-3xl pointer-events-none">
          <div ref={reflectionRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/10 rounded-full blur-[80px]"></div>
        </div>

        {/* 6. Editorial Sidebar Travel Facts (Removed due to obstruction) */}

        <div className="flex justify-between items-start mb-8 relative pl-6 md:pl-0">
          <div className="text-left">
            <AnimatedHeadline text="Design Your Expedition" />
          </div>

          <div className="relative w-16 h-16 flex-shrink-0 flex items-center justify-center pointer-events-none">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 50 50">
              <circle cx="25" cy="25" r="20" className="stroke-white/10" strokeWidth="3" fill="none" />
              <circle cx="25" cy="25" r="20" className="stroke-cyan-400 transition-all duration-1000 ease-out" strokeWidth="3" fill="none" strokeDasharray={progressDashArray} strokeDashoffset={progressDashOffset} strokeLinecap="round" />
            </svg>
            <div ref={orbitDotRef} className="absolute inset-0">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-purple-500 rounded-full border-2 border-slate-900"></div>
            </div>
            <div className="absolute font-bold text-xs text-white/60">{step}/3</div>
          </div>
        </div>

        {error && <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-lg text-sm mb-6 text-center">{error}</div>}

        <div className="min-h-[250px] relative">
          <div ref={stepContainerRef} className="w-full">
            {step === 1 && (
              <div className="space-y-4" ref={wrapperRef}>
                <div className="flex items-center gap-2 relative">
                  <label className="font-label-sm text-cyan-400 block uppercase">Where do you want to go?</label>
                  <div className="w-4 h-4 rounded-full border border-slate-500 text-slate-500 flex items-center justify-center text-[10px] cursor-help" onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>?</div>
                  {showTooltip && (
                    <div ref={tooltipRef} className="absolute top-[-40px] left-8 glass-panel text-xs text-white p-2 rounded-lg whitespace-nowrap z-50">
                      Describe the vibe (e.g., 'Historical Japanese Gardens')
                    </div>
                  )}
                </div>
                
                <div ref={inputLineRef} className="relative border-b border-white/10 pb-2">
                  <div ref={iconWrapperRef} className="absolute left-2 top-1/2 -translate-y-1/2">
                    <span className="material-symbols-outlined text-white/40">{semanticIcon}</span>
                  </div>
                  
                  <GhostPlaceholder isVisible={formData.destination.length === 0} />
                  
                  <input 
                    autoFocus
                    value={formData.destination}
                    onChange={handleDestinationChange}
                    onKeyDown={handleKeyDown}
                    onFocus={() => { if(formData.destination) setShowSuggestions(true); }}
                    className="w-full bg-transparent py-4 pl-10 pr-12 text-white text-2xl font-light focus:outline-none relative z-10" 
                    type="text"
                  />
                  
                  <div className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full overflow-hidden transition-opacity duration-300 pointer-events-none z-10 ${formData.destination.length > 0 ? 'opacity-100' : 'opacity-0'}`}>
                    <img src={THUMBNAILS[thumbIndex]} className="w-full h-full object-cover blur-[1px]" alt="preview" />
                  </div>

                  <div className="absolute bottom-0 left-0 h-[2px] w-full overflow-hidden pointer-events-none">
                    <div ref={trailRef} className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 w-0"></div>
                  </div>
                  
                  {showSuggestions && suggestions.length > 0 && (
                    <ul className="absolute z-50 w-full mt-4 bg-slate-900 border border-white/10 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                      {suggestions.map((dest, idx) => (
                        <li 
                          key={idx} 
                          onClick={() => selectSuggestion(dest)} 
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`px-4 py-3 cursor-pointer text-white/80 transition-colors flex items-center gap-3 border-b border-white/5 last:border-0 ${activeIndex === idx ? 'bg-white/10 text-white' : 'hover:bg-white/5'}`}
                        >
                          <img src={getDestImage(dest)} className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/10" alt="location thumb" />
                          <span>{dest}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <label className="font-label-sm text-cyan-400 block uppercase">How many days?</label>
                <div className="relative border-b border-white/10 pb-2">
                  <div className="absolute left-2 top-1/2 -translate-y-1/2">
                    <span className="material-symbols-outlined text-white/40">calendar_month</span>
                  </div>
                  <input 
                    autoFocus
                    type="number"
                    min="1"
                    value={formData.duration || ''}
                    onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value) || ''})}
                    onKeyDown={(e) => { if (e.key === 'Enter' && formData.duration > 0) handleNext(); }}
                    placeholder="e.g. 5"
                    className="w-full bg-transparent py-4 pl-12 pr-4 text-white text-3xl font-light focus:outline-none placeholder-white/20" 
                  />
                  {/* Hide Webkit spinner via style block */}
                  <style>{`
                    input[type=number]::-webkit-inner-spin-button, 
                    input[type=number]::-webkit-outer-spin-button { 
                      -webkit-appearance: none; 
                      margin: 0; 
                    }
                  `}</style>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <label className="font-label-sm text-cyan-400 block uppercase">What is your total budget?</label>
                <div className="relative border-b border-white/10 pb-2">
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 text-white/40 text-xl font-light">
                    ₹
                  </div>
                  <input 
                    autoFocus
                    type="number"
                    min="500"
                    value={formData.budget || ''}
                    onChange={(e) => setFormData({...formData, budget: parseInt(e.target.value) || ''})}
                    onKeyDown={(e) => { if (e.key === 'Enter' && formData.budget > 0) handleSubmit(); }}
                    placeholder="e.g. 15000"
                    className="w-full bg-transparent py-4 pl-8 pr-4 text-white text-3xl font-light focus:outline-none placeholder-white/20" 
                  />
                </div>
                <p className="text-white/40 text-xs mt-2">Enter your total expected budget in INR.</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between mt-8 pt-6 border-t border-white/10 relative z-20">
          <button onClick={handleBack} className={`px-6 py-2 rounded-xl text-white/60 hover:text-white transition-colors ${step === 1 ? 'invisible' : ''}`}>
            Back
          </button>
          
          {step < 3 ? (
            <MagneticButton 
              onClick={handleNext}
              isValid={step === 1 && formData.destination.length > 3}
              className="bg-white/10 hover:bg-white/20 text-white px-8 py-2 rounded-xl font-bold transition-colors"
            >
              Next
            </MagneticButton>
          ) : (
            <MagneticButton onClick={handleSubmit} disabled={isLoading} className="bg-gradient-to-r from-cyan-400 to-purple-500 text-on-primary-fixed px-8 py-2 rounded-xl font-bold transition-all flex items-center gap-2 disabled:opacity-50">
              {isLoading ? (<><span className="material-symbols-outlined animate-spin text-sm">autorenew</span>Generating...</>) : (<><span className="material-symbols-outlined text-sm" style={{fontVariationSettings: "'FILL' 1"}}>bolt</span>Generate Itinerary</>)}
            </MagneticButton>
          )}
        </div>
      </div>
    </section>
  );
};

export default Planner;
