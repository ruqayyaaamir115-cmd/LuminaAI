import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Menu, 
  Plus, 
  Moon, 
  Sun, 
  Info, 
  History, 
  Settings,
  Sparkles,
  Trash2,
  ChevronLeft,
  Bot
} from "lucide-react";
import { Message, Conversation, Theme } from "./types";
import MessageBubble from "./components/MessageBubble";
import Suggestions from "./components/Suggestions";
import InfoSection from "./components/InfoSection";

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState<Theme>('dark');
  const [showInfo, setShowInfo] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load conversations from localStorage
    const saved = localStorage.getItem('lumina_conversations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setConversations(parsed);
        if (parsed.length > 0) setActiveId(parsed[0].id);
      } catch (e) {
        console.error("Failed to parse conversations", e);
      }
    } else {
      // Create initial conversation
      createNewChat();
    }

    // Load theme
    const savedTheme = localStorage.getItem('lumina_theme') as Theme;
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
    localStorage.setItem('lumina_conversations', JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem('lumina_theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [conversations, activeId, isLoading]);

  const createNewChat = () => {
    const newChat: Conversation = {
      id: Date.now().toString(),
      title: "New Conversation",
      messages: [],
      updatedAt: new Date(),
    };
    setConversations(prev => [newChat, ...prev]);
    setActiveId(newChat.id);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const activeChat = conversations.find(c => c.id === activeId);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;
    
    setInput("");
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: new Date(),
    };

    // Update conversation locally
    const updatedConversations = conversations.map(c => {
      if (c.id === activeId) {
        const firstUserMessage = c.messages.find(m => m.role === 'user');
        const title = firstUserMessage ? c.title : (text.slice(0, 30) + (text.length > 30 ? '...' : ''));
        return {
          ...c,
          title: title,
          messages: [...c.messages, userMessage],
          updatedAt: new Date()
        };
      }
      return c;
    });
    setConversations(updatedConversations);

    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: text,
          history: activeChat?.messages || []
        }),
      });

      const data = await response.json();
      
      if (data.error) throw new Error(data.error);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: data.text,
        timestamp: new Date(),
      };

      setConversations(prev => prev.map(c => {
        if (c.id === activeId) {
          return {
            ...c,
            messages: [...c.messages, assistantMessage],
            updatedAt: new Date()
          };
        }
        return c;
      }));
    } catch (error: any) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: `I'm sorry, I encountered an error: ${error.message}`,
        timestamp: new Date(),
      };
      setConversations(prev => prev.map(c => {
        if (c.id === activeId) return { ...c, messages: [...c.messages, errorMessage] };
        return c;
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const deleteChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = conversations.filter(c => c.id !== id);
    setConversations(filtered);
    if (activeId === id) {
      if (filtered.length > 0) setActiveId(filtered[0].id);
      else setActiveId(null);
    }
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      {/* Sidebar */}
      <AnimatePresence mode="popLayout">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="w-72 border-r border-foreground/5 h-full flex flex-col bg-[var(--sidebar)] z-40 transition-colors duration-300"
          >
            <div className="p-6 flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all">
                <div className="w-4 h-4 border-2 border-white rounded-full"></div>
              </div>
              <span className="font-bold text-xl tracking-tight text-foreground">Lumina<span className="text-primary">AI</span></span>
            </div>

            <div className="px-4 mb-4">
              <button 
                onClick={createNewChat}
                className="w-full py-3 px-4 rounded-xl border border-foreground/10 bg-foreground/5 hover:bg-foreground/10 flex items-center gap-3 transition-all active:scale-95"
              >
                <Plus size={18} />
                <span className="text-sm font-medium">New Conversation</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 space-y-2">
              <p className="text-[10px] uppercase tracking-widest opacity-40 font-bold px-2 mb-2">Recent Activity</p>
              {conversations.map(c => (
                <div
                  key={c.id}
                  onClick={() => {
                    setActiveId(c.id);
                    if (window.innerWidth < 768) setIsSidebarOpen(false);
                  }}
                  className={`group relative p-3 rounded-lg cursor-pointer transition-all flex items-center gap-3 border ${
                    activeId === c.id 
                      ? 'bg-primary/10 border-primary/20 text-primary' 
                      : 'hover:bg-foreground/5 border-transparent text-foreground/60 hover:text-foreground'
                  }`}
                >
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium truncate">{c.title}</p>
                  </div>
                  <button 
                    onClick={(e) => deleteChat(c.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 hover:text-red-500 rounded-lg transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-foreground/5 space-y-3">
              <div className="flex items-center justify-between px-2">
                <span className="text-xs opacity-40">Status</span>
                <span className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span> ONLINE
                </span>
              </div>
              <div className="flex items-center gap-3 p-2 rounded-xl bg-foreground/5">
                <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center text-[10px] font-bold">LU</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate">Lumina Guest</p>
                  <p className="text-[9px] opacity-40 uppercase font-bold">Standard Account</p>
                </div>
                <button 
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="p-1.5 hover:bg-foreground/10 rounded-lg transition-all"
                >
                  {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative h-full">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-8 bg-background/80 backdrop-blur-md border-b border-foreground/5 sticky top-0 z-30">
          <div className="flex items-center gap-6">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-foreground/5 rounded-lg transition-all"
              >
                <Menu size={20} />
              </button>
            )}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest">Model:</span>
              <div className="px-3 py-1 bg-foreground/5 rounded-full text-[10px] font-bold text-foreground flex items-center gap-2 border border-foreground/10 uppercase tracking-tighter">
                Gemini-3-Flash <span className="text-[9px] px-1 bg-primary rounded text-white font-black">PRO</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex bg-foreground/5 rounded-lg p-0.5">
              <button 
                onClick={() => setTheme('light')}
                className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${theme === 'light' ? 'bg-background text-foreground shadow-sm' : 'text-foreground/40 hover:text-foreground'}`}
              >
                Light
              </button>
              <button 
                onClick={() => setTheme('dark')}
                className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${theme === 'dark' ? 'bg-background text-foreground shadow-sm' : 'text-foreground/40 hover:text-foreground'}`}
              >
                Dark
              </button>
            </div>
            <div className="h-4 w-[1px] bg-foreground/10"></div>
            <button 
              onClick={() => setShowInfo(true)}
              className="text-[10px] font-bold opacity-40 hover:opacity-100 transition-all uppercase flex items-center gap-1"
            >
              Info 🌐 EN
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 scroll-smooth"
        >
          {!activeChat || activeChat.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-12 animate-in fade-in zoom-in duration-700">
              <div className="max-w-2xl w-full space-y-8">
                <div className="text-center space-y-4">
                  <h1 className="text-5xl font-display font-bold text-foreground tracking-tight leading-tight">
                    Hello Explorer.<br/><span className="text-foreground/40">How can I assist your productivity today?</span>
                  </h1>
                </div>

                <Suggestions onSelect={sendMessage} />

                {/* Feature Micro-section */}
                <div className="flex justify-center gap-8 mt-4 pt-8 opacity-40">
                  <div className="text-center">
                    <div className="text-[9px] uppercase tracking-widest font-black">Intelligent Core</div>
                    <div className="text-[10px]">Advanced Gemini architecture</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[9px] uppercase tracking-widest font-black">Secure Processing</div>
                    <div className="text-[10px]">Encrypted interactions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[9px] uppercase tracking-widest font-black">Multi-Lingual</div>
                    <div className="text-[10px]">Fluency across 100+ languages</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full pb-32">
              {activeChat.messages.map(m => (
                <MessageBubble key={m.id} message={m} />
              ))}
              {isLoading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start gap-4"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center m-2">
                    <Bot size={20} />
                  </div>
                  <div className="glass px-4 py-3 rounded-2xl rounded-tl-none border-primary/20">
                    <div className="flex gap-1.5 items-center h-6">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-8">
          <div className="max-w-3xl mx-auto relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-slate-500 rounded-2xl opacity-10 group-focus-within:opacity-30 blur-sm transition-all duration-500"></div>
            <div className="relative bg-foreground/5 border border-foreground/10 rounded-2xl shadow-2xl flex items-end p-2 transition-all group-focus-within:border-primary/30">
              <button 
                className="p-3 text-foreground/40 hover:text-foreground transition-colors"
                title="Attach file (visual only)"
              >
                <Plus size={20} />
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                rows={1}
                className="w-full bg-transparent border-none focus:ring-0 text-foreground py-3 px-2 resize-none text-sm placeholder-foreground/30 outline-none min-h-[48px] max-h-48"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
              />
              <button 
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
                className={`p-3 rounded-xl flex items-center justify-center transition-all ${
                  input.trim() && !isLoading 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 active:scale-95' 
                    : 'opacity-20 translate-x-1'
                }`}
              >
                <Send size={18} />
              </button>
            </div>
            <p className="mt-3 text-center text-[10px] opacity-30 font-bold uppercase tracking-[0.2em]">
              Lumina AI can occasionally provide inaccurate information. Use for guidance.
            </p>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {showInfo && <InfoSection onClose={() => setShowInfo(false)} />}
      </AnimatePresence>
    </div>
  );
}
