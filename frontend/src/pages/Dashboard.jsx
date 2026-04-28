import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle, Circle, Award, MessageCircle, RefreshCw, Zap, SkipBack, PlayCircle, BookOpen, ExternalLink, GraduationCap, Target } from 'lucide-react';
import { adaptPath, generatePracticeProblem } from '../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import QuizModal from '../components/QuizModal';

function Dashboard({ roadmap, setRoadmap }) {
  const navigate = useNavigate();
  
  const [completedTasks, setCompletedTasks] = useState(() => {
    const saved = localStorage.getItem('pathwise_completed_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [isAdapting, setIsAdapting] = useState(false);
  
  // Practice Problem State
  const [practiceProblem, setPracticeProblem] = useState(null);
  const [isPracticeOpen, setIsPracticeOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('pathwise_completed_tasks', JSON.stringify(completedTasks));
  }, [completedTasks]);

  useEffect(() => {
    // When a new roadmap is loaded, sync from localStorage (which was cleared on generation)
    const saved = localStorage.getItem('pathwise_completed_tasks');
    setCompletedTasks(saved ? JSON.parse(saved) : []);
  }, [roadmap]);

  const triggerCheckpoint = async (mIdx) => {
    const moduleData = roadmap.modules[mIdx];
    const toastId = toast.loading('Unlocking Module Checkpoint...');
    try {
      const problems = await generatePracticeProblem(moduleData);
      setPracticeProblem(problems);
      setIsPracticeOpen(true);
      toast.dismiss(toastId);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load checkpoint.', { id: toastId });
    }
  };

  const toggleTask = (taskId) => {
    const [mIdxStr] = taskId.split('-');
    const mIdx = parseInt(mIdxStr, 10);

    setCompletedTasks(prev => {
      let nextState;
      if (prev.includes(taskId)) {
        nextState = prev.filter(id => id !== taskId);
      } else {
        nextState = [...prev, taskId];
        
        // Check module completion
        if (roadmap?.modules) {
          const moduleTasks = roadmap.modules[mIdx]?.tasks || [];
          const moduleTaskIds = moduleTasks.map((_, i) => `${mIdx}-${i}`);
          
          const isModuleComplete = moduleTaskIds.every(id => nextState.includes(id));
          const wasModuleComplete = moduleTaskIds.every(id => prev.includes(id));

          if (isModuleComplete && !wasModuleComplete) {
            setTimeout(() => triggerCheckpoint(mIdx), 500);
          }
        }
      }
      return nextState;
    });
  };

  const handleAdapt = async (performance) => {
    setIsAdapting(true);
    const toastId = toast.loading('Reorganizing your mission...');
    try {
      const updatedRoadmap = await adaptPath(roadmap, performance);
      setRoadmap(updatedRoadmap);
      toast.success('Mission reorganized successfully!', { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error('Failed to reorganize mission.', { id: toastId });
    } finally {
      setIsAdapting(false);
    }
  };

  const handlePracticeSubmit = async (isCorrect) => {
    setIsPracticeOpen(false);
    if (isCorrect) {
       toast.success("Awesome job! You've mastered this phase.");
    } else {
       toast.error("Looks like you struggled. Adapting your path...", { duration: 4000 });
       handleAdapt('skipped');
    }
  };

  if (!roadmap) {
    return (
      <div className="card max-w-lg mx-auto mt-16 text-center">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">No Deployment Path Found</h2>
        <p className="text-gray-500 mb-8">You need to generate a deployment path first to see your mission dashboard.</p>
        <button className="btn-primary w-full" onClick={() => navigate('/')}>Deploy Now</button>
      </div>
    );
  }

  // Calculate daily tasks
  let dailyTasks = [];
  for (let mIdx = 0; mIdx < roadmap.modules?.length; mIdx++) {
    const module = roadmap.modules[mIdx];
    const moduleTasks = module.tasks || [];
    const incompleteInModule = moduleTasks.map((t, tIdx) => ({
      id: `${mIdx}-${tIdx}`,
      text: t,
      completed: completedTasks.includes(`${mIdx}-${tIdx}`)
    })).filter(t => !t.completed);

    if (incompleteInModule.length > 0) {
      dailyTasks = incompleteInModule.slice(0, 3);
      break;
    }
  }

  const allDone = dailyTasks.length === 0;

  let totalTasks = 0;
  roadmap.modules?.forEach(mod => {
    totalTasks += mod.tasks?.length || 0;
  });
  const completedCount = completedTasks.length;
  const progressPercentage = totalTasks === 0 ? 0 : Math.round((completedCount / totalTasks) * 100);

  const getResourceIcon = (type) => {
    switch(type?.toLowerCase()) {
      case 'video': return <PlayCircle size={16} />;
      case 'course': case 'manual': return <GraduationCap size={16} />;
      default: return <BookOpen size={16} />;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 lg:grid-cols-3 gap-8"
    >
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-8">
        
        {/* Header Card */}
        <motion.div variants={itemVariants} className="bg-white rounded-2xl border border-orange-200 p-8 shadow-lg shadow-orange-100/40 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400"></div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3 mb-2 text-gray-800">
            <Award className="text-orange-500" size={36} />
            {roadmap.roadmapTitle}
          </h1>
          <p className="text-gray-500 mb-6 font-medium">Estimated Time: {roadmap.estimatedWeeks} weeks</p>

          {roadmap.skillGapReport && (
            <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl">
              <h3 className="text-sm font-bold text-orange-600 uppercase tracking-wider mb-1 flex items-center gap-2">
                <Target size={16} /> Skill Gap Analysis
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">{roadmap.skillGapReport}</p>
            </div>
          )}

          {/* Progress Bar */}
          <div className="bg-orange-50/80 p-5 rounded-xl border border-orange-100">
            <div className="flex justify-between mb-3">
              <span className="font-semibold text-gray-700">Overall Progress</span>
              <span className="text-orange-600 font-bold">{progressPercentage}%</span>
            </div>
            <div className="h-3 w-full bg-orange-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-orange-400 to-amber-400 transition-all duration-1000 ease-out rounded-full"
                style={{ width: `${progressPercentage}%` }} 
              />
            </div>
            <p className="text-gray-400 text-sm mt-3 text-right font-medium">
              {completedCount} of {totalTasks} tasks completed
            </p>
          </div>
        </motion.div>

        {/* Modules List */}
        <motion.div variants={itemVariants}>
          <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b border-orange-200 pb-3">Deployment Preparation Phases</h2>
          <div className="space-y-6">
            {roadmap.modules?.map((mod, mIdx) => (
              <motion.div 
                key={mIdx} 
                variants={itemVariants}
                className="bg-white rounded-2xl border border-orange-100 p-6 transition-all hover:border-orange-300 hover:shadow-md hover:shadow-orange-100/40"
              >
                <h3 className="text-xl font-bold text-orange-600 mb-2">
                  Week {mod.week}: {mod.title}
                </h3>
                <p className="text-gray-500 text-sm mb-5 leading-relaxed">{mod.description}</p>
                
                <ul className="space-y-2 mb-6">
                  {mod.tasks?.map((task, tIdx) => {
                    const taskId = `${mIdx}-${tIdx}`;
                    const isCompleted = completedTasks.includes(taskId);
                    return (
                      <motion.li 
                        whileHover={{ x: 4 }}
                        key={taskId} 
                        className={`flex items-start gap-3 p-2.5 rounded-xl cursor-pointer transition-colors hover:bg-orange-50 ${isCompleted ? 'opacity-50 line-through' : ''}`}
                        onClick={() => toggleTask(taskId)}
                      >
                        {isCompleted ? (
                          <CheckCircle size={20} className="text-orange-500 mt-0.5 flex-shrink-0" />
                        ) : (
                          <Circle size={20} className="text-gray-300 mt-0.5 flex-shrink-0" />
                        )}
                        <span className="text-gray-700">{task}</span>
                      </motion.li>
                    );
                  })}
                </ul>

                {/* Resources */}
                {mod.resources && mod.resources.length > 0 && (
                  <div className="bg-orange-50/60 rounded-xl p-4 border border-orange-100">
                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Recommended Resources</h4>
                    <div className="flex flex-wrap gap-3">
                      {mod.resources.map((res, rIdx) => (
                        <a 
                          key={rIdx} 
                          href={res.link} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-2 bg-white hover:bg-orange-50 border border-orange-200 text-gray-600 text-xs py-1.5 px-3 rounded-full transition-colors shadow-sm"
                        >
                          {getResourceIcon(res.type)}
                          <span>{res.title}</span>
                          <ExternalLink size={12} className="text-gray-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Sidebar */}
      <motion.div variants={itemVariants} className="lg:col-span-1">
        <div className="sticky top-8 space-y-6">
          
          {/* Daily Planner Widget */}
          <div className="bg-white rounded-2xl border border-orange-200 p-6 shadow-lg shadow-orange-100/40">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-2 text-gray-800">
              <Calendar size={20} className="text-orange-500" /> Daily Planner
            </h2>
            <p className="text-gray-400 text-sm mb-5">
              Focus on these tasks today to stay on track.
            </p>
            
            <div className="bg-orange-50/80 p-4 rounded-xl border border-orange-100">
              <h4 className="font-semibold mb-4 text-gray-700">Today's Focus</h4>
              {allDone ? (
                <p className="text-green-600 text-sm flex items-center gap-2 font-medium">
                  <Award size={18} /> All tasks completed! Great job!
                </p>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {dailyTasks.map((task) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        key={task.id} 
                        className="flex items-start gap-3 cursor-pointer group"
                        onClick={() => toggleTask(task.id)}
                      >
                        <Circle size={18} className="text-orange-400 mt-0.5 flex-shrink-0 group-hover:text-orange-600 transition-colors" />
                        <span className="text-sm text-gray-600 group-hover:text-gray-800 transition-colors">{task.text}</span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
            
            <button className="btn-secondary w-full mt-6" onClick={() => navigate('/mentor')}>
              <MessageCircle size={18} /> Contact Field Assistant
            </button>
          </div>

          {/* Adapt Plan Widget */}
          <div className="bg-white rounded-2xl border-2 border-dashed border-orange-200 p-6 shadow-md">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-2 text-gray-800">
              <RefreshCw size={18} className={`text-orange-500 ${isAdapting ? "animate-spin" : ""}`} /> Reorganize Mission
            </h2>
            <p className="text-gray-400 text-sm mb-5">
              Task too difficult? Let AI dynamically adapt your training and workload.
            </p>
            <div className="space-y-3">
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 font-medium py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50" 
                disabled={isAdapting} 
                onClick={() => handleAdapt('fast')}
              >
                <Zap size={16} /> I'm moving fast! (Harder)
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-medium py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50" 
                disabled={isAdapting} 
                onClick={() => handleAdapt('skipped')}
              >
                <SkipBack size={16} /> Too much work (Easier)
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Module Checkpoint Modal */}
      <QuizModal 
        isOpen={isPracticeOpen}
        questions={practiceProblem}
        title="Module Checkpoint"
        description="Let's make sure you understood this phase before moving on."
        onSubmit={handlePracticeSubmit}
        mode="practice"
      />
    </motion.div>
  );
}

export default Dashboard;
