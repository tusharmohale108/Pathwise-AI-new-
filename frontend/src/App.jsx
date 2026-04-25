import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Mentor from './pages/Mentor';
import { BookOpen } from 'lucide-react';

function NavLinks({ roadmap }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'text-blue-400 font-semibold' : 'text-gray-400 hover:text-gray-200';

  return (
    <div className="flex gap-6 items-center">
      <Link to="/" className={`transition-colors ${isActive('/')}`}>Onboarding</Link>
      {roadmap && <Link to="/dashboard" className={`transition-colors ${isActive('/dashboard')}`}>Dashboard</Link>}
      {roadmap && <Link to="/mentor" className={`transition-colors ${isActive('/mentor')}`}>AI Mentor</Link>}
    </div>
  );
}

function App() {
  const [roadmap, setRoadmap] = useState(null);

  return (
    <Router>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen flex flex-col">
        <Toaster position="top-right" toastOptions={{ className: 'bg-gray-800 text-white border border-gray-700' }} />
        <nav className="flex justify-between items-center py-4 mb-8 border-b border-gray-800">
          <h2 className="text-xl font-bold flex items-center gap-2 text-white">
            <BookOpen className="text-blue-500" /> PathWise AI
          </h2>
          <NavLinks roadmap={roadmap} />
        </nav>
        
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Onboarding setRoadmap={setRoadmap} />} />
            <Route path="/dashboard" element={<Dashboard roadmap={roadmap} setRoadmap={setRoadmap} />} />
            <Route path="/mentor" element={<Mentor />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
