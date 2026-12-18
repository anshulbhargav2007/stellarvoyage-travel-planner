import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const ChatSidebar = () => {
  const { token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am Aria, your AI travel assistant. How can I help you plan your journey today?', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isLoading, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    if (!token) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Please log in or create an account to access AI chat features.', 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      }]);
      return;
    }

    const userText = input;
    const newUserMsg = { role: 'user', content: userText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userText, sessionId }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      const data = await response.json();

      if (data.success) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.reply || "I didn't quite get that.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        if (data.sessionId && !sessionId) {
          setSessionId(data.sessionId);
        }
      } else {
        throw new Error("Failed to get response from server.");
      }
    } catch (error) {
      clearTimeout(timeoutId);
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: error.name === 'AbortError' ? "Sorry, the request timed out. Please try again." : "Sorry, something went wrong.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-tr from-cyan-400 to-purple-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(0,242,255,0.3)] hover:scale-110 transition-transform z-50"
        >
          <span className="material-symbols-outlined text-white">smart_toy</span>
        </button>
      )}

      {/* Sidebar Drawer */}
      <div className={`fixed top-0 right-0 h-full w-80 sm:w-96 glass-panel border-l border-white/10 shadow-2xl z-[60] transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-400 to-purple-500 flex items-center justify-center">
              <span className="material-symbols-outlined text-white">smart_toy</span>
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Aria AI</h4>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
                <span className="text-[10px] text-on-surface-variant uppercase tracking-tighter">Synchronized</span>
              </div>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-900/20">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex flex-col gap-1 max-w-[85%] ${msg.role === 'user' ? 'self-end ml-auto' : 'mr-auto'}`}>
              <div className={`p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-primary-fixed-dim/20 text-on-primary rounded-tr-none' : 'bg-white/5 border border-white/10 text-on-surface rounded-tl-none'}`}>
                {msg.content}
              </div>
              <span className={`text-[10px] text-on-surface-variant ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.time}
              </span>
            </div>
          ))}
          {isLoading && (
            <div className="flex flex-col gap-1 max-w-[85%] mr-auto">
              <div className="p-3 rounded-2xl text-sm bg-white/5 border border-white/10 text-on-surface rounded-tl-none flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-950/60 border-t border-white/10">
          <div className="relative">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isLoading}
              className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-400 disabled:opacity-50" 
              placeholder="Ask Aria..." 
              type="text"
            />
            <button disabled={isLoading} onClick={handleSend} className="absolute right-2 top-1/2 -translate-y-1/2 text-cyan-400 hover:text-cyan-300 p-1 disabled:opacity-50">
              <span className="material-symbols-outlined text-lg">send</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default ChatSidebar;
