import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';

const INITIAL_FORM = {
  name: '',
  owner: '',
  stack: '',
  repoUrl: '',
  description: '',
};

export default function CreateServiceModal({ isOpen, onClose, onCreate }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.owner.trim() || !form.stack.trim()) {
      setError('Service name, owner, and stack are required.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreate({
        name: form.name.trim(),
        owner: form.owner.trim(),
        stack: form.stack.trim(),
        repoUrl: form.repoUrl.trim(),
        description: form.description.trim(),
      });
      setForm(INITIAL_FORM);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create service.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-header">
          <h2>Register New Service</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        {error && (
          <div className="status-banner status-error">
            <div className="status-banner-inner">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div>
            <label htmlFor="service-name" className="form-label">
              Service Name *
            </label>
            <input
              id="service-name"
              name="name"
              className="input"
              placeholder="e.g. billing-api"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row-2">
            <div>
              <label htmlFor="service-owner" className="form-label">
                Owner *
              </label>
              <input
                id="service-owner"
                name="owner"
                className="input"
                placeholder="e.g. Platform Team"
                value={form.owner}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label htmlFor="service-stack" className="form-label">
                Tech Stack *
              </label>
              <input
                id="service-stack"
                name="stack"
                className="input"
                placeholder="e.g. Node.js / Express"
                value={form.stack}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="service-repo" className="form-label">
              Repository URL
            </label>
            <input
              id="service-repo"
              name="repoUrl"
              className="input"
              placeholder="https://github.com/org/repo"
              value={form.repoUrl}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="service-desc" className="form-label">
              Description
            </label>
            <textarea
              id="service-desc"
              name="description"
              className="textarea"
              rows={3}
              placeholder="Brief overview of what this service does..."
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
