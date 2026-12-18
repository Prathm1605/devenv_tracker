import { useCallback, useEffect, useState } from 'react';
import { Plus, Loader2, AlertCircle, Inbox } from 'lucide-react';
import {
  fetchServices,
  fetchDeployments,
  createService,
  deleteService,
} from '../api/client.js';
import SummaryBar from '../components/SummaryBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import CreateServiceModal from '../components/CreateServiceModal.jsx';

export default function DashboardPage() {
  const [services, setServices] = useState([]);
  const [summaryServices, setSummaryServices] = useState([]);
  const [recentDeploymentsCount, setRecentDeploymentsCount] = useState(0);
  const [filters, setFilters] = useState({
    search: '',
    env: 'all',
    status: 'all',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadSummary = useCallback(async () => {
    const [allServices, deployments] = await Promise.all([
      fetchServices(),
      fetchDeployments(),
    ]);
    setSummaryServices(allServices);
    setRecentDeploymentsCount(deployments.length);
  }, []);

  const loadFilteredServices = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchServices(activeFilters);
      setServices(data);
    } catch (err) {
      setError(err.message || 'Failed to load services.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary().catch((err) => {
      setError((prev) => prev || err.message || 'Failed to load summary data.');
    });
  }, [loadSummary]);

  useEffect(() => {
    loadFilteredServices(filters);
  }, [filters, loadFilteredServices]);

  const handleSearchChange = useCallback((value) => {
    setFilters((prev) => ({ ...prev, search: value }));
  }, []);

  const handleEnvChange = useCallback((value) => {
    setFilters((prev) => ({ ...prev, env: value }));
  }, []);

  const handleStatusChange = useCallback((value) => {
    setFilters((prev) => ({ ...prev, status: value }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({ search: '', env: 'all', status: 'all' });
  }, []);

  const handleCreateService = async (payload) => {
    await createService(payload);
    await Promise.all([loadSummary(), loadFilteredServices(filters)]);
  };

  const handleDeleteService = async (service) => {
    const confirmed = window.confirm(
      `Delete "${service.name}" and all of its deployment records?`
    );
    if (!confirmed) return;

    setDeletingId(service._id);
    setError('');
    try {
      await deleteService(service._id);
      await Promise.all([loadSummary(), loadFilteredServices(filters)]);
    } catch (err) {
      setError(err.message || 'Failed to delete service.');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Services & Environments</h1>
          <p className="page-subtitle">
            Monitor service health and deployments across dev, staging, and prod.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={16} />
          New Service
        </button>
      </div>

      <SummaryBar
        services={summaryServices}
        recentDeploymentsCount={recentDeploymentsCount}
      />

      <FilterBar
        search={filters.search}
        env={filters.env}
        status={filters.status}
        onSearchChange={handleSearchChange}
        onEnvChange={handleEnvChange}
        onStatusChange={handleStatusChange}
        onReset={handleResetFilters}
      />

      {error && (
        <div className="status-banner status-error" role="alert">
          <div className="status-banner-inner">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              loadSummary().catch((err) => {
                setError(
                  (prev) => prev || err.message || 'Failed to load summary data.'
                );
              });
              loadFilteredServices(filters);
            }}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="status-loading">
          <Loader2 size={24} className="spin" />
          <p>Loading services...</p>
        </div>
      ) : services.length === 0 ? (
        <div className="status-empty">
          <Inbox size={28} />
          <h3>No services found</h3>
          <p>
            {filters.search || filters.env !== 'all' || filters.status !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'Register your first service to start tracking deployments.'}
          </p>
        </div>
      ) : (
        <div className="services-grid">
          {services.map((service) => (
            <ServiceCard
              key={service._id}
              service={service}
              onDelete={handleDeleteService}
              isDeleting={deletingId === service._id}
            />
          ))}
        </div>
      )}

      <CreateServiceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateService}
      />
    </div>
  );
}
