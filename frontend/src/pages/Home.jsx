import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, TextPlugin);

// 2. Neural Map Cursor Trail (Canvas Logic)
const NeuralCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    let mouse = { x: null, y: null };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      // Push new particle on movement
      if (Math.random() > 0.5) {
        particles.push({
          x: mouse.x,
          y: mouse.y,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 1
        });
      }
    });

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 0.5;
      
      // Update & Draw Particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;

        if (p.life <= 0) {
          particles.splice(i, 1);
          i--;
          continue;
        }

        ctx.fillStyle = `rgba(34, 211, 238, ${p.life})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Connect nearby
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.strokeStyle = `rgba(34, 211, 238, ${p.life * 0.2})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
      animationFrameId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[9999]" />;
};

const AnimatedWord = ({ word, className }) => (
  <span className={`inline-block overflow-hidden mr-[0.2em] pb-1 ${className || ''}`}>
    <span className="word-inner inline-block translate-y-[110%] opacity-0">
      {word}
    </span>
  </span>
);

const Home = () => {
  const containerRef = useRef(null);
  const heroTextRef = useRef(null);
  
  // States
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [soundOn, setSoundOn] = useState(false);
  const [destFlash, setDestFlash] = useState("PARIS");
  const [showSemanticHover, setShowSemanticHover] = useState(false);
  const [semanticHoverPos, setSemanticHoverPos] = useState({ x: 0, y: 0 });
  
  // Quick Planner States
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ destination: '', duration: '', budget: '' });
  const [showTeaser, setShowTeaser] = useState(false);

  const audioRef = useRef(null);

  // 10. Glitch-less Destination Flash
  useEffect(() => {
    const destinations = ["PARIS", "KYOTO", "REYKJAVIK", "SANTORINI", "MACHU PICCHU"];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % destinations.length;
      gsap.to('.dest-flash', { opacity: 0, duration: 1, onComplete: () => {
        setDestFlash(destinations[i]);
        gsap.to('.dest-flash', { opacity: 0.03, duration: 2 });
      }});
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // 8. Ambient Sounds
  useEffect(() => {
    if (soundOn && audioRef.current) {
      audioRef.current.play().catch(e => console.log("Audio play blocked by browser", e));
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [soundOn]);

  // Handle Mouse Move for Parallax
  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const xPos = (clientX / innerWidth - 0.5) * 2; // -1 to 1
    const yPos = (clientY / innerHeight - 0.5) * 2; // -1 to 1
    setMousePos({ x: xPos, y: yPos });

    // 4. Semantic Hover tracker
    if (showSemanticHover) {
      setSemanticHoverPos({ x: clientX, y: clientY });
    }
  };

  // Handle Quick Planner Generate
  const handleGenerate = () => {
    if (!formData.destination || !formData.duration || !formData.budget) return;
    navigate('/planner', { state: { initialData: formData } });
  };

  useGSAP(() => {
    // 5. Ink-Bleed Hero Reveal (using simple stagger and scale for a premium feel)
    if (heroTextRef.current) {
      const words = heroTextRef.current.querySelectorAll('.word-inner');
      gsap.to(words, {
        y: "0%",
        opacity: 1,
        duration: 1.5,
        stagger: 0.08,
        ease: "power4.out",
        delay: 0.2
      });
      
      gsap.fromTo('.hero-sub', 
        { opacity: 0, y: 30, filter: "blur(10px)" }, 
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.5, delay: 1, ease: "power3.out" }
      );
    }

    // 3. Dynamic Expedition Counter
    gsap.to({ val: 1234000 }, {
      val: 1235942,
      duration: 3,
      delay: 1.5,
      ease: "power3.out",
      onUpdate: function() {
        if(document.getElementById('exp-counter')) {
           document.getElementById('exp-counter').innerText = Math.floor(this.targets()[0].val).toLocaleString();
        }
      }
    });

  }, { scope: containerRef });

  const titleWords = "Redefining How You Experience the World.".split(" ");

  return (
    <div ref={containerRef} className="w-full bg-slate-950 overflow-hidden text-white relative font-body-lg" onMouseMove={handleMouseMove}>
      
      <NeuralCanvas />
      
      {/* Hidden Audio */}
      <audio ref={audioRef} loop src="https://assets.mixkit.co/sfx/preview/mixkit-forest-wind-and-birds-1219.mp3" />

      {/* 7. Vertical Editorial Sidebar */}
      <div className="fixed left-6 top-1/2 -translate-y-1/2 z-50 mix-blend-difference hidden md:block">
        <p className="writing-vertical-rl text-white/50 tracking-[0.3em] text-xs font-bold uppercase rotate-180">
          EST. 2024 — BEYOND THE HORIZON
        </p>
      </div>

      {/* 8. Ambient World Sounds Toggle */}
      <button 
        onClick={() => setSoundOn(!soundOn)}
        className="fixed bottom-8 right-8 z-50 w-12 h-12 bg-white/5 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
      >
        <div className="flex items-end gap-[2px] h-4">
          <div className={`w-[2px] bg-cyan-400 transition-all ${soundOn ? 'animate-[soundbar_0.8s_ease-in-out_infinite_alternate] h-full' : 'h-[2px]'}`} style={{animationDelay: '0ms'}}></div>
          <div className={`w-[2px] bg-cyan-400 transition-all ${soundOn ? 'animate-[soundbar_0.5s_ease-in-out_infinite_alternate] h-full' : 'h-[2px]'}`} style={{animationDelay: '100ms'}}></div>
          <div className={`w-[2px] bg-cyan-400 transition-all ${soundOn ? 'animate-[soundbar_1s_ease-in-out_infinite_alternate] h-full' : 'h-[2px]'}`} style={{animationDelay: '200ms'}}></div>
          <div className={`w-[2px] bg-cyan-400 transition-all ${soundOn ? 'animate-[soundbar_0.6s_ease-in-out_infinite_alternate] h-full' : 'h-[2px]'}`} style={{animationDelay: '300ms'}}></div>
        </div>
      </button>

      {/* 4. Semantic Hover Image Portal */}
      <div 
        className={`fixed z-[999] pointer-events-none w-48 h-48 rounded-full overflow-hidden border-2 border-white/20 shadow-2xl transition-opacity duration-300 ${showSemanticHover ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
        style={{ left: semanticHoverPos.x + 20, top: semanticHoverPos.y - 100 }}
      >
        <img src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=400&auto=format&fit=crop" className="w-full h-full object-cover" alt="Kyoto Cafe" />
      </div>

      {/* 1. Immersive Editorial Hero w/ Parallax Horizon */}
      <section className="relative w-full h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden">
        
        {/* Parallax Layers */}
        <div className="absolute inset-[-10%] z-0 pointer-events-none">
          {/* Layer 1: Sky */}
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-40 transition-transform duration-75"
            style={{ 
              backgroundImage: `url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2000&auto=format&fit=crop')`,
              transform: `translate(${mousePos.x * -10}px, ${mousePos.y * -10}px) scale(1.1)` 
            }}
          ></div>
          {/* Layer 2: Distant Peaks (Simulated via overlay) */}
          <div 
            className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 mix-blend-overlay transition-transform duration-75"
            style={{ transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)` }}
          ></div>
        </div>
        <div className="absolute inset-0 bg-slate-950/70 z-0 pointer-events-none"></div>

        {/* 10. Glitch-less Destination Flash */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none select-none w-full text-center overflow-hidden">
          <h1 className="dest-flash text-[15vw] font-h1 text-white opacity-[0.03] tracking-tighter whitespace-nowrap blur-sm transition-all">
            {destFlash}
          </h1>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center mt-12">
          
          <h1 ref={heroTextRef} className="text-5xl md:text-7xl lg:text-[5.5rem] font-h1 leading-[1.05] mb-8 mix-blend-screen">
            {titleWords.map((word, i) => <AnimatedWord key={i} word={word} />)}
          </h1>
          
          <p className="hero-sub opacity-0 text-lg md:text-xl text-white/70 max-w-2xl mb-12 font-body-lg leading-relaxed">
            Say goodbye to endless planning. Tell us where you want to go, and our AI builds a complete, highly-curated itinerary featuring verified homestays and 
            <span 
              className="text-cyan-400 font-bold ml-1 border-b border-dashed border-cyan-400/50 cursor-pointer semantic-hover"
              onMouseEnter={() => setShowSemanticHover(true)}
              onMouseLeave={() => setShowSemanticHover(false)}
            >
              hidden local gems
            </span> in seconds.
          </p>
          
          <div className="hero-sub opacity-0 flex flex-col items-center gap-8 mt-4">
            <Link 
              to="/planner" 
              className="relative z-10 px-10 py-5 bg-white text-slate-950 font-bold rounded-full flex items-center gap-3 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] transition-all hover:scale-105 hover:shadow-[0_20px_40px_-10px_rgba(255,255,255,0.4)] duration-300"
            >
              <span className="text-sm tracking-widest uppercase">Begin Your Expedition</span>
              <span className="material-symbols-outlined">east</span>
            </Link>

            {/* 3. Dynamic Expedition Counter */}
            <div className="flex items-center justify-center gap-4">
              <span className="text-xs uppercase tracking-widest text-white/50 font-bold">Active Voyagers</span>
              <div className="text-xl font-h2 text-cyan-400 tabular-nums flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                <span id="exp-counter">1,234,000</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        .writing-vertical-rl {
          writing-mode: vertical-rl;
        }
        @keyframes soundbar {
          0% { height: 2px; }
          100% { height: 16px; }
        }
        .scale-in-center {
          animation: scale-in-center 0.4s cubic-bezier(0.250, 0.460, 0.450, 0.940) both;
        }
        @keyframes scale-in-center {
          0% { transform: scale(0.5); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}} />
    </div>
  );
};

export default Home;
