import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Submit new feedback
export const submitFeedback = async (feedbackData) => {
  const response = await API.post('/feedback', feedbackData);
  return response.data;
};

// Get all feedback records
export const getFeedback = async () => {
  const response = await API.get('/feedback');
  return response.data;
};

// Get a single feedback record by ID
export const getFeedbackById = async (id) => {
  const response = await API.get(`/feedback/${id}`);
  return response.data;
};

// Delete a feedback record by ID
export const deleteFeedback = async (id) => {
  const response = await API.delete(`/feedback/${id}`);
  return response.data;
};

export default API;
