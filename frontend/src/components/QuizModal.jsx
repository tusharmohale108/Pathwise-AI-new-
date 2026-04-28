import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, XCircle } from 'lucide-react';

function QuizModal({ isOpen, questions, title, description, onSubmit, onClose, mode = 'assessment' }) {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [practiceScore, setPracticeScore] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentQuestionIdx(0);
      setAnswers({});
      setShowFeedback(false);
      setIsCorrect(false);
      setPracticeScore(0);
    }
  }, [isOpen]);

  if (!isOpen || !questions || questions.length === 0) return null;

  const currentQuestion = questions[currentQuestionIdx];

  const handleSelectOption = (option) => {
    if (showFeedback) return;

    const newAnswers = { ...answers, [currentQuestion.id || currentQuestionIdx]: option };
    setAnswers(newAnswers);

    if (mode === 'practice') {
      const correct = option === currentQuestion.correctAnswer;
      setIsCorrect(correct);
      setShowFeedback(true);
      
      const newScore = correct ? practiceScore + 1 : practiceScore;
      setPracticeScore(newScore);
      
      setTimeout(() => {
        if (currentQuestionIdx < questions.length - 1) {
          setCurrentQuestionIdx(prev => prev + 1);
          setShowFeedback(false);
        } else {
          const passed = newScore >= Math.ceil(questions.length / 2);
          onSubmit(passed);
          setShowFeedback(false);
        }
      }, 3000);
    } else {
      if (currentQuestionIdx < questions.length - 1) {
        setCurrentQuestionIdx(prev => prev + 1);
      } else {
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
          className="absolute inset-0 bg-black/30 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white border border-orange-200 rounded-2xl shadow-2xl shadow-orange-200/30 w-full max-w-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="p-6 border-b border-orange-100 bg-orange-50/60 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-800">{title}</h2>
              {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
            </div>
            <div className="text-sm font-medium text-orange-600 bg-orange-100 px-3 py-1 rounded-full">
              {currentQuestionIdx + 1} / {questions.length}
            </div>
            {onClose && (
              <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-orange-100 transition-colors">
                <X size={20} />
              </button>
            )}
          </div>

          {/* Body */}
          <div className="p-8">
            <h3 className="text-xl font-semibold text-gray-700 mb-8 leading-relaxed">
              {currentQuestion.question}
            </h3>

            <div className="space-y-4">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = answers[currentQuestion.id || currentQuestionIdx] === option;
                
                let btnStyle = "bg-white border-orange-200 hover:border-orange-400 hover:bg-orange-50 text-gray-700";
                
                if (showFeedback && mode === 'practice') {
                  if (option === currentQuestion.correctAnswer) {
                    btnStyle = "bg-green-50 border-green-400 text-green-700";
                  } else if (isSelected) {
                    btnStyle = "bg-red-50 border-red-400 text-red-700";
                  }
                } else if (isSelected) {
                  btnStyle = "bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-200";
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
                className={`mt-6 p-4 rounded-xl flex items-start gap-3 ${isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}
              >
                {isCorrect ? <CheckCircle className="text-green-500 shrink-0" /> : <XCircle className="text-red-500 shrink-0" />}
                <div>
                  <p className={`font-semibold ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                    {isCorrect ? 'Correct! Great job.' : 'Not quite right.'}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">{currentQuestion.explanation}</p>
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
