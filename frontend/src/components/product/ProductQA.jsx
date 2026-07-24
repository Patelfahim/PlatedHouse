import { useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';

export default function ProductQA({ productId, qas: initialQas }) {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const { showToast } = useToast();
  const [qas, setQas] = useState(initialQas || []);
  const [question, setQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [answerInputs, setAnswerInputs] = useState({});
  const [expandedId, setExpandedId] = useState(null);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/products/${productId}/qa`, { question });
      setQas((prev) => [data.qa, ...prev]);
      setQuestion('');
      showToast('Your question has been submitted!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnswer = async (qaId) => {
    const answer = answerInputs[qaId]?.trim();
    if (!answer) return;
    try {
      const { data } = await api.post(`/qa/${qaId}/answer`, { answer });
      setQas((prev) => prev.map((q) => (q._id === qaId ? data.qa : q)));
      setAnswerInputs((prev) => ({ ...prev, [qaId]: '' }));
      showToast('Answer posted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (qaId) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.delete(`/qa/${qaId}`);
      setQas((prev) => prev.filter((q) => q._id !== qaId));
      showToast('Question deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <section>
      <h3 className="font-headline-md text-headline-md text-on-surface mb-unit-md">
        Questions &amp; Answers ({qas.length})
      </h3>

      {isAuthenticated ? (
        <form onSubmit={handleAsk} className="flex gap-2 mb-unit-lg">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about this piece..."
            className="flex-1 input-field"
          />
          <button
            type="submit"
            disabled={submitting}
            className="shiny-gold-gradient text-white px-5 py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60 whitespace-nowrap"
          >
            Ask
          </button>
        </form>
      ) : (
        <p className="font-body-md text-sm text-on-surface-variant mb-unit-lg">
          <a href="/login" className="text-primary hover:underline">Log in</a> to ask a question.
        </p>
      )}

      {qas.length === 0 ? (
        <p className="font-body-md text-body-md text-on-surface-variant opacity-70">
          No questions yet. Be the first to ask!
        </p>
      ) : (
        <div className="flex flex-col gap-unit-md">
          {qas.map((qa) => (
            <div key={qa._id} className="border border-outline-variant/30 rounded-xl p-unit-md">
              <div className="flex items-start justify-between gap-2 mb-unit-sm">
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-primary text-lg mt-0.5">help</span>
                  <p className="font-body-md text-sm text-on-surface">{qa.question}</p>
                </div>
                <div className="flex gap-unit-sm flex-shrink-0">
                  {isAdmin && (
                    <button onClick={() => handleDelete(qa._id)} className="text-error font-label-sm text-xs hover:underline">
                      Delete
                    </button>
                  )}
                  <button
                    onClick={() => setExpandedId(expandedId === qa._id ? null : qa._id)}
                    className="font-label-sm text-label-sm text-primary hover:underline text-xs"
                  >
                    {qa.answers?.length > 0 ? `${qa.answers.length} answer(s)` : 'Answer'}
                  </button>
                </div>
              </div>
              <p className="font-label-sm text-[10px] text-on-surface-variant opacity-50 ml-7">
                Asked by {qa.name} · {formatDate(qa.createdAt)}
              </p>

              {(expandedId === qa._id || qa.answers?.length > 0) && (
                <div className="ml-7 mt-unit-sm flex flex-col gap-unit-sm">
                  {qa.answers?.map((ans, i) => (
                    <div key={i} className="bg-surface-container-low rounded-lg px-unit-sm py-2">
                      <div className="flex items-center gap-1 mb-1">
                        {ans.isAdmin && (
                          <span className="shiny-gold-gradient text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase">
                            Plated House
                          </span>
                        )}
                        <span className="font-label-sm text-[10px] text-on-surface-variant opacity-60">
                          {ans.name} · {formatDate(ans.createdAt)}
                        </span>
                      </div>
                      <p className="font-body-md text-sm text-on-surface">{ans.body}</p>
                    </div>
                  ))}

                  {isAuthenticated && expandedId === qa._id && (
                    <div className="flex gap-2 mt-1">
                      <input
                        value={answerInputs[qa._id] || ''}
                        onChange={(e) => setAnswerInputs((prev) => ({ ...prev, [qa._id]: e.target.value }))}
                        placeholder="Write an answer..."
                        className="flex-1 input-field text-sm"
                      />
                      <button
                        onClick={() => handleAnswer(qa._id)}
                        className="border border-primary text-primary px-4 rounded-full font-label-sm text-label-sm hover:bg-primary/5"
                      >
                        Post
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
