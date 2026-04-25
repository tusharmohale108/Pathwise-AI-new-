import React, { useState, useRef, useEffect } from 'react';
import { chatWithMentor } from '../services/api';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function Mentor() {
  const [messages, setMessages] = useState([
    { role: 'model', parts: [{ text: "Hi there! I'm your PathWise AI Mentor. How can I help you with your learning goals today?" }] }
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
      className="card max-w-4xl mx-auto h-[75vh] flex flex-col p-0 overflow-hidden border border-gray-700/50 bg-gray-900/60 backdrop-blur-xl shadow-[0_0_40px_rgba(0,0,0,0.5)]"
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-800 bg-gray-800/80 backdrop-blur-md flex items-center gap-3 relative z-10">
        <div className="bg-blue-500/20 p-2 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.3)]">
          <Bot className="text-blue-400" size={24} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">AI Mentor</h2>
          <p className="text-xs text-green-400 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span> Online</p>
        </div>
      </div>
      
      {/* Chat History */}
      <div className="flex-grow overflow-y-auto p-6 space-y-6 bg-gray-900/40">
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
                <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-lg ${isUser ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-sm' : 'bg-gray-800/80 backdrop-blur-sm text-gray-200 border border-gray-700/50 rounded-bl-sm'}`}>
                  <div className="flex items-center gap-2 mb-1 text-xs opacity-70">
                    {isUser ? <><User size={12} /> You</> : <><Bot size={12} /> PathWise Mentor</>}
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
              <div className="bg-gray-800/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl rounded-bl-sm px-5 py-4 flex items-center gap-3 shadow-lg">
                <Loader2 className="animate-spin text-blue-400" size={16} />
                <span className="text-sm text-gray-400">Mentor is thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input Area */}
      <div className="p-4 bg-gray-800/80 backdrop-blur-md border-t border-gray-700 relative z-10">
        <form onSubmit={handleSend} className="flex gap-3">
          <input 
            type="text" 
            placeholder="Ask a question about your learning journey..." 
            className="flex-grow bg-gray-900 border border-gray-700 rounded-full px-5 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow shadow-inner"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit" 
            disabled={loading || !input.trim()} 
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full p-3 flex items-center justify-center transition-all shadow-lg"
          >
            <Send size={18} />
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}

export default Mentor;
