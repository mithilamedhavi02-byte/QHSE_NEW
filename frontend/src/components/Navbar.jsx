// File: src/components/Navbar.jsx
import { useLocation, useNavigate } from 'react-router-dom';
import hayleysLogo from '../assets/hayleys_logo.png';
import dashboardIcon from '../assets/dashboard.png';
import plantIcon from '../assets/plant.png';
import groupIcon from '../assets/group.png';
import barChartIcon from '../assets/bar-chart.png';
import moneyIcon from '../assets/money.png';
import carIcon from '../assets/car.png';
import './Navbar.css';

const ENVIRONMENT_DEFAULT_PATH = '/environment/biodiversity-performance?type=tree-planting';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: dashboardIcon },
  { id: 'environment', label: 'Environment', path: ENVIRONMENT_DEFAULT_PATH, icon: plantIcon },
  { id: 'hr', label: 'Human Resource', path: '/hr', icon: groupIcon },
  { id: 'marketing', label: 'Marketing', path: '/marketing', icon: barChartIcon },
  { id: 'procurement', label: 'Procurement and Finance', path: '/procurement', icon: moneyIcon },
  { id: 'travel', label: 'Travel and Transport', path: '/travel', icon: carIcon }
];

function NavIcon({ item }) {
  return (
    <img
      src={item.icon}
      alt={item.label}
      className="qhse-rail-nav-img"
    />
  );
}

function PowerIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2v10" />
      <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
    </svg>
  );
}

export default function Navbar({
  activeTab,
  onSelectTab,
  expanded,
  onSetExpanded,
  onLogout
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const isEnvironmentPath = location.pathname.startsWith('/environment');
  const isHrPath = location.pathname.startsWith('/hr');

  const handleNavClick = (item) => {
    if (onSelectTab) {
      onSelectTab(item.id);
    }

    const currentFullPath = `${location.pathname}${location.search}`;
    if (currentFullPath !== item.path && location.pathname !== item.path) {
      navigate(item.path);
    }
  };

  return (
    <div
      className={`qhse-rail-outer ${expanded ? 'is-expanded' : ''}`}
      onMouseEnter={() => onSetExpanded?.(true)}
      onMouseLeave={() => onSetExpanded?.(false)}
    >
      <div className="qhse-rail-logo-wrap">
        <img
          src={hayleysLogo}
          alt="Hayleys Fentons"
          className="qhse-rail-logo-img"
        />
      </div>

      <aside
        className={`qhse-rail-shell ${expanded ? 'is-expanded' : ''}`}
        aria-label="Sidebar navigation"
      >
        <nav className="qhse-rail-list" aria-label="Dashboard sections">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.id === 'environment'
                ? isEnvironmentPath
                : item.id === 'hr'
                  ? isHrPath || activeTab === 'hr'
                  : !isEnvironmentPath &&
                    !isHrPath &&
                    (activeTab === item.id || location.pathname === item.path);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item)}
                title={!expanded ? item.label : undefined}
                className={`qhse-rail-item ${isActive ? 'is-active' : ''}`}
              >
                <span className="qhse-rail-icon">
                  <NavIcon item={item} />
                </span>
                <span className="qhse-rail-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="qhse-rail-footer">
          <button
            type="button"
            className="qhse-rail-logout"
            onClick={onLogout}
            title={!expanded ? 'Logout' : undefined}
          >
            <span className="qhse-rail-logout-icon">
              <PowerIcon />
            </span>
            <span className="qhse-rail-logout-text">Logout</span>
          </button>
        </div>
      </aside>
    </div>
  );
}