// File: Environment.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import EnvironmentTopHeader from '../components/EnvironmentTopHeader';

const NAV_ROUTES = {
  dashboard: '/dashboard',
  environment: '/environment',
  hr: '/hr',
  marketing: '/marketing',
  procurement: '/procurement',
  travel: '/travel'
};

export default function Environment() {
  const navigate = useNavigate();
  const [navExpanded, setNavExpanded] = useState(false);

  let user = { name: 'QHSE Admin', role: 'Admin' };
  try {
    const saved = localStorage.getItem('qhse_user') || sessionStorage.getItem('qhse_user');
    if (saved) user = JSON.parse(saved);
  } catch {
    /* ignore */
  }

  const logout = () => {
    localStorage.removeItem('qhse_user');
    sessionStorage.removeItem('qhse_user');
    navigate('/');
  };

  const handleSelectTab = (tabId) => {
    const targetPath = NAV_ROUTES[tabId];
    if (targetPath) navigate(targetPath);
  };

  return (
    <div className="qe-root">
      <style>{css}</style>

      <div className={`qe-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qe-left-rail">
          <Navbar
            activeTab="environment"
            onSelectTab={handleSelectTab}
            expanded={navExpanded}
            onSetExpanded={setNavExpanded}
            userName={user.name}
            userRole={user.role}
            onLogout={logout}
          />
        </div>

        <main className="qe-main">
          <EnvironmentTopHeader
            title="Environment"
            subtitle="Energy, biodiversity & performance, environmental incidents & impacts, water & waste"
            rightAction={
              <button
                type="button"
                className="qe-outline"
                onClick={() => navigate('/dashboard')}
              >
                Dashboard
              </button>
            }
          />
        </main>
      </div>
    </div>
  );
}

const css = `
.qe-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;
  background:#f6fbf3;
  color-scheme:light;font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qe-root *{box-sizing:border-box}
.qe-root button{font-family:inherit;cursor:pointer}
.qe-root button:focus-visible{outline:2px solid #22a648;outline-offset:2px}

.qe-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:transparent}
.qe-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qe-left-rail{position:relative;width:100%;height:100%;padding:16px 0 16px 14px;display:flex;align-items:stretch;min-width:0}

.qe-main{height:100%;width:100%;min-width:0;padding:18px 24px 22px;background:transparent;overflow-y:auto;display:flex;flex-direction:column;gap:16px}

.qe-outline{border:1.5px solid #22a648;color:#22a648;background:rgba(255,255,255,0.88);
  backdrop-filter:blur(8px);border-radius:20px;padding:6px 14px;font-size:12px;font-weight:600}
.qe-outline:hover{background:#22a648;color:#ffffff}

@media (max-width:760px){
  .qe-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qe-shell,.qe-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qe-left-rail{width:100%;height:auto;padding:12px 14px 0}
  .qe-main{height:auto;padding:16px 14px}
}
`;