import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generatePath } from '../services/api';
import { Loader2, Zap, Users } from 'lucide-react';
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
    if (!goal) return toast.error("Please enter a task.");
    
    setLoading(true);
    const toastId = toast.loading('Generating your deployment path...');

    try {
      const data = await generatePath(goal, skillLevel, timePerDay);
      localStorage.removeItem('pathwise_completed_tasks');
      setRoadmap(data);
      toast.success('Deployment path generated!', { id: toastId });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate path. Please try again.', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="max-w-xl mx-auto mt-12 bg-white border border-orange-200 rounded-3xl shadow-xl shadow-orange-100/60 p-8 text-center relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400"></div>

      <div className="mx-auto bg-orange-100 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 shadow-md shadow-orange-200/50">
        <Users className="text-orange-500" size={40} />
      </div>
      <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-600 mb-4">
        Rapid Volunteer Deployment
      </h1>
      <p className="text-gray-500 mb-10 text-lg">
        Enter the urgent NGO task. Our AI will analyze your skills and build a rapid training deployment path.
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-6 text-left">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">What is the urgent NGO task?</label>
          <input 
            type="text" 
            className="w-full bg-orange-50/50 border border-orange-200 rounded-xl px-5 py-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all placeholder:text-gray-400"
            placeholder="e.g. Disaster Relief Logistics, Basic First Aid" 
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Current Skill Level</label>
          <select 
            className="w-full bg-orange-50/50 border border-orange-200 rounded-xl px-5 py-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all" 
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
          <label className="block text-sm font-semibold text-gray-700 mb-2">Time Available Per Day</label>
          <select 
            className="w-full bg-orange-50/50 border border-orange-200 rounded-xl px-5 py-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all" 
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
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-4 px-4 rounded-xl transition-all shadow-lg hover:shadow-orange-300/50 flex items-center justify-center gap-2" 
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : <Zap size={20} className="text-yellow-200" />}
            {loading ? 'Processing...' : 'Generate Deployment Path'}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}

export default Onboarding;
