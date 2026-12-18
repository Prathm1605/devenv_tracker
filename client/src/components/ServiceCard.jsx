import { Link } from 'react-router-dom';
import { ExternalLink, Trash2, ArrowRight } from 'lucide-react';

export default function ServiceCard({ service, onDelete, isDeleting }) {
  return (
    <article className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Link to={`/services/${service._id}`}>{service.name}</Link>
          </h3>
          <div className="card-meta">
            {service.stack} · Owner: {service.owner}
          </div>
        </div>
        {service.repoUrl && (
          <a
            href={service.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary btn-sm"
            title="Open repository"
          >
            <ExternalLink size={14} />
          </a>
        )}
      </div>

      {service.description && (
        <p className="card-desc">{service.description}</p>
      )}

      <div className="env-list">
        {(service.environments || []).map((env) => (
          <div key={env.name} className="env-row">
            <span className="env-name">{env.name}</span>
            <span className="env-version">{env.version || 'v0.1.0'}</span>
            <span className={`badge badge-${env.status}`}>{env.status}</span>
          </div>
        ))}
      </div>

      <div className="card-actions">
        <Link
          to={`/services/${service._id}`}
          className="btn btn-secondary btn-sm"
        >
          View Details
          <ArrowRight size={14} />
        </Link>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onDelete(service)}
          disabled={isDeleting}
        >
          <Trash2 size={14} />
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </article>
  );
}
