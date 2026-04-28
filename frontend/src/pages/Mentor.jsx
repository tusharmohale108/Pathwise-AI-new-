import React, { useState, useRef, useEffect } from 'react';
import { chatWithMentor } from '../services/api';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function Mentor() {
  const [messages, setMessages] = useState([
    { role: 'model', parts: [{ text: "Hi there! I'm your VolunteerLink Field Assistant. How can I help you with your deployment tasks today?" }] }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', parts: [{ text: input }] };
    const newHistory = [...messages, userMessage];
    
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      const apiHistory = messages
        .filter((msg, idx) => !(idx === 0 && msg.role === 'model'))
        .map(msg => ({
          role: msg.role,
          parts: msg.parts.map(p => ({ text: p.text }))
        }));

      const data = await chatWithMentor(input, apiHistory);
      
      setMessages([...newHistory, { role: 'model', parts: [{ text: data.response }] }]);
    } catch (err) {
      console.error(err);
      setMessages([...newHistory, { role: 'model', parts: [{ text: "Sorry, I'm having trouble connecting to the server right now." }] }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card max-w-4xl mx-auto h-[75vh] flex flex-col p-0 overflow-hidden border border-orange-200 bg-white shadow-xl shadow-orange-100/40"
    >
      {/* Header */}
      <div className="p-4 border-b border-orange-100 bg-orange-50/60 flex items-center gap-3 relative z-10">
        <div className="bg-orange-100 p-2 rounded-full shadow-sm">
          <Bot className="text-orange-500" size={24} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">Field Assistant</h2>
          <p className="text-xs text-green-600 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Online</p>
        </div>
      </div>
      
      {/* Chat History */}
      <div className="flex-grow overflow-y-auto p-6 space-y-6 bg-orange-50/30">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-md ${isUser ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-br-sm' : 'bg-white text-gray-700 border border-orange-100 rounded-bl-sm'}`}>
                  <div className="flex items-center gap-2 mb-1 text-xs opacity-70">
                    {isUser ? <><User size={12} /> You</> : <><Bot size={12} /> VolunteerLink Assistant</>}
                  </div>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {msg.parts[0].text}
                  </div>
                </div>
              </motion.div>
            );
          })}
          
          {loading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-orange-100 rounded-2xl rounded-bl-sm px-5 py-4 flex items-center gap-3 shadow-md">
                <Loader2 className="animate-spin text-orange-500" size={16} />
                <span className="text-sm text-gray-400">Assistant is thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input Area */}
      <div className="p-4 bg-white border-t border-orange-100 relative z-10">
        <form onSubmit={handleSend} className="flex gap-3">
          <input 
            type="text" 
            placeholder="Ask a question about your deployment tasks..." 
            className="flex-grow bg-orange-50/50 border border-orange-200 rounded-full px-5 py-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-shadow placeholder:text-gray-400"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit" 
            disabled={loading || !input.trim()} 
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full p-3 flex items-center justify-center transition-all shadow-lg hover:shadow-orange-300/50"
          >
            <Send size={18} />
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}

export default Mentor;
