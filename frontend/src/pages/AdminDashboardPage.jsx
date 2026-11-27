import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

const CATEGORIES = ['Admissions', 'Academics', 'Hostel', 'Fees', 'Library', 'Exams', 'General'];

const emptyForm = { question: '', answer: '', category: 'General', tags: '' };

export default function AdminDashboardPage() {
  const [faqs, setFaqs] = useState([]);
  const [reports, setReports] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    const [faqData, reportData] = await Promise.all([
      apiFetch('/faqs'),
      apiFetch('/admin/reports'),
    ]);
    setFaqs(faqData.faqs || []);
    setReports(reportData);
  };

  useEffect(() => {
    loadData().catch((err) => setError(err.message));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await apiFetch(`/faqs/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        setMessage('FAQ updated successfully');
      } else {
        await apiFetch('/faqs', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setMessage('FAQ created successfully');
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (faq) => {
    setEditingId(faq._id);
    setForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      tags: (faq.tags || []).join(', '),
    });
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await apiFetch(`/faqs/${id}`, { method: 'DELETE' });
      setMessage('FAQ deleted successfully');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1>Admin Knowledge Base &amp; Analytics</h1>
      {error && <div className="alert-error">{error}</div>}
      {message && <div className="alert-success">{message}</div>}

      {reports && (
        <div className="card">
          <h2>Aggregation Reports</h2>
          <div className="stat-grid">
            <div className="stat-box">
              <div>Total Questions</div>
              <div className="stat-value">{reports.summary.totalQuestions}</div>
            </div>
            <div className="stat-box">
              <div>Answered</div>
              <div className="stat-value">{reports.summary.answeredQuestions}</div>
            </div>
            <div className="stat-box">
              <div>Unanswered</div>
              <div className="stat-value">{reports.summary.unansweredQuestions}</div>
            </div>
          </div>

          <div className="grid-2">
            <div>
              <h3>Most Asked Questions</h3>
              {reports.mostAskedQuestions.length === 0 ? (
                <p style={{ color: '#64748b' }}>No questions logged yet.</p>
              ) : (
                reports.mostAskedQuestions.map((item, idx) => (
                  <div key={idx} className="faq-item">
                    <strong>{item.question}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                      Asked {item.count} time(s)
                    </div>
                  </div>
                ))
              )}
            </div>
            <div>
              <h3>Unanswered Questions (Needs FAQ)</h3>
              {reports.unansweredQuestions.length === 0 ? (
                <p style={{ color: '#64748b' }}>No unanswered questions.</p>
              ) : (
                reports.unansweredQuestions.map((item, idx) => (
                  <div key={idx} className="faq-item">
                    <strong>{item.question}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#b45309' }}>
                      Unanswered ({item.count}x)
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h2>{editingId ? 'Edit FAQ' : 'Add New FAQ'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="faq-question">Question</label>
              <input
                id="faq-question"
                type="text"
                value={form.question}
                onChange={(e) => setForm({ ...form, question: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="faq-category">Category</label>
              <select
                id="faq-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="faq-answer">Answer</label>
              <textarea
                id="faq-answer"
                rows={4}
                value={form.answer}
                onChange={(e) => setForm({ ...form, answer: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="faq-tags">Tags (comma-separated)</label>
              <input
                id="faq-tags"
                type="text"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="library, timings, weekend"
              />
            </div>
            <div className="row-actions">
              <button type="submit">{editingId ? 'Update FAQ' : 'Create FAQ'}</button>
              {editingId && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <h2>FAQ Knowledge Base ({faqs.length})</h2>
          {faqs.map((faq) => (
            <div key={faq._id} className="faq-item">
              <span className="badge">{faq.category}</span>
              <h3 style={{ marginTop: '0.4rem', fontSize: '1rem' }}>{faq.question}</h3>
              <p style={{ fontSize: '0.9rem', color: '#334155' }}>{faq.answer}</p>
              <div className="row-actions">
                <button type="button" className="btn-secondary" onClick={() => handleEdit(faq)}>
                  Edit
                </button>
                <button type="button" className="btn-danger" onClick={() => handleDelete(faq._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
