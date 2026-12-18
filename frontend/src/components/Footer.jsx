const Footer = () => {
  return (
    <footer className="w-full py-12 border-t border-white/10 bg-slate-950/60 backdrop-blur-md">
      <div className="flex flex-col md:flex-row justify-between items-center px-12 gap-6 max-w-container-max mx-auto">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="text-lg font-bold text-white/90 font-h3">StellarVoyage</div>
          <p className="font-h3 text-sm uppercase tracking-widest text-white/40">© 2024 StellarVoyage AI. Beyond the Horizon.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-8">
          <a href="#" className="font-h3 text-sm uppercase tracking-widest text-white/40 hover:text-white transition-all">Privacy Policy</a>
          <a href="#" className="font-h3 text-sm uppercase tracking-widest text-white/40 hover:text-white transition-all">Terms of Service</a>
          <a href="#" className="font-h3 text-sm uppercase tracking-widest text-white/40 hover:text-white transition-all">Support</a>
          <a href="#" className="font-h3 text-sm uppercase tracking-widest text-white/40 hover:text-white transition-all">API Documentation</a>
        </div>
        <div className="flex gap-4">
          <span className="material-symbols-outlined text-white/40 hover:text-cyan-400 cursor-pointer">language</span>
          <span className="material-symbols-outlined text-white/40 hover:text-white cursor-pointer">settings</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
