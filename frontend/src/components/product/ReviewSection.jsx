import { useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { RatingStars } from '../common/Bits';
import { formatDate } from '../../utils/format';

export default function ReviewSection({ productId, reviews, onReviewAdded }) {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const alreadyReviewed = reviews.some((r) => r.user?._id === user?._id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/products/${productId}/reviews`, { rating, comment });
      onReviewAdded(data.review);
      setComment('');
      setShowForm(false);
      showToast('Thank you for your review!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-unit-md">
        <h3 className="font-headline-md text-headline-md text-on-surface">
          Reviews ({reviews.length})
        </h3>
        {isAuthenticated && !alreadyReviewed && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="font-label-md text-label-md text-primary hover:underline"
          >
            {showForm ? 'Cancel' : 'Write a Review'}
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-surface-container-low rounded-xl p-unit-md mb-unit-lg flex flex-col gap-unit-sm"
        >
          <div className="flex items-center gap-2">
            <span className="font-label-md text-label-md text-on-surface-variant">Your rating:</span>
            {Array.from({ length: 5 }).map((_, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setRating(i + 1)}
                className="material-symbols-outlined text-2xl text-primary-container"
              >
                {i < rating ? 'star' : 'star_outline'}
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts about this piece..."
            rows={3}
            required
            className="w-full bg-white border border-outline-variant rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none font-body-md text-body-md resize-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="self-start shiny-gold-gradient text-white px-6 py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      )}

      {!isAuthenticated && (
        <p className="font-body-md text-sm text-on-surface-variant mb-unit-lg">
          Please log in to write a review.
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="font-body-md text-body-md text-on-surface-variant">
          No reviews yet. Be the first to share your thoughts on this piece.
        </p>
      ) : (
        <div className="flex flex-col gap-unit-md">
          {reviews.map((review) => (
            <div key={review._id} className="border-b border-outline-variant/30 pb-unit-md">
              <div className="flex items-center justify-between mb-1">
                <span className="font-label-md text-label-md text-on-surface">{review.name}</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant opacity-60">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              <RatingStars rating={review.rating} size="text-sm" />
              {review.verifiedPurchase && (
                <span className="inline-block ml-2 font-label-sm text-[10px] text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                  Verified Purchase
                </span>
              )}
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                {review.comment}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
