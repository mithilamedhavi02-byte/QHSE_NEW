// File: EnvironmentTopHeader.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { readStoredUser } from '../api/client';
import LoggedInUserBadge from './LoggedInUserBadge';
import environmentalIcon from '../assets/environmental.png';
import batteryChargeIcon from '../assets/battery-charge.png';
import warningIcon from '../assets/warning.png';
import dropsIcon from '../assets/drops.png';
import wasteIcon from '../assets/waste.png';
import co2CloudIcon from '../assets/co2-cloud.png';

const ENVIRONMENT_TOP_ITEMS = [
  {
    key: 'biodiversity',
    label: 'Biodiversity & Performance',
    icon: environmentalIcon
  },
  {
    key: 'energy',
    label: 'Energy',
    icon: batteryChargeIcon
  },
  {
    key: 'incidents',
    label: 'Environmental Incidents',
    icon: warningIcon
  },
  {
    key: 'water',
    label: 'Water',
    icon: dropsIcon
  },
  {
    key: 'waste',
    label: 'Waste',
    icon: wasteIcon
  },
  {
    key: 'ghg',
    label: 'GHG',
    icon: co2CloudIcon
  }
];

// Card click -> goes straight to this page (no dropdown)
const CARD_TARGETS = {
  biodiversity: '/environment/biodiversity-performance?type=tree-planting',
  energy: '/environment/renewable-energy', // Renewable auto-displays first
  incidents: '/environment/environmental-incidents?type=fire-incident',
  water: '/environment/water?section=withdrawal',
  waste: '/environment/waste',
  ghg: '/environment/ghg-emissions'
};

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
  const p = {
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
      <svg {...p}>
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" fill="currentColor" fillOpacity="0.2" />
      </svg>
    );
  }

  return (
    <svg {...p}>
      <circle cx="12" cy="12" r="4.5" fill="currentColor" />
      <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M6.49 17.51l-1.56 1.56M19.07 4.93l-1.56 1.56" />
    </svg>
  );
}

function EnvIcon({ src, alt }) {
  return (
    <img
      src={src}
      alt={alt}
      className="qeth-strip-icon-img"
    />
  );
}

export default function EnvironmentTopHeader({
  activeKey = null,
  title = 'Environment',
  subtitle = 'Energy, biodiversity & performance, environmental incidents & impacts, water, waste & GHG emissions'
}) {
  const navigate = useNavigate();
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
    <div className="qeth-wrap">
      <style>{topHeaderCss}</style>

      {/* Top Greeting & Clock Header */}
      <header className="qeth-cmd-header" aria-label="Time greeting and live clock">
        <div className="qeth-cmd-left">
          <div className="qeth-cmd-title-line">
            <span className="qeth-cmd-sun" aria-hidden="true">
              <SunWeatherIcon period={greeting.period} />
            </span>
            <span className="qeth-cmd-greeting">{typedGreeting}</span>
            <span className="qeth-cmd-wave" aria-hidden="true">👋</span>
          </div>

        </div>

        <div className="qeth-cmd-right">
          <span className="qeth-cmd-pill">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
            </svg>
            <span>{formatDateLabel(now)}</span>
          </span>

          <span className="qeth-cmd-pill">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span>{formatTimeLabel(now)}</span>
          </span>

          <LoggedInUserBadge user={activeUser} />
        </div>
      </header>

      {/* Environment Title Row Above Cards */}
      <div className="qeth-title-row">
        <div>
          <h1 className="qeth-page-title">{title}</h1>
          {subtitle && <p className="qeth-page-sub">{subtitle}</p>}
        </div>
      </div>

      {/* Environment Category Cards Strip */}
      <section className="qeth-top-strip" aria-label="Environment categories">
        {ENVIRONMENT_TOP_ITEMS.map((item) => {
          const isCurrentPage = activeKey === item.key;

          return (
            <div key={item.key} className="qeth-strip-dropdown-wrap">
              <button
                type="button"
                className={`qeth-strip-card card-${item.key} ${isCurrentPage ? 'is-current-page' : ''}`}
                onClick={() => navigate(CARD_TARGETS[item.key])}
                aria-current={isCurrentPage ? 'page' : undefined}
              >
                <div className="qeth-card-top">
                  <span className="qeth-strip-label">{item.label}</span>
                  <span className="qeth-strip-icon-badge">
                    <EnvIcon src={item.icon} alt={item.label} />
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}

const topHeaderCss = `
.qeth-wrap,.qeth-wrap *{color-scheme:light}
.qeth-wrap{display:flex;flex-direction:column;gap:12px;width:100%;font-family:'Poppins','Segoe UI',system-ui,sans-serif}

/* Top Greeting & Clock Header */
.qeth-cmd-header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;
  padding:2px 0 10px;border-bottom:1px solid rgba(34,166,72,0.16)}

.qeth-cmd-left{display:flex;flex-direction:column;gap:3px;min-width:0}
.qeth-cmd-title-line{display:flex;align-items:center;flex-wrap:wrap;gap:8px;line-height:1.2;min-height:24px}
.qeth-cmd-sun{display:inline-flex;align-items:center;justify-content:center;color:#f59e0b;flex-shrink:0}
.qeth-cmd-greeting{font-size:20px;font-weight:700;color:#f59e0b;letter-spacing:-0.01em;min-width:4ch}
.qeth-cmd-wave{font-size:19px;line-height:1}

.qeth-cmd-right{display:flex;align-items:center;flex-wrap:wrap;gap:10px}

.qeth-cmd-pill{display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 14px;border-radius:999px;
  background:#ffffff;border:1.5px solid #d5ecb0;
  box-shadow:0 3px 10px rgba(19,51,24,0.05);
  color:#133318;font-size:12px;font-weight:600;white-space:nowrap}
.qeth-cmd-pill svg{color:#22a648;flex-shrink:0}

/* Environment Heading Above Cards */
.qeth-title-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
.qeth-page-title{margin:0;font-size:23px;font-weight:700;color:#112b14;line-height:1.2}
.qeth-page-sub{margin:3px 0 0;font-size:12px;font-style:italic;color:#2c5922}

.qeth-top-strip{position:relative;z-index:20;display:grid;grid-template-columns:repeat(6, minmax(0, 1fr));gap:10px;width:100%;
  background:transparent;padding:0;border-radius:0;box-shadow:none;overflow:visible}

.qeth-strip-dropdown-wrap{position:relative;min-width:0;display:flex}

.qeth-strip-card{position:relative;width:100%;min-height:54px;border-radius:14px;padding:10px 13px;
  display:flex;align-items:center;justify-content:space-between;min-width:0;
  text-align:left;overflow:hidden;color:#ffffff;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border:1px solid rgba(134,239,172,0.52);
  border-bottom:2.5px solid #0d3615;
  box-shadow:0 7px 14px rgba(13,54,21,0.22), inset 0 1px 1px rgba(255,255,255,0.42);
  transition:transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease}

.qeth-strip-card.card-energy{background:linear-gradient(180deg, #2b8c44 0%, #1b6930 52%, #114820 100%)}
.qeth-strip-card.card-biodiversity{background:linear-gradient(180deg, #32943e 0%, #206f29 52%, #144d1a 100%)}
.qeth-strip-card.card-incidents{background:linear-gradient(180deg, #2b8a3e 0%, #1d692c 52%, #134a1e 100%)}
.qeth-strip-card.card-water{background:linear-gradient(180deg, #258d4d 0%, #176b38 52%, #0e4925 100%)}
.qeth-strip-card.card-waste{background:linear-gradient(180deg, #389639 0%, #247225 52%, #164f16 100%)}
.qeth-strip-card.card-ghg{background:linear-gradient(180deg, #268c46 0%, #17662f 52%, #0e461f 100%)}

.qeth-strip-card::before{content:'';position:absolute;top:-45%;left:-22%;width:145%;height:80%;
  background:linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.02) 100%);
  transform:rotate(-7deg);pointer-events:none}

.qeth-strip-card:hover,.qeth-strip-card.is-open{transform:translateY(-2px);filter:brightness(1.04);
  box-shadow:0 11px 18px rgba(13,54,21,0.28), inset 0 1px 1px rgba(255,255,255,0.52)}

.qeth-strip-card.is-current-page{border:1.5px solid #bef264;
  box-shadow:0 0 0 2px rgba(190,242,100,0.32), 0 10px 18px rgba(13,54,21,0.28), inset 0 1px 1px rgba(255,255,255,0.52)}

.qeth-card-top{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%}
.qeth-strip-label{font-size:13px;font-weight:700;color:#ffffff;line-height:1.25;flex:1;min-width:0}

.qeth-strip-icon-badge{position:relative;width:28px;height:28px;border-radius:50%;
  background:radial-gradient(circle at 30% 25%, #379c4b 0%, #195d28 75%, #12441d 100%);
  color:#ffffff;border:1.5px solid rgba(187,247,208,0.58);
  display:flex;align-items:center;justify-content:center;flex-shrink:0;
  box-shadow:0 3px 6px rgba(0,0,0,0.28), inset 0 1px 1px rgba(255,255,255,0.42)}

.qeth-strip-icon-img{width:15px;height:15px;object-fit:contain;display:block;
  transform-origin:50% 15%;
  animation:qethIconSwing 2.2s ease-in-out infinite}

.qeth-strip-dropdown-wrap:nth-child(2) .qeth-strip-icon-img{animation-delay:0.3s}
.qeth-strip-dropdown-wrap:nth-child(3) .qeth-strip-icon-img{animation-delay:0.6s}
.qeth-strip-dropdown-wrap:nth-child(4) .qeth-strip-icon-img{animation-delay:0.9s}
.qeth-strip-dropdown-wrap:nth-child(5) .qeth-strip-icon-img{animation-delay:1.2s}
.qeth-strip-dropdown-wrap:nth-child(6) .qeth-strip-icon-img{animation-delay:1.5s}

.qeth-strip-card:hover .qeth-strip-icon-img{animation-duration:0.9s}

@keyframes qethIconSwing{
  0%,100%{transform:rotate(-16deg)}
  50%{transform:rotate(16deg)}
}

@media (prefers-reduced-motion: reduce){
  .qeth-strip-icon-img{animation:none !important}
}

@media (max-width:1280px){
  .qeth-top-strip{grid-template-columns:repeat(3, minmax(0, 1fr))}
}
@media (max-width:760px){
  .qeth-top-strip{grid-template-columns:minmax(0,1fr)}
}
`;