import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const USER_START_PATH =
  '/environment/biodiversity-performance?type=tree-planting';
const ADMIN_START_PATH = '/admin/biodiversity';

function normalizeDivision(user) {
  const explicit = String(user?.division || user?.department || '').trim();
  if (explicit) return explicit;
  return String(user?.role || '').trim().toLowerCase() === 'admin'
    ? 'Administration'
    : 'Compliance';
}

function saveSession({ token, user }, rememberMe) {
  localStorage.removeItem('qhse_token');
  sessionStorage.removeItem('qhse_token');
  localStorage.removeItem('qhse_user');
  sessionStorage.removeItem('qhse_user');

  const store = rememberMe ? localStorage : sessionStorage;
  if (token) store.setItem('qhse_token', token);

  if (user) {
    const enrichedUser = {
      ...user,
      division: normalizeDivision(user),
    };
    store.setItem('qhse_user', JSON.stringify(enrichedUser));
  }

  window.dispatchEvent(new Event('qhse-auth-change'));
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('user');
  const [password, setPassword] = useState('1234');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const state = location.state;
    if (state?.registeredEmail) {
      setIdentifier(String(state.registeredEmail));
      setPassword('');
    }
    if (state?.notice) {
      setNotice(String(state.notice));
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      const trimmed = identifier.trim();
      const data = await api.post('/auth/login', {
        email: trimmed,
        username: trimmed,
        password,
      });

      saveSession(data, rememberMe);

      const role = String(data?.user?.role || '').toLowerCase();
      if (role === 'admin') {
        navigate(ADMIN_START_PATH, { replace: true });
      } else {
        navigate(USER_START_PATH, { replace: true });
      }
    } catch (err) {
      setError(err?.message || 'Login failed. Check username/email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="qhse-login-page">
      <style>{loginCss}</style>

      <section className="qhse-login-hero" aria-label="QHSE Platform Overview">
        <div className="qhse-brand-tag">QHSE Management System</div>
        <h1 className="qhse-hero-title">
          Quality, Health, Safety &amp; Environment Portal
        </h1>
        <p className="qhse-hero-copy">
          Monitor biodiversity performance, compliance divisions, emissions, and
          operational records in one unified workspace.
        </p>
        <div className="qhse-hero-pills">
          <span>Biodiversity &amp; GHG</span>
          <span>Compliance Divisions</span>
          <span>Role-Based Access</span>
        </div>
      </section>

      <section className="qhse-login-panel" aria-label="Sign in form">
        <div className="qhse-login-card">
          <h2 className="qhse-card-title">QHSE Login</h2>
          <p className="qhse-card-sub">
            User default: <strong>user</strong> / <strong>1234</strong>
          </p>

          <form onSubmit={handleSubmit} className="qhse-login-form">
            <label className="qhse-field">
              <span>Username or Email</span>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="user"
                required
              />
            </label>

            <label className="qhse-field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="1234"
                required
              />
            </label>

            <label className="qhse-remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>

            {notice && <p className="qhse-login-notice">{notice}</p>}
            {error && <p className="qhse-login-error">{error}</p>}

            <div className="qhse-register-strip">
              <span>New to QHSE?</span>
              <Link
                to="/register"
                className="qhse-register-link"
              >
                Register
              </Link>
            </div>

            <button type="submit" disabled={loading} className="qhse-login-btn">
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

const loginCss = `
html, body, #root {
  width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
}

.qhse-login-page {
  width: 100vw;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  background: #0b4d24;
  font-family: 'Poppins', 'Segoe UI', system-ui, sans-serif;
  box-sizing: border-box;
  overflow-x: hidden;
}

.qhse-login-hero {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: clamp(28px, 6vw, 72px);
  color: #ffffff;
  background:
    radial-gradient(circle at 18% 20%, rgba(167, 243, 208, 0.25), transparent 48%),
    radial-gradient(circle at 85% 80%, rgba(20, 83, 45, 0.75), transparent 55%),
    linear-gradient(145deg, #1b8a46 0%, #0f5c2a 55%, #073418 100%);
}

.qhse-brand-tag {
  display: inline-flex;
  align-self: flex-start;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(187, 247, 208, 0.35);
  margin-bottom: 18px;
}

.qhse-hero-title {
  margin: 0 0 14px;
  font-size: clamp(28px, 3.6vw, 46px);
  line-height: 1.15;
  font-weight: 700;
}

.qhse-hero-copy {
  margin: 0 0 24px;
  max-width: 520px;
  font-size: 15px;
  line-height: 1.6;
  color: rgba(236, 253, 245, 0.9);
}

.qhse-hero-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.qhse-hero-pills span {
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #dcfce7;
  background: rgba(4, 47, 22, 0.42);
  border: 1px solid rgba(167, 243, 208, 0.3);
}

.qhse-login-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(20px, 4vw, 48px);
  background: #f4f7f5;
}

.qhse-login-card {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 32px 28px;
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.08);
  box-sizing: border-box;
}

.qhse-card-title {
  margin: 0 0 6px;
  color: #112b14;
  font-size: 24px;
  font-weight: 700;
}

.qhse-card-sub {
  margin: 0 0 22px;
  color: #4b6b4f;
  font-size: 13px;
}

.qhse-login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qhse-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: #1f2937;
}

.qhse-field input {
  width: 100%;
  height: 42px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 13.5px;
  box-sizing: border-box;
}

.qhse-remember {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: #374151;
}

.qhse-register-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-radius: 8px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  color: #6b7280;
  font-size: 12px;
  font-weight: 500;
}

.qhse-register-link {
  color: #4b5563;
  font-size: 12px;
  font-weight: 700;
  text-decoration: underline;
}

.qhse-register-link:hover {
  color: #111827;
}

.qhse-login-notice {
  margin: 0;
  color: #15803d;
  font-size: 12.5px;
  font-weight: 600;
}

.qhse-login-error {
  margin: 0;
  color: #b91c1c;
  font-size: 12.5px;
  font-weight: 600;
}

.qhse-login-btn {
  height: 44px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.qhse-login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 900px) {
  .qhse-login-page {
    grid-template-columns: 1fr;
  }

  .qhse-login-hero {
    padding: 32px 24px;
  }
}
`;