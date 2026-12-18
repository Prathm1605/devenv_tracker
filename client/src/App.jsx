import { Link, Route, Routes } from 'react-router-dom';
import { ServerCog } from 'lucide-react';
import DashboardPage from './pages/DashboardPage.jsx';
import ServiceDetailPage from './pages/ServiceDetailPage.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <ServerCog size={20} />
            <span>DevEnv Tracker</span>
          </Link>
          <span className="brand-subtitle">
            Environment &amp; Deployment Manager
          </span>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/services/:id" element={<ServiceDetailPage />} />
        </Routes>
      </main>
    </div>
  );
}
