import { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import FeedbackForm from './components/FeedbackForm';
import FeedbackList from './components/FeedbackList';
import { getFeedback } from './services/api';
import './App.css';

function App() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFeedbacks = useCallback(async () => {
    try {
      setError('');
      const response = await getFeedback();
      setFeedbacks(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not connect to the server. Make sure the backend is running on port 5000.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeedbacks();
  }, [fetchFeedbacks]);

  return (
    <div className="app-shell">
      <Navbar />

      <main className="main-content">
        <section id="home" className="hero-section container">
          <span className="hero-pill">Feedback Management System</span>
          <h1 className="hero-title">WE VALUE YOUR FEEDBACK</h1>
          <p className="hero-subtitle">
            Your thoughts help us improve. Share your experience with us.
          </p>
        </section>

        <div className="container content-stack">
          <FeedbackForm onFeedbackSubmitted={fetchFeedbacks} />
          <FeedbackList
            feedbacks={feedbacks}
            loading={loading}
            error={error}
            onFeedbackDeleted={fetchFeedbacks}
          />
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>© {new Date().getFullYear()} FeedbackHub. Built with the MERN Stack.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
