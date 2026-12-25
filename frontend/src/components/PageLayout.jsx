// File: src/components/PageLayout.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';

const NAV_ROUTES = {
  dashboard: '/dashboard',
  environment: '/environment',
  hr: '/hr',
  marketing: '/marketing',
  procurement: '/procurement',
  travel: '/travel'
};

function readStoredUser() {
  const fallback = { name: 'QHSE Admin', role: 'Admin' };
  try {
    const raw =
      localStorage.getItem('qhse_user') || sessionStorage.getItem('qhse_user');
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      name: parsed?.name || fallback.name,
      role: parsed?.role || fallback.role
    };
  } catch {
    return fallback;
  }
}

export default function PageLayout({
  tabId,
  title,
  subtitle,
  children
}) {
  const navigate = useNavigate();
  const [navExpanded, setNavExpanded] = useState(false);

  const user = readStoredUser();

  const logout = () => {
    try {
      localStorage.removeItem('qhse_user');
      sessionStorage.removeItem('qhse_user');
    } catch {
      /* ignore */
    }
    navigate('/');
  };

  const handleSelectTab = (id) => {
    const targetPath = NAV_ROUTES[id];
    if (targetPath) {
      navigate(targetPath);
    }
  };

  return (
    <div className="qpg-root">
      <style>{css}</style>

      <div className={`qpg-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qpg-left-rail">
          <Navbar
            activeTab={tabId}
            onSelectTab={handleSelectTab}
            expanded={navExpanded}
            onSetExpanded={setNavExpanded}
            userName={user.name}
            userRole={user.role}
            onLogout={logout}
          />
        </div>

        <main className="qpg-main">
          <div className="qpg-head">
            <div>
              <h1>{title}</h1>
              {subtitle ? <p className="qpg-sub">{subtitle}</p> : null}
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}

const css = `
.qpg-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;background:#ffffff;color-scheme:light;
  font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qpg-root *{box-sizing:border-box}
.qpg-root h1,.qpg-root h2,.qpg-root p{margin:0;letter-spacing:0;font-family:inherit}
.qpg-root h1,.qpg-root h2{color:#112b14}

.qpg-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:#ffffff}
.qpg-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qpg-left-rail{position:relative;width:100%;height:100%;padding:14px 0 14px 12px;display:flex;align-items:stretch;min-width:0;background:#ffffff}
.qpg-main{height:100%;width:100%;min-width:0;padding:14px 18px 18px;background:#ffffff;overflow-y:auto;display:flex;flex-direction:column;gap:8px;text-align:left}

.qpg-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qpg-head h1{font-size:19px;font-weight:700;line-height:1.15;text-align:left}
.qpg-sub{font-size:11px;color:#4b6b4f;font-style:italic;margin-top:2px;text-align:left}

@media (max-width:760px){
  .qpg-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qpg-shell,.qpg-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qpg-left-rail{width:100%;height:auto;padding:10px 12px 0}
  .qpg-main{height:auto;padding:12px}
}
`;