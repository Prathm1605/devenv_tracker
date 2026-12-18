import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Loader2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import {
  fetchServiceById,
  fetchDeployments,
  createDeployment,
} from '../api/client.js';
import DeploymentForm from '../components/DeploymentForm.jsx';

const formatDate = (value) => {
  if (!value) return 'Never';
  return new Date(value).toLocaleString();
};

export default function ServiceDetailPage() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [serviceData, deploymentData] = await Promise.all([
        fetchServiceById(id),
        fetchDeployments({ serviceId: id }),
      ]);
      setService(serviceData);
      setDeployments(deploymentData);
    } catch (err) {
      setError(err.message || 'Failed to load service details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleCreateDeployment = async (payload) => {
    await createDeployment(payload);
    const [updatedService, updatedDeployments] = await Promise.all([
      fetchServiceById(id),
      fetchDeployments({ serviceId: id }),
    ]);
    setService(updatedService);
    setDeployments(updatedDeployments);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} />
            Back to Services
          </Link>
        </div>
      </div>

      {error && (
        <div className="status-banner status-error" role="alert">
          <div className="status-banner-inner">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadDetail}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="status-loading">
          <Loader2 size={24} className="spin" />
          <p>Loading service details...</p>
        </div>
      ) : !service ? (
        <div className="status-empty">
          <h3>Service unavailable</h3>
          <p>The requested service could not be found.</p>
        </div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <h1 className="page-title">{service.name}</h1>
              <p className="page-subtitle">
                {service.stack} · Owner: {service.owner}
                {service.description ? ` — ${service.description}` : ''}
              </p>
            </div>
            {service.repoUrl && (
              <a
                href={service.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary"
              >
                <ExternalLink size={15} />
                Repository
              </a>
            )}
          </div>

          <section
            className="env-detail-cards"
            aria-label="Service environments"
          >
            {(service.environments || []).map((env) => (
              <div key={env.name} className="card">
                <div className="card-header">
                  <span className="env-name">{env.name}</span>
                  <span className={`badge badge-${env.status}`}>
                    {env.status}
                  </span>
                </div>
                <div className="env-version">
                  Version: {env.version || 'v0.1.0'}
                </div>
                <div className="card-meta">
                  <Clock
                    size={13}
                    style={{ verticalAlign: 'middle', marginRight: 4 }}
                  />
                  {formatDate(env.lastDeployedAt)}
                </div>
                {env.url && (
                  <a
                    href={env.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <ExternalLink size={13} />
                    Open URL
                  </a>
                )}
              </div>
            ))}
          </section>

          <div className="detail-grid">
            <DeploymentForm
              serviceId={service._id}
              onSubmitDeployment={handleCreateDeployment}
            />

            <section className="card">
              <h2 className="card-title">Deployment History</h2>
              {deployments.length === 0 ? (
                <div className="status-empty">
                  <p>No deployments recorded for this service yet.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Env</th>
                        <th>Version</th>
                        <th>Status</th>
                        <th>By</th>
                        <th>Notes</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deployments.map((dep) => (
                        <tr key={dep._id}>
                          <td>
                            <span className="env-name">{dep.environment}</span>
                          </td>
                          <td className="env-version">{dep.version}</td>
                          <td>
                            <span className={`badge badge-${dep.status}`}>
                              {dep.status}
                            </span>
                          </td>
                          <td>{dep.deployedBy}</td>
                          <td>{dep.notes || '—'}</td>
                          <td>{formatDate(dep.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
