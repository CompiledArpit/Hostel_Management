import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { MessageSquare, X, Send, Bot, Sparkles, User } from 'lucide-react';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Greetings! I am **AURA**, the AI Hostel Intelligence Core. 🌌 How can I assist you in navigating the hostel ecosystem today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  const suggestedPrompts = [
    'What is for lunch today?',
    'How do I apply for a leave?',
    'What are the room amenities?',
    'How does roommate matching work?'
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    // Append User message
    setMessages(prev => [...prev, { sender: 'user', text: messageText }]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const response = await axios.post('/api/ai/chatbot', { message: messageText });
      if (response.data.success) {
        setMessages(prev => [...prev, { sender: 'bot', text: response.data.reply }]);
      }
    } catch (error) {
      console.error('Chatbot request failed', error);
      setMessages(prev => [...prev, { sender: 'bot', text: 'Error syncing with AURA AI engine. Please verify backend service operations.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  // Helper to parse simple markdown bold text **bold**
  const renderText = (txt) => {
    const parts = txt.split('**');
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-neonCyan">{part}</strong> : part);
  };

  return (
    <div className="fixed bottom-6 left-6 z-40 text-left font-sans">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full bg-gradient-to-tr from-neonCyan to-neonPurple text-darkBg flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_30px_rgba(6,182,212,0.6)] transform hover:scale-105 transition-all duration-300 animate-bounce"
        >
          <Bot className="h-6 w-6 text-slate-950" />
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="w-[360px] h-[500px] glass-panel border border-glassBorder rounded-3xl flex flex-col justify-between shadow-2xl overflow-hidden bg-slate-950/95 animate-fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-neonCyan/20 to-neonPurple/20 px-4 py-3 border-b border-glassBorder flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-neonCyan to-neonPurple flex items-center justify-center shadow-neon-cyan">
                <Bot className="h-4 w-4 text-darkBg" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200 tracking-wider">AURA COGNITIVE CORE</h4>
                <div className="flex items-center space-x-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyberGreen animate-pulse"></span>
                  <span className="text-[8px] uppercase tracking-widest font-bold text-slate-400">Quantum Link Live</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-all duration-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Dialogue log */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, index) => {
              const isBot = msg.sender === 'bot';
              return (
                <div key={index} className={`flex ${isBot ? 'justify-start' : 'justify-end'} items-start space-x-2`}>
                  {isBot && (
                    <div className="h-7 w-7 rounded-lg bg-slate-900 border border-glassBorder flex items-center justify-center shrink-0">
                      <Sparkles className="h-3.5 w-3.5 text-neonCyan" />
                    </div>
                  )}
                  <div className={`p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed ${
                    isBot 
                      ? 'bg-slate-900/60 border border-slate-800 text-slate-300' 
                      : 'bg-gradient-to-r from-neonCyan/25 to-neonPurple/15 border border-neonCyan/30 text-slate-200 font-medium'
                  }`}>
                    {renderText(msg.text)}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start items-center space-x-2">
                <div className="h-7 w-7 rounded-lg bg-slate-900 border border-glassBorder flex items-center justify-center animate-spin">
                  <Sparkles className="h-3.5 w-3.5 text-neonCyan" />
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/30 border border-slate-900 text-xs text-slate-500 animate-pulse">
                  AURA is computing response matrices...
                </div>
              </div>
            )}
          </div>

          {/* Dialogue input */}
          <div className="p-3 border-t border-slate-900 bg-slate-950 space-y-2">
            {/* Quick suggested chips */}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1 pb-1">
                {suggestedPrompts.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(p)}
                    className="text-[9px] font-bold text-slate-400 bg-slate-900/80 hover:bg-neonCyan/10 hover:text-neonCyan border border-glassBorder hover:border-neonCyan/35 py-1 px-2 rounded-lg transition-all duration-300"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center space-x-2 bg-slate-900/40 border border-glassBorder rounded-xl p-1">
              <input
                type="text"
                placeholder="Ask AURA anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 bg-transparent border-0 text-xs text-slate-200 placeholder-slate-500 focus:ring-0 focus:outline-none px-3"
              />
              <button
                onClick={() => handleSend()}
                className="p-2 rounded-lg bg-gradient-to-tr from-neonCyan to-neonPurple text-darkBg shadow-neon-cyan hover:scale-105 active:scale-95 transition-all duration-300"
              >
                <Send className="h-3.5 w-3.5 text-slate-950" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
