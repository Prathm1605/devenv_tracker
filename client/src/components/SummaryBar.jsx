import {
  Boxes,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Rocket,
} from 'lucide-react';

export default function SummaryBar({ services, recentDeploymentsCount }) {
  const counts = services.reduce(
    (acc, service) => {
      (service.environments || []).forEach((env) => {
        if (env.status === 'healthy') acc.healthy += 1;
        else if (env.status === 'degraded') acc.degraded += 1;
        else if (env.status === 'down') acc.down += 1;
      });
      return acc;
    },
    { healthy: 0, degraded: 0, down: 0 }
  );

  return (
    <section className="summary-grid" aria-label="Environment summary">
      <div className="summary-card">
        <div>
          <div className="summary-label">Total Services</div>
          <div className="summary-value">{services.length}</div>
        </div>
        <span className="summary-icon">
          <Boxes size={20} />
        </span>
      </div>

      <div className="summary-card">
        <div>
          <div className="summary-label">Healthy Envs</div>
          <div className="summary-value">{counts.healthy}</div>
        </div>
        <span className="summary-icon healthy">
          <CheckCircle2 size={20} />
        </span>
      </div>

      <div className="summary-card">
        <div>
          <div className="summary-label">Degraded Envs</div>
          <div className="summary-value">{counts.degraded}</div>
        </div>
        <span className="summary-icon degraded">
          <AlertTriangle size={20} />
        </span>
      </div>

      <div className="summary-card">
        <div>
          <div className="summary-label">Down Envs</div>
          <div className="summary-value">{counts.down}</div>
        </div>
        <span className="summary-icon down">
          <XCircle size={20} />
        </span>
      </div>

      <div className="summary-card">
        <div>
          <div className="summary-label">Deployments</div>
          <div className="summary-value">{recentDeploymentsCount}</div>
        </div>
        <span className="summary-icon">
          <Rocket size={20} />
        </span>
      </div>
    </section>
  );
}
