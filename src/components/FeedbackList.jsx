import { useState } from 'react';
import { deleteFeedback } from '../services/api';

function FeedbackList({ feedbacks, loading, error, onFeedbackDeleted }) {
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const formatDate = (dateString) => {
    if (!dateString) return 'Just now';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;

    const targetId = confirmTarget._id;
    setDeletingId(targetId);
    setDeleteError('');

    try {
      await deleteFeedback(targetId);
      setConfirmTarget(null);
      if (onFeedbackDeleted) {
        await onFeedbackDeleted();
      }
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || 'Failed to delete feedback. Please try again.'
      );
      setConfirmTarget(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section id="view-feedback" className="list-section">
      <div className="section-header">
        <div>
          <h2>Recent Feedback</h2>
          <p>See what others are saying about their experience.</p>
        </div>
        <span className="feedback-count-badge">
          {feedbacks.length} {feedbacks.length === 1 ? 'Review' : 'Reviews'}
        </span>
      </div>

      {deleteError && (
        <div className="alert alert-error" role="alert">
          <span>{deleteError}</span>
          <button
            type="button"
            className="alert-close"
            aria-label="Dismiss error"
            onClick={() => setDeleteError('')}
          >
            ×
          </button>
        </div>
      )}

      {loading ? (
        <div className="card state-card">
          <div className="spinner" aria-hidden="true" />
          <p>Loading feedback...</p>
        </div>
      ) : error ? (
        <div className="card state-card error-state">
          <p>{error}</p>
        </div>
      ) : feedbacks.length === 0 ? (
        <div className="card state-card empty-state">
          <div className="empty-icon" aria-hidden="true">
            💬
          </div>
          <h3>No Feedback Yet</h3>
          <p>Be the first to share your thoughts using the form above!</p>
        </div>
      ) : (
        <div className="feedback-grid">
          {feedbacks.map((item) => (
            <article key={item._id} className="card feedback-card">
              <div className="feedback-card-top">
                <div className="author-info">
                  <div className="avatar" aria-hidden="true">
                    {item.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="author-name">{item.fullName}</h3>
                    <span className="feedback-date">{formatDate(item.createdAt)}</span>
                  </div>
                </div>

                <div
                  className="card-stars"
                  aria-label={`Rated ${item.rating} out of 5 stars`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`display-star ${star <= item.rating ? 'filled' : ''}`}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>

              <h4 className="feedback-subject">{item.subject}</h4>
              <p className="feedback-message">{item.message}</p>

              <div className="feedback-card-footer">
                <button
                  type="button"
                  className="btn-delete"
                  onClick={() => setConfirmTarget(item)}
                  disabled={deletingId === item._id}
                >
                  {deletingId === item._id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {confirmTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="modal-card">
            <h3 id="delete-modal-title">Delete Feedback?</h3>
            <p>
              Are you sure you want to delete the feedback from{' '}
              <strong>{confirmTarget.fullName}</strong>? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmTarget(null)}
                disabled={Boolean(deletingId)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleConfirmDelete}
                disabled={Boolean(deletingId)}
              >
                {deletingId ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default FeedbackList;
