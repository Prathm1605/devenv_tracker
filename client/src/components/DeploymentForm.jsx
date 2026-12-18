import { useState } from 'react';
import { Rocket, AlertCircle } from 'lucide-react';

const INITIAL_FORM = {
  environment: 'dev',
  version: '',
  status: 'success',
  deployedBy: '',
  notes: '',
};

export default function DeploymentForm({ serviceId, onSubmitDeployment }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.version.trim() || !form.deployedBy.trim()) {
      setError('Version and Deployed By are required.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitDeployment({
        service: serviceId,
        environment: form.environment,
        version: form.version.trim(),
        status: form.status,
        deployedBy: form.deployedBy.trim(),
        notes: form.notes.trim(),
      });
      setForm((prev) => ({
        ...INITIAL_FORM,
        environment: prev.environment,
      }));
    } catch (err) {
      setError(err.message || 'Failed to record deployment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card">
      <h2 className="card-title">Log Deployment</h2>

      {error && (
        <div className="status-banner status-error">
          <div className="status-banner-inner">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-row-2">
          <div>
            <label htmlFor="dep-env" className="form-label">
              Environment *
            </label>
            <select
              id="dep-env"
              name="environment"
              className="select"
              value={form.environment}
              onChange={handleChange}
            >
              <option value="dev">dev</option>
              <option value="staging">staging</option>
              <option value="prod">prod</option>
            </select>
          </div>

          <div>
            <label htmlFor="dep-status" className="form-label">
              Status *
            </label>
            <select
              id="dep-status"
              name="status"
              className="select"
              value={form.status}
              onChange={handleChange}
            >
              <option value="success">success</option>
              <option value="failed">failed</option>
              <option value="rolled_back">rolled_back</option>
            </select>
          </div>
        </div>

        <div className="form-row-2">
          <div>
            <label htmlFor="dep-version" className="form-label">
              Version *
            </label>
            <input
              id="dep-version"
              name="version"
              className="input"
              placeholder="e.g. v1.2.0"
              value={form.version}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="dep-by" className="form-label">
              Deployed By *
            </label>
            <input
              id="dep-by"
              name="deployedBy"
              className="input"
              placeholder="e.g. jane.doe"
              value={form.deployedBy}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="dep-notes" className="form-label">
            Notes
          </label>
          <textarea
            id="dep-notes"
            name="notes"
            className="textarea"
            rows={2}
            placeholder="Release notes or rollback reason..."
            value={form.notes}
            onChange={handleChange}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
        >
          <Rocket size={16} />
          {submitting ? 'Logging...' : 'Record Deployment'}
        </button>
      </form>
    </section>
  );
}
