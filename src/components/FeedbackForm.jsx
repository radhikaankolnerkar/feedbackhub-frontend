import { useState } from 'react';
import { submitFeedback } from '../services/api';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  subject: '',
  rating: 0,
  message: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function FeedbackForm({ onFeedbackSubmitted }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required.';
    }

    if (formData.rating < 1 || formData.rating > 5) {
      newErrors.rating = 'Please select a rating between 1 and 5 stars.';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Feedback message is required.';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Feedback message must contain at least 10 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (statusMessage.text) {
      setStatusMessage({ type: '', text: '' });
    }
  };

  const handleRatingSelect = (value) => {
    setFormData((prev) => ({ ...prev, rating: value }));
    if (errors.rating) {
      setErrors((prev) => ({ ...prev, rating: '' }));
    }
    if (statusMessage.text) {
      setStatusMessage({ type: '', text: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: '', text: '' });

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await submitFeedback({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        rating: formData.rating,
        message: formData.message.trim(),
      });

      setFormData(INITIAL_FORM);
      setHoveredRating(0);
      setErrors({});
      setStatusMessage({
        type: 'success',
        text: 'Thank you! Your feedback has been submitted successfully.',
      });

      if (onFeedbackSubmitted) {
        await onFeedbackSubmitted();
      }
    } catch (error) {
      const serverMessage =
        error.response?.data?.message ||
        'Unable to submit feedback. Please verify the backend server is running.';
      setStatusMessage({
        type: 'error',
        text: serverMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayRating = hoveredRating || formData.rating;

  return (
    <section id="submit-feedback" className="form-section">
      <div className="card form-card">
        <div className="card-header">
          <h2>Share Your Experience</h2>
          <p>Fill out the form below and let us know how we are doing.</p>
        </div>

        {statusMessage.text && (
          <div
            className={`alert ${
              statusMessage.type === 'success' ? 'alert-success' : 'alert-error'
            }`}
            role="status"
          >
            <span>{statusMessage.text}</span>
            <button
              type="button"
              className="alert-close"
              aria-label="Dismiss notification"
              onClick={() => setStatusMessage({ type: '', text: '' })}
            >
              ×
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="feedback-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name."
                value={formData.fullName}
                onChange={handleChange}
                className={errors.fullName ? 'input-error' : ''}
              />
              {errors.fullName && <span className="error-text">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email address."
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? 'input-error' : ''}
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="subject">Subject</label>
            <input
              id="subject"
              name="subject"
              type="text"
              placeholder="Enter feedback subject."
              value={formData.subject}
              onChange={handleChange}
              className={errors.subject ? 'input-error' : ''}
            />
            {errors.subject && <span className="error-text">{errors.subject}</span>}
          </div>

          <div className="form-group">
            <label>Rating</label>
            <div
              className="star-rating-input"
              onMouseLeave={() => setHoveredRating(0)}
              role="radiogroup"
              aria-label="Select a rating from 1 to 5 stars"
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star-btn ${star <= displayRating ? 'active' : ''}`}
                  onClick={() => handleRatingSelect(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  aria-label={`Rate ${star} out of 5 stars`}
                  aria-checked={formData.rating === star}
                  role="radio"
                >
                  ★
                </button>
              ))}
              <span className="rating-label">
                {formData.rating > 0 ? `${formData.rating} / 5` : 'Select a rating'}
              </span>
            </div>
            {errors.rating && <span className="error-text">{errors.rating}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="message">Feedback Message</label>
            <textarea
              id="message"
              name="message"
              rows="4"
              placeholder="Tell us about your experience."
              value={formData.message}
              onChange={handleChange}
              className={errors.message ? 'input-error' : ''}
            />
            <div className="field-footer">
              {errors.message ? (
                <span className="error-text">{errors.message}</span>
              ) : (
                <span className="helper-text">Minimum 10 characters</span>
              )}
              <span className="char-count">{formData.message.trim().length} chars</span>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default FeedbackForm;
