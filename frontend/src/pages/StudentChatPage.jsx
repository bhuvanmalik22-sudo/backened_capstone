import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

const CATEGORIES = ['All', 'Admissions', 'Academics', 'Hostel', 'Fees', 'Library', 'Exams', 'General'];

export default function StudentChatPage() {
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [category, setCategory] = useState('All');
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    const data = await apiFetch('/chat/history');
    setHistory(data.history || []);
  };

  const loadFaqs = async (selectedCategory) => {
    const query = selectedCategory && selectedCategory !== 'All' ? `?category=${selectedCategory}` : '';
    const data = await apiFetch(`/faqs${query}`);
    setFaqs(data.faqs || []);
  };

  useEffect(() => {
    Promise.all([loadHistory(), loadFaqs(category)]).catch((err) => setError(err.message));
  }, [category]);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setError('');
    setLoadingChat(true);
    try {
      const data = await apiFetch('/chat/ask', {
        method: 'POST',
        body: JSON.stringify({ question }),
      });
      setHistory((prev) => [data.chat, ...prev]);
      setQuestion('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleClearHistory = async () => {
    try {
      await apiFetch('/chat/history', { method: 'DELETE' });
      setHistory([]);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>AskCampus AI FAQ Assistant</h1>
        <p style={{ color: '#64748b', marginBottom: '1rem' }}>
          Ask any college-related question. We search the campus knowledge base and generate a clear answer.
        </p>
        {error && <div className="alert-error">{error}</div>}
        <form onSubmit={handleAsk}>
          <div className="form-group">
            <label htmlFor="student-question">Your Question</label>
            <textarea
              id="student-question"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., What are the library timings during exams?"
              required
            />
          </div>
          <button type="submit" disabled={loadingChat}>
            {loadingChat ? 'Searching & Generating Answer...' : 'Ask Assistant'}
          </button>
        </form>
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Your Chat History</h2>
            {history.length > 0 && (
              <button type="button" className="btn-secondary" onClick={handleClearHistory}>
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p style={{ color: '#64748b' }}>No questions asked yet.</p>
          ) : (
            history.map((item) => (
              <div key={item._id} className="chat-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <strong>Q: {item.question}</strong>
                  <span className={`badge ${item.isAnswered ? '' : 'badge-warn'}`}>
                    {item.isAnswered ? 'Answered' : 'Unanswered'}
                  </span>
                </div>
                <p style={{ marginTop: '0.4rem', whiteSpace: 'pre-line' }}>{item.answer}</p>
                {item.matchedFaqs?.length > 0 && (
                  <small style={{ color: '#64748b' }}>
                    Matched: {item.matchedFaqs.map((f) => `${f.category}: ${f.question}`).join(' | ')}
                  </small>
                )}
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h2>Browse Campus FAQs</h2>
          <div className="form-group">
            <label htmlFor="faq-cat">Filter by Category</label>
            <select id="faq-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          {faqs.length === 0 ? (
            <p style={{ color: '#64748b' }}>No FAQs in this category.</p>
          ) : (
            faqs.map((faq) => (
              <div key={faq._id} className="faq-item">
                <span className="badge">{faq.category}</span>
                <h3 style={{ marginTop: '0.4rem', fontSize: '1rem' }}>{faq.question}</h3>
                <p style={{ fontSize: '0.9rem', color: '#334155' }}>{faq.answer}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
