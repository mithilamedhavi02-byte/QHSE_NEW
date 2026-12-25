// File: src/components/HumanResourceTopHeader.jsx
import { useEffect, useState } from 'react';
import { readStoredUser } from '../api/client';
import LoggedInUserBadge from './LoggedInUserBadge';

export const HR_COMPANIES = [
  'Hayleys Electronics Limited',
  'Fentons Smart Facilities Limited',
  'Energynet Limited',
  'Fentech Singapore Pte. Ltd',
  'Hayleys Mobility Limited',
  'Fentech Brands Limited',
  'HayWind One Limited'
];

export const HR_TOP_ITEMS = [
  {
    key: 'employees',
    label: 'Employees'
  },
  {
    key: 'employment',
    label: 'Employment'
  },
  {
    key: 'ohs',
    label: 'Occupational Health and Safety'
  },
  {
    key: 'training',
    label: 'Training and Education'
  },
  {
    key: 'communities',
    label: 'Local Communities'
  },
  {
    key: 'compensation',
    label: 'Employee Compensation & Financial Performance'
  },
  {
    key: 'procurement',
    label: 'Procurement Practice'
  },
  {
    key: 'customer',
    label: 'Customer Management'
  }
];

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

function SunWeatherIcon({ period }) {
  const props = {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.3,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  };

  if (period === 'evening') {
    return (
      <svg {...props}>
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" fill="currentColor" fillOpacity="0.2" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="4.5" fill="currentColor" />
      <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M6.49 17.51l-1.56 1.56M19.07 4.93l-1.56 1.56" />
    </svg>
  );
}

export default function HumanResourceTopHeader({
  activeKey = 'employees',
  onSelectKey,
  selectedCompany = '',
  onSelectCompany,
  companies = HR_COMPANIES,
  title = 'Human Resource',
  subtitle = 'Employees, employment, occupational health and safety, training and education, local communities, employee compensation & financial performance, procurement practice and customer management'
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const greeting = getTimeGreeting(now);
  const [typedGreeting, setTypedGreeting] = useState('');
  const activeUser = readStoredUser();
  useEffect(() => {
    const fullText = greeting.text;
    let index = 0;
    setTypedGreeting('');

    const typeTimer = setInterval(() => {
      index += 1;
      setTypedGreeting(fullText.slice(0, index));
      if (index >= fullText.length) {
        clearInterval(typeTimer);
      }
    }, 65);

    return () => clearInterval(typeTimer);
  }, [greeting.text]);

  return (
    <div className="qhrth-wrap">
      <style>{hrTopHeaderCss}</style>

      {/* Top Greeting & Clock Header */}
      <header className="qhrth-cmd-header" aria-label="Time greeting and live clock">
        <div className="qhrth-cmd-left">
          <div className="qhrth-cmd-title-line">
            <span className="qhrth-cmd-sun" aria-hidden="true">
              <SunWeatherIcon period={greeting.period} />
            </span>
            <span className="qhrth-cmd-greeting">{typedGreeting}</span>
            <span className="qhrth-cmd-wave" aria-hidden="true">👋</span>
          </div>

        </div>

        <div className="qhrth-cmd-right">
          <span className="qhrth-cmd-pill">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
            </svg>
            <span>{formatDateLabel(now)}</span>
          </span>

          <span className="qhrth-cmd-pill">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span>{formatTimeLabel(now)}</span>
          </span>

          <LoggedInUserBadge user={activeUser} />
        </div>
      </header>

      {/* Title Row Above Cards + Right-Side Company Selector */}
      <div className="qhrth-title-row">
        <div className="qhrth-title-left">
          <h1 className="qhrth-page-title">{title}</h1>
          {subtitle && <p className="qhrth-page-sub">{subtitle}</p>}
        </div>

        <div className="qhrth-company-picker">
          <label htmlFor="qhrth-company-select" className="qhrth-company-label">
            Select Company
          </label>
          <select
            id="qhrth-company-select"
            className="qhrth-company-select"
            value={selectedCompany}
            onChange={(e) => onSelectCompany && onSelectCompany(e.target.value)}
          >
            <option value="">-- Choose a Company --</option>
            {companies.map((company) => (
              <option key={company} value={company}>
                {company}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Single-Line HR Category Cards Strip */}
      <section className="qhrth-top-strip" aria-label="Human resource categories">
        {HR_TOP_ITEMS.map((item) => {
          const isCurrent = activeKey === item.key;

          return (
            <button
              key={item.key}
              type="button"
              className={`qhrth-strip-card ${isCurrent ? 'is-current-page' : ''}`}
              onClick={() => onSelectKey && onSelectKey(item.key)}
              aria-current={isCurrent ? 'page' : undefined}
              title={item.label}
            >
              <span className="qhrth-strip-label">{item.label}</span>
            </button>
          );
        })}
      </section>
    </div>
  );
}

const hrTopHeaderCss = `
.qhrth-wrap,.qhrth-wrap *{color-scheme:light;box-sizing:border-box}
.qhrth-wrap{display:flex;flex-direction:column;gap:10px;width:100%;font-family:'Poppins','Segoe UI',system-ui,sans-serif}

/* Top Greeting & Clock Header */
.qhrth-cmd-header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;
  padding:2px 0 8px;border-bottom:1px solid rgba(34,166,72,0.16)}

.qhrth-cmd-left{display:flex;flex-direction:column;gap:2px;min-width:0}
.qhrth-cmd-title-line{display:flex;align-items:center;flex-wrap:wrap;gap:8px;line-height:1.2;min-height:24px}
.qhrth-cmd-sun{display:inline-flex;align-items:center;justify-content:center;color:#f59e0b;flex-shrink:0}
.qhrth-cmd-greeting{font-size:20px;font-weight:700;color:#f59e0b;letter-spacing:-0.01em;min-width:4ch}
.qhrth-cmd-wave{font-size:19px;line-height:1}

.qhrth-cmd-right{display:flex;align-items:center;flex-wrap:wrap;gap:10px}

.qhrth-cmd-pill{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px;border-radius:999px;
  background:#ffffff;border:1.5px solid #d5ecb0;
  box-shadow:0 3px 10px rgba(19,51,24,0.05);
  color:#133318;font-size:11.5px;font-weight:600;white-space:nowrap}
.qhrth-cmd-pill svg{color:#22a648;flex-shrink:0}

/* Heading Above Cards + Right-Side Company Selector */
.qhrth-title-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}
.qhrth-title-left{min-width:0;flex:1 1 320px}
.qhrth-page-title{margin:0;font-size:22px;font-weight:700;color:#112b14;line-height:1.2}
.qhrth-page-sub{margin:2px 0 0;font-size:11.5px;font-style:italic;color:#2c5922}

.qhrth-company-picker{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-left:auto}
.qhrth-company-label{font-size:11.5px;font-weight:700;color:#112b14;white-space:nowrap}
.qhrth-company-select{height:36px;min-width:240px;max-width:100%;padding:0 32px 0 12px;
  border-radius:10px;border:1.5px solid #2d8f40;background-color:#ffffff;
  color:#112b14;font-size:12px;font-weight:600;cursor:pointer;
  box-shadow:0 3px 10px rgba(19,51,24,0.06);
  appearance:none;-webkit-appearance:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%23134b1e' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");
  background-repeat:no-repeat;background-position:right 11px center;background-size:10px 7px}
.qhrth-company-select:focus{outline:none;border-color:#134b1e;box-shadow:0 0 0 3px rgba(45,143,64,0.18)}

/* Compact Single-Line Cards Strip (8 Cards in 1 Row) */
.qhrth-top-strip{position:relative;z-index:20;display:flex;align-items:stretch;gap:5px;width:100%;
  overflow-x:auto;padding-bottom:2px;scrollbar-width:thin}

.qhrth-strip-card{position:relative;flex:1 1 0;min-width:0;min-height:46px;border-radius:12px;padding:7px 8px;
  display:flex;align-items:center;justify-content:center;
  text-align:center;overflow:hidden;color:#ffffff;cursor:pointer;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border:1px solid rgba(134,239,172,0.52);
  border-bottom:2px solid #0d3615;
  box-shadow:0 5px 10px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.4);
  transition:transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease}

.qhrth-strip-card::before{content:'';position:absolute;top:-45%;left:-22%;width:145%;height:80%;
  background:linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.02) 100%);
  transform:rotate(-7deg);pointer-events:none}

.qhrth-strip-card:hover{transform:translateY(-1.5px);filter:brightness(1.05);
  box-shadow:0 8px 14px rgba(13,54,21,0.26), inset 0 1px 1px rgba(255,255,255,0.5)}

.qhrth-strip-card.is-current-page{border:1.5px solid #bef264;
  box-shadow:0 0 0 2px rgba(190,242,100,0.32), 0 8px 14px rgba(13,54,21,0.28), inset 0 1px 1px rgba(255,255,255,0.52)}

.qhrth-strip-label{position:relative;z-index:1;font-size:11px;font-weight:700;color:#ffffff;line-height:1.2;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}

@media (max-width:900px){
  .qhrth-company-picker{margin-left:0;width:100%}
  .qhrth-company-select{flex:1 1 200px}
  .qhrth-top-strip{flex-wrap:wrap}
  .qhrth-strip-card{flex:1 1 calc(50% - 6px);min-width:140px}
}
@media (max-width:540px){
  .qhrth-strip-card{flex:1 1 100%}
}
`;