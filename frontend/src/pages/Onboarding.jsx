import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generatePath } from '../services/api';
import { Loader2, Zap, Brain } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

function Onboarding({ setRoadmap }) {
  const [goal, setGoal] = useState('');
  const [skillLevel, setSkillLevel] = useState('Beginner');
  const [timePerDay, setTimePerDay] = useState('1 hour');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!goal) return toast.error("Please enter a learning goal.");
    
    setLoading(true);
    const toastId = toast.loading('Generating your personalized roadmap...');

    try {
      const data = await generatePath(goal, skillLevel, timePerDay);
      setRoadmap(data);
      toast.success('Roadmap generated successfully!', { id: toastId });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate roadmap. Please try again.', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="max-w-xl mx-auto mt-12 bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-8 text-center relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

      <div className="mx-auto bg-blue-500/10 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
        <Brain className="text-blue-400" size={40} />
      </div>
      <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-4">
        Master Any Skill
      </h1>
      <p className="text-gray-400 mb-10 text-lg">
        Tell us what you want to learn. Our AI will analyze your request and build a hyper-personalized path.
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-6 text-left">
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-2">What is your exact learning goal?</label>
          <input 
            type="text" 
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-5 py-4 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-inner"
            placeholder="e.g. Master React JS, Learn Python for AI" 
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-2">Current Skill Level</label>
          <select 
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-5 py-4 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-inner" 
            value={skillLevel} 
            onChange={(e) => setSkillLevel(e.target.value)}
          >
            <option>Absolute Beginner</option>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-2">Time Available Per Day</label>
          <select 
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-5 py-4 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-inner" 
            value={timePerDay} 
            onChange={(e) => setTimePerDay(e.target.value)}
          >
            <option>30 minutes</option>
            <option>1 hour</option>
            <option>2 hours</option>
            <option>4+ hours</option>
          </select>
        </div>

        <div className="pt-6 space-y-4">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-4 px-4 rounded-xl transition-all shadow-lg hover:shadow-blue-500/25 flex items-center justify-center gap-2" 
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : <Zap size={20} className="text-yellow-300" />}
            {loading ? 'Processing...' : 'Generate My Roadmap'}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}

export default Onboarding;
