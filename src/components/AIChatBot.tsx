import React, { useState, useRef, useEffect } from 'react';
import { useEco } from '../EcoContext';
import { 
  Sparkles, 
  Send, 
  X, 
  MessageSquare, 
  HelpCircle,
  Lightbulb,
  Leaf,
  ArrowDownCircle,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  parts: { text: string }[];
  timestamp: string;
}

export const AIChatBot: React.FC = () => {
  const { darkMode } = useEco();
  const [isOpen, setIsOpen] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      role: 'model',
      parts: [
        { 
          text: "Hello! I'm GreenMind AI, your dedicated climate advocate. 🌍 Ask me any question about organic farming, home utility conservation, alternative transit, recycling, or food offsets! How can I help you today?" 
        }
      ],
      timestamp: new Date().toISOString()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chats
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleChatOpenToggle = () => {
    setIsOpen(prev => !prev);
  };

  const clearChatHistory = () => {
    setMessages([
      {
        id: `msg-${Date.now()}`,
        role: 'model',
        parts: [
          { text: "Chat history cleared. Let's start fresh! Standard carbon offsets and scientific guides are ready to query. Ask me anything!" }
        ],
        timestamp: new Date().toISOString()
      }
    ]);
  };

  const quickPrompts = [
    { label: "💡 Energy Hacks", text: "What are the easiest ways to cut my home electricity footprint?" },
    { label: "🚲 Best Commutes", text: "How much CO2 can I save by bicycling instead of driving?" },
    { label: "🥗 Plant diets", text: "Why is beef so carbon intensive compared to vegetarian diets?" },
    { label: "♻️ Smart composting", text: "How does household food composting help our environment?" }
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      parts: [{ text: textToSend }],
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMsg('');
    setIsTyping(true);

    try {
      // Prepare payload in the format of Gemini contents array: [{role, parts: [{text}]}]
      const partsHistory = [...messages, userMsg].map(msg => ({
        role: msg.role,
        parts: msg.parts
      }));

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: partsHistory })
      });

      if (response.ok) {
        const data = await response.json();
        const serverText = data.text || "I was unable to calculate an answer right now. Please test again in a moment.";
        setMessages(prev => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            role: 'model',
            parts: [{ text: serverText }],
            timestamp: new Date().toISOString()
          }
        ]);
      } else {
        throw new Error("Chat api answered with code: " + response.status);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          role: 'model',
          parts: [{ text: "Oops, my climate database experienced an uplink delay. Please make sure your server is online, or try typing again!" }],
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="w-[360px] sm:w-[400px] h-[550px] bg-white dark:bg-slate-900 border border-emerald-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col mb-4 border-b-4 border-b-emerald-600 border-r-4 border-r-emerald-600/35"
          >
            {/* Header section panel */}
            <div className="bg-emerald-800 p-4.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-700/60 flex items-center justify-center border border-emerald-500/30">
                  <Sparkles className="w-4.5 h-4.5 text-emerald-300 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-black tracking-tight flex items-center gap-1.5 leading-none">
                    GreenMind AI <span className="px-1.5 py-0.5 bg-emerald-600 text-[9px] font-mono font-bold rounded-md">GUIDE</span>
                  </h3>
                  <span className="text-[10px] text-emerald-200/80 font-medium">Smart Sustainability Advisor</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button 
                  onClick={clearChatHistory} 
                  title="Clear history"
                  className="p-1.5 rounded-lg hover:bg-emerald-700/50 text-emerald-200 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={handleChatOpenToggle} 
                  className="p-1.5 rounded-lg hover:bg-emerald-700/50 text-emerald-200 transition cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Main scroll message list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/40 text-left">
              
              {/* Context target alert banner */}
              <div className="p-3 bg-emerald-500/10 dark:bg-emerald-950/20 rounded-2xl border border-emerald-600/20 text-[11px] text-emerald-800 dark:text-emerald-400 flex items-start gap-1.5 leading-relaxed">
                <Lightbulb className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5" />
                <span>Need some ideas? Click any of the quick-prompt tags below to receive quick climate recipes instantly!</span>
              </div>

              {messages.map((msg) => {
                const isModel = msg.role === 'model';
                return (
                  <div key={msg.id} className={`flex ${isModel ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                      isModel 
                        ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-800 shadow-sm rounded-tl-none' 
                        : 'bg-emerald-700 text-white shadow-md shadow-emerald-700/5 rounded-tr-none'
                    }`}>
                      {msg.parts[0].text}
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl rounded-tl-none p-3.5 flex items-center gap-1.5 shadow-sm">
                    <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick action prompts chips slider */}
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth">
              {quickPrompts.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(chip.text)}
                  className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:text-emerald-800 dark:hover:text-emerald-400 text-slate-600 dark:text-slate-300 font-bold text-[10px] rounded-full border border-slate-100 dark:border-slate-700 transition cursor-pointer whitespace-nowrap grow-0 shrink-0"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Bottom input area container */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputMsg);
              }}
              className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-2"
            >
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="Ask what steps to take next..."
                className="flex-1 px-4 py-2 border border-slate-100 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 dark:text-white text-xs font-medium focus:outline-none focus:border-emerald-700"
              />
              <button
                type="submit"
                disabled={!inputMsg.trim() || isTyping}
                className="w-9 h-9 shrink-0 bg-emerald-700 disabled:bg-slate-100 dark:disabled:bg-slate-800 hover:bg-emerald-800 disabled:text-slate-400 text-white rounded-xl flex items-center justify-center transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Float bubble trigger button */}
      <motion.button
        onClick={handleChatOpenToggle}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className={`w-14 h-14 bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-800 cursor-pointer transition border-3 hover:border-emerald-600 border-white dark:border-slate-900 ${
          isOpen ? 'rotate-90 bg-slate-800 hover:bg-slate-900' : ''
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <div className="relative">
            <MessageSquare className="w-5.5 h-5.5" />
            <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-red-500 rounded-full border border-white animate-ping" />
            <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-red-500 rounded-full border border-white" />
          </div>
        )}
      </motion.button>
    </div>
  );
};
