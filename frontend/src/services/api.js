import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api/v1';

export const generatePath = async (goal, skillLevel, timePerDay) => {
  const response = await axios.post(`${API_BASE_URL}/roadmap/generate`, {
    goal,
    skillLevel,
    timePerDay
  });
  return response.data;
};

export const chatWithMentor = async (message, history) => {
  const response = await axios.post(`${API_BASE_URL}/chat`, {
    message,
    history
  });
  return response.data;
};

export const adaptPath = async (currentRoadmap, performance) => {
  const response = await axios.post(`${API_BASE_URL}/roadmap/adapt`, {
    currentRoadmap,
    performance
  });
  return response.data;
};

export const generateQuiz = async (goal) => {
  const response = await axios.post(`${API_BASE_URL}/assessment/generate`, { goal });
  return response.data;
};

export const evaluateAndGenerateRoadmap = async (goal, answers, timePerDay) => {
  const response = await axios.post(`${API_BASE_URL}/assessment/evaluate`, { goal, answers, timePerDay });
  return response.data;
};

export const generatePracticeProblem = async (moduleContext) => {
  const response = await axios.post(`${API_BASE_URL}/practice/generate`, { moduleContext });
  return response.data;
};
