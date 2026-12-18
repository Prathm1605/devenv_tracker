import { useEffect, useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';

export default function FilterBar({
  search,
  env,
  status,
  onSearchChange,
  onEnvChange,
  onStatusChange,
  onReset,
}) {
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        onSearchChange(searchInput);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchInput, search, onSearchChange]);

  const hasFilters = Boolean(searchInput || env !== 'all' || status !== 'all');

  return (
    <div className="filter-bar">
      <div className="search-wrap">
        <Search size={16} className="search-icon" />
        <input
          type="text"
          className="input search-input"
          placeholder="Search by service name, owner, or stack..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Search services"
        />
      </div>

      <select
        className="select filter-select"
        value={env}
        onChange={(e) => onEnvChange(e.target.value)}
        aria-label="Filter by environment"
      >
        <option value="all">All Environments</option>
        <option value="dev">Dev</option>
        <option value="staging">Staging</option>
        <option value="prod">Prod</option>
      </select>

      <select
        className="select filter-select"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Filter by status"
      >
        <option value="all">All Statuses</option>
        <option value="healthy">Healthy</option>
        <option value="degraded">Degraded</option>
        <option value="down">Down</option>
      </select>

      {hasFilters && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setSearchInput('');
            onReset();
          }}
        >
          <RotateCcw size={15} />
          Reset
        </button>
      )}
    </div>
  );
}
