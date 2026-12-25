import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const USER_START_PATH =
  '/environment/biodiversity-performance?type=tree-planting';
const ADMIN_START_PATH = '/admin/biodiversity';

function normalizeDivision(user, fallbackDivision = '') {
  const explicit = String(
    user?.division || user?.department || fallbackDivision || ''
  ).trim();
  if (explicit) return explicit;
  return String(user?.role || '').trim().toLowerCase() === 'admin'
    ? 'Administration'
    : 'Compliance';
}

function saveSession({ token, user }, rememberMe, fallbackDivision = '') {
  localStorage.removeItem('qhse_token');
  sessionStorage.removeItem('qhse_token');
  localStorage.removeItem('qhse_user');
  sessionStorage.removeItem('qhse_user');

  const store = rememberMe ? localStorage : sessionStorage;
  if (token) store.setItem('qhse_token', token);

  if (user) {
    const enrichedUser = {
      ...user,
      division: normalizeDivision(user, fallbackDivision),
    };
    store.setItem('qhse_user', JSON.stringify(enrichedUser));
  }

  window.dispatchEvent(new Event('qhse-auth-change'));
}

export default function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [division, setDivision] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoLogin = (e) => {
    e.preventDefault();
    navigate('/');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanDivision = division.trim() || 'Compliance';

    if (!cleanName || !cleanUsername || !cleanEmail || !password) {
      setError('Name, username, email, and password are required.');
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.post('/auth/register', {
        name: cleanName,
        username: cleanUsername,
        email: cleanEmail,
        division: cleanDivision,
        password,
        role: 'user',
      });

      if (data?.token && data?.user) {
        saveSession(data, rememberMe, cleanDivision);
        const role = String(data.user.role || '').toLowerCase();
        navigate(role === 'admin' ? ADMIN_START_PATH : USER_START_PATH, {
          replace: true,
        });
        return;
      }

      navigate('/', {
        replace: true,
        state: {
          registeredEmail: cleanUsername || cleanEmail,
          notice: 'Account created. Please sign in with your credentials.',
        },
      });
    } catch (err) {
      setError(err?.message || 'Registration failed. Try another email or username.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="qhse-register-page">
      <style>{registerCss}</style>

      <section className="qhse-register-hero" aria-label="QHSE Registration">
        <div className="qhse-brand-tag">QHSE Management System</div>
        <h1 className="qhse-hero-title">Create Your QHSE Account</h1>
        <p className="qhse-hero-copy">
          Join your division workspace to log biodiversity records, monitor
          compliance metrics, and view live session details.
        </p>
        <div className="qhse-hero-pills">
          <span>Division Assignment</span>
          <span>Secure Auth</span>
          <span>Instant Profile Sync</span>
        </div>
      </section>

      <section className="qhse-register-panel" aria-label="Register form">
        <div className="qhse-register-card">
          <h2 className="qhse-card-title">Register</h2>
          <p className="qhse-card-sub">
            Fill in your details to create a new account.
          </p>

          <form onSubmit={handleRegister} className="qhse-register-form">
            <label className="qhse-field-row">
              <span className="qhse-field-label">Name :</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Nimal Perera"
                autoComplete="name"
                required
              />
            </label>

            <label className="qhse-field-row">
              <span className="qhse-field-label">Username :</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. nimal.p"
                autoComplete="username"
                required
              />
            </label>

            <label className="qhse-field-row">
              <span className="qhse-field-label">Email :</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@qhse.local"
                autoComplete="email"
                required
              />
            </label>

            <label className="qhse-field-row">
              <span className="qhse-field-label">Division :</span>
              <input
                type="text"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                placeholder="e.g. Compliance, Environment"
                required
              />
            </label>

            <label className="qhse-field-row">
              <span className="qhse-field-label">Password :</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 4 characters"
                autoComplete="new-password"
                required
              />
            </label>

            <label className="qhse-field-row">
              <span className="qhse-field-label">Confirm :</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                autoComplete="new-password"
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

            {error && <p className="qhse-register-error">{error}</p>}

            <div className="qhse-login-strip">
              <span>Already have an account?</span>
              <Link
                to="/"
                className="qhse-login-link"
                onClick={handleGoLogin}
              >
                Login
              </Link>
            </div>

            <button type="submit" disabled={loading} className="qhse-register-btn">
              {loading ? 'Creating account...' : 'Register'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

const registerCss = `
html, body, #root {
  width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
}

.qhse-register-page {
  width: 100vw;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  background: #0b4d24;
  font-family: 'Poppins', 'Segoe UI', system-ui, sans-serif;
  box-sizing: border-box;
  overflow-x: hidden;
}

.qhse-register-hero {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: clamp(24px, 4.5vw, 56px);
  color: #ffffff;
  background:
    radial-gradient(circle at 18% 20%, rgba(167, 243, 208, 0.25), transparent 48%),
    radial-gradient(circle at 85% 80%, rgba(20, 83, 45, 0.75), transparent 55%),
    linear-gradient(145deg, #1b8a46 0%, #0f5c2a 55%, #073418 100%);
}

.qhse-brand-tag {
  display: inline-flex;
  align-self: flex-start;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(187, 247, 208, 0.35);
  margin-bottom: 14px;
}

.qhse-hero-title {
  margin: 0 0 12px;
  font-size: clamp(26px, 3.2vw, 42px);
  line-height: 1.14;
  font-weight: 700;
}

.qhse-hero-copy {
  margin: 0 0 20px;
  max-width: 480px;
  font-size: 14px;
  line-height: 1.55;
  color: rgba(236, 253, 245, 0.9);
}

.qhse-hero-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qhse-hero-pills span {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  color: #dcfce7;
  background: rgba(4, 47, 22, 0.42);
  border: 1px solid rgba(167, 243, 208, 0.3);
}

.qhse-register-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px clamp(18px, 3vw, 40px);
  background: #f4f7f5;
  min-height: 100dvh;
  box-sizing: border-box;
}

.qhse-register-card {
  width: 100%;
  max-width: 560px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 20px 26px;
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.08);
  box-sizing: border-box;
}

.qhse-card-title {
  margin: 0 0 2px;
  color: #112b14;
  font-size: 22px;
  font-weight: 700;
}

.qhse-card-sub {
  margin: 0 0 12px;
  color: #4b6b4f;
  font-size: 12px;
}

.qhse-register-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qhse-field-row {
  display: grid;
  grid-template-columns: 106px 1fr;
  align-items: center;
  gap: 10px;
}

.qhse-field-label {
  font-size: 12.5px;
  font-weight: 600;
  color: #1f2937;
  white-space: nowrap;
}

.qhse-field-row input {
  width: 100%;
  height: 36px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid #d1d5db;
  background-color: #ffffff !important;
  color: #111827 !important;
  -webkit-text-fill-color: #111827 !important;
  caret-color: #14532d !important;
  opacity: 1 !important;
  font-size: 13px;
  box-sizing: border-box;
}

.qhse-field-row input::placeholder {
  color: #6b7280 !important;
  -webkit-text-fill-color: #6b7280 !important;
  opacity: 1 !important;
}

.qhse-remember {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #374151;
  margin-top: 2px;
}

.qhse-login-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  border-radius: 8px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  color: #6b7280;
  font-size: 11.5px;
  font-weight: 500;
}

.qhse-login-link {
  color: #4b5563;
  font-size: 11.5px;
  font-weight: 700;
  text-decoration: underline;
}

.qhse-login-link:hover {
  color: #111827;
}

.qhse-register-error {
  margin: 0;
  color: #b91c1c;
  font-size: 12px;
  font-weight: 600;
}

.qhse-register-btn {
  height: 40px;
  margin-top: 2px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}

.qhse-register-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 900px) {
  .qhse-register-page {
    grid-template-columns: 1fr;
  }

  .qhse-register-hero {
    padding: 24px 20px;
  }

  .qhse-register-panel {
    min-height: auto;
  }

  .qhse-field-row {
    grid-template-columns: 92px 1fr;
  }
}
`;