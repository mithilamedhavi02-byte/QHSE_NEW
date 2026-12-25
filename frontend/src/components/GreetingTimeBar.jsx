import { useEffect, useState } from 'react';
import { readStoredUser } from '../api/client';

function getTimeGreeting(date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return { text: 'Good Morning', period: 'morning' };
  }
  if (hour >= 12 && hour < 17) {
    return { text: 'Good Afternoon', period: 'afternoon' };
  }
  return { text: 'Good Evening', period: 'evening' };
}

function formatDateLabel(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function formatTimeLabel(date) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
}

function getInitials(name, email) {
  const source = String(name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function GreetingIcon({ period }) {
  const p = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  };

  if (period === 'evening') {
    return (
      <svg {...p}>
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    );
  }

  return (
    <svg {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </svg>
  );
}

export default function GreetingTimeBar({ user: userProp = null, division: divisionProp = '' }) {
  const [now, setNow] = useState(() => new Date());
  const [storedUser, setStoredUser] = useState(() => readStoredUser());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const syncUser = () => setStoredUser(readStoredUser());
    syncUser();
    window.addEventListener('storage', syncUser);
    window.addEventListener('qhse-auth-change', syncUser);
    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('qhse-auth-change', syncUser);
    };
  }, []);

 

  return (
    <div
      className="qgt-welcome-bar"
      aria-label="Time greeting, live clock, and logged-in user details"
    >
      <style>{barCss}</style>

      <div className="qgt-welcome-left">
        <span className="qgt-welcome-sun">
          <GreetingIcon period={greeting.period} />
        </span>
        <span className="qgt-welcome-greeting">{greeting.text}</span>

        <span className="qgt-left-user-badge" title={`${displayName} — Division: ${displayDivision}`}>
          <UserIcon />
          <span className="qgt-left-user-name">{displayName}</span>
        </span>
      </div>

      <div className="qgt-welcome-right">
        <span className="qgt-meta-pill">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span>{formatDateLabel(now)}</span>
        </span>

        <span className="qgt-meta-pill">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span>{formatTimeLabel(now)}</span>
        </span>

        <div
          className="qgt-user-chip"
          title={`${displayName} — Division: ${displayDivision}`}
        >
          <span className="qgt-user-avatar" aria-hidden="true">
            {initials}
          </span>
          <div className="qgt-user-meta">
            <span className="qgt-user-name">{displayName}</span>
            <span className="qgt-user-division">Division: {displayDivision}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const barCss = `
.qgt-welcome-bar{position:relative;width:100%;border-radius:16px;padding:10px 16px;
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;
  background-color:#0f5c2a;
  background-image:
    radial-gradient(ellipse 62% 130% at 14% 18%, rgba(167, 243, 208, 0.42) 0%, rgba(52, 211, 153, 0.16) 52%, transparent 78%),
    radial-gradient(ellipse 58% 120% at 54% 85%, rgba(110, 231, 183, 0.28) 0%, rgba(16, 185, 129, 0.08) 58%, transparent 82%),
    radial-gradient(ellipse 68% 135% at 88% 22%, rgba(4, 47, 22, 0.68) 0%, rgba(6, 78, 59, 0.32) 60%, transparent 85%),
    repeating-linear-gradient(128deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.02) 14px, rgba(4,47,22,0.14) 28px, rgba(255,255,255,0.06) 42px),
    linear-gradient(125deg, #22a052 0%, #137a3b 46%, #0a4e24 100%);
  border:1px solid rgba(167,243,208,0.58);border-bottom:3px solid #08381a;
  box-shadow:0 9px 18px rgba(8,56,26,0.22), inset 0 1px 1px rgba(255,255,255,0.45);
  overflow:hidden;color:#ffffff;font-family:'Poppins','Segoe UI',system-ui,sans-serif}

.qgt-welcome-bar::before{content:'';position:absolute;inset:0;
  background:linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.04) 45%, rgba(0,0,0,0.08) 100%);
  pointer-events:none}

.qgt-welcome-left,.qgt-welcome-right{position:relative;z-index:1;display:flex;align-items:center;gap:10px;flex-wrap:wrap}

.qgt-welcome-sun{width:28px;height:28px;border-radius:50%;
  background:radial-gradient(circle at 30% 25%, #fde047 0%, #f59e0b 75%, #b45309 100%);
  color:#ffffff;border:1px solid rgba(254,249,195,0.7);
  display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;
  box-shadow:0 3px 8px rgba(0,0,0,0.25), inset 0 1px 1px rgba(255,255,255,0.6)}

.qgt-welcome-greeting{font-size:14.5px;font-weight:700;color:#ffffff;line-height:1.2;text-shadow:0 1px 2px rgba(0,0,0,0.2)}

.qgt-left-user-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;
  background:rgba(4,47,22,0.45);border:1px solid rgba(187,247,208,0.42);
  color:#ffffff;font-size:12px;font-weight:600;max-width:240px}

.qgt-left-user-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.qgt-meta-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;
  background:rgba(255,255,255,0.16);border:1px solid rgba(187,247,208,0.38);
  color:#ffffff;font-size:11.5px;font-weight:600;white-space:nowrap;
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.25)}

.qgt-user-chip{display:inline-flex;align-items:center;gap:8px;padding:4px 12px 4px 5px;border-radius:999px;
  background:rgba(4,47,22,0.52);border:1px solid rgba(187,247,208,0.52);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.22);max-width:300px}

.qgt-user-avatar{width:26px;height:26px;border-radius:50%;flex-shrink:0;
  display:inline-flex;align-items:center;justify-content:center;
  background:linear-gradient(135deg,#fde047 0%,#16a34a 100%);
  color:#052e16;font-size:10.5px;font-weight:800;letter-spacing:0.3px}

.qgt-user-meta{display:flex;flex-direction:column;line-height:1.12;min-width:0}

.qgt-user-name{font-size:12px;font-weight:700;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.qgt-user-division{font-size:10px;font-weight:600;color:#dcfce7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`;