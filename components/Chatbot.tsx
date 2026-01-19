
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

interface Message {
  role: 'user' | 'model';
  text: string;
}

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: 'You are an AI Agricultural Expert. Provide concise, actionable, and scientific advice to modern farmers. Use emojis occasionally for a friendly feel. Keep responses practical.',
        }
      });

      let fullResponse = "";
      const stream = await chat.sendMessageStream({ message: input });
      
      setMessages(prev => [...prev, { role: 'model', text: '' }]);

      for await (const chunk of stream) {
        const chunkText = chunk.text;
        fullResponse += chunkText;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = fullResponse;
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Apologies, the expert engine is currently recalibrating. Please try again in a moment." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[120] size-16 rounded-full bg-primary text-white shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all animate-glow-pulse group"
      >
        <span className="material-symbols-outlined text-3xl group-hover:rotate-12 transition-transform">
          {isOpen ? 'close' : 'psychology'}
        </span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-[120] w-[90vw] sm:w-[400px] h-[500px] glass dark:bg-[#0c1a15]/95 rounded-[2.5rem] border border-primary/20 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
          <div className="bg-primary p-6 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-white/20 flex items-center justify-center">
                <span className="material-symbols-outlined">agriculture</span>
              </div>
              <div>
                <h4 className="font-display font-black text-sm uppercase tracking-widest">Kisan Expert AI</h4>
                <p className="text-[10px] font-bold opacity-70 tracking-tighter">Powered by Gemini 3</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
               <div className="size-2 bg-glow rounded-full animate-pulse" />
               <span className="text-[9px] font-black uppercase tracking-widest">ONLINE</span>
            </div>
          </div>

          <div className="flex-grow overflow-y-auto p-6 space-y-4 scrollbar-hide">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-40 space-y-4">
                 <span className="material-symbols-outlined text-5xl">chat_bubble</span>
                 <p className="text-xs font-black uppercase tracking-widest">Ask me anything about your crops, soil, or markets.</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-5 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-primary text-white rounded-tr-none shadow-lg' 
                    : 'bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-accent rounded-tl-none border border-primary/10'
                }`}>
                  {msg.text || (isTyping && i === messages.length - 1 ? '...' : '')}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-6 pt-0">
             <div className="flex items-center gap-2 glass dark:bg-white/5 border border-primary/10 rounded-2xl p-1.5 focus-within:border-primary/40 transition-all">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask for advice..."
                  className="flex-grow bg-transparent border-none py-3 px-4 text-xs font-bold text-slate-800 dark:text-white focus:outline-none"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="bg-primary hover:bg-secondary text-white size-10 rounded-xl flex items-center justify-center transition-all active:scale-90 disabled:opacity-30"
                >
                  <span className="material-symbols-outlined">send</span>
                </button>
             </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
