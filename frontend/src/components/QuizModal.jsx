import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, XCircle } from 'lucide-react';

function QuizModal({ isOpen, questions, title, description, onSubmit, onClose, mode = 'assessment' }) {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  if (!isOpen || !questions || questions.length === 0) return null;

  const currentQuestion = questions[currentQuestionIdx];

  const handleSelectOption = (option) => {
    if (showFeedback) return;

    const newAnswers = { ...answers, [currentQuestion.id || currentQuestionIdx]: option };
    setAnswers(newAnswers);

    if (mode === 'practice') {
      // Immediate feedback for practice problems
      const correct = option === currentQuestion.correctAnswer;
      setIsCorrect(correct);
      setShowFeedback(true);
      
      setTimeout(() => {
        onSubmit(correct);
        setShowFeedback(false);
      }, 3000);
    } else {
      // Assessment mode: go to next or submit
      if (currentQuestionIdx < questions.length - 1) {
        setCurrentQuestionIdx(prev => prev + 1);
      } else {
        // Prepare array of { question, answer, correctAnswer } for backend evaluation
        const evaluationPayload = questions.map((q, i) => ({
          question: q.question,
          userAnswer: newAnswers[q.id || i],
          correctAnswer: q.correctAnswer
        }));
        onSubmit(evaluationPayload);
      }
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-gray-900 border border-gray-700/50 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-800 bg-gray-800/30 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-white">{title}</h2>
              {description && <p className="text-sm text-gray-400 mt-1">{description}</p>}
            </div>
            {mode === 'assessment' && (
              <div className="text-sm font-medium text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full">
                {currentQuestionIdx + 1} / {questions.length}
              </div>
            )}
            {onClose && (
              <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 transition-colors">
                <X size={20} />
              </button>
            )}
          </div>

          {/* Body */}
          <div className="p-8">
            <h3 className="text-xl font-semibold text-gray-200 mb-8 leading-relaxed">
              {currentQuestion.question}
            </h3>

            <div className="space-y-4">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = answers[currentQuestion.id || currentQuestionIdx] === option;
                
                let btnStyle = "bg-gray-800 border-gray-700 hover:border-blue-500 hover:bg-gray-700/50 text-gray-300";
                
                if (showFeedback && mode === 'practice') {
                  if (option === currentQuestion.correctAnswer) {
                    btnStyle = "bg-green-500/20 border-green-500 text-green-300";
                  } else if (isSelected) {
                    btnStyle = "bg-red-500/20 border-red-500 text-red-300";
                  }
                } else if (isSelected) {
                  btnStyle = "bg-blue-600 border-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]";
                }

                return (
                  <motion.button
                    whileHover={{ scale: showFeedback ? 1 : 1.02 }}
                    whileTap={{ scale: showFeedback ? 1 : 0.98 }}
                    key={idx}
                    onClick={() => handleSelectOption(option)}
                    disabled={showFeedback}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${btnStyle}`}
                  >
                    {option}
                  </motion.button>
                );
              })}
            </div>

            {showFeedback && mode === 'practice' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-6 p-4 rounded-xl flex items-start gap-3 ${isCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}
              >
                {isCorrect ? <CheckCircle className="text-green-400 shrink-0" /> : <XCircle className="text-red-400 shrink-0" />}
                <div>
                  <p className={`font-semibold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                    {isCorrect ? 'Correct! Great job.' : 'Not quite right.'}
                  </p>
                  <p className="text-sm text-gray-300 mt-1">{currentQuestion.explanation}</p>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default QuizModal;
