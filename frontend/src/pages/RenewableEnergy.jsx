// File: RenewableEnergy.jsx
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import EnvironmentTopHeader from '../components/EnvironmentTopHeader';

const RENEWABLE_SECTIONS = [
  {
    id: 'solar-energy',
    number: '1',
    title: 'Solar Energy Generation',
    question: 'Has solar energy been generated or consumed during the reporting period?',
    fields: [
      { key: 'siteName', label: 'Facility / Site Name', placeholder: 'Enter facility or site name' },
      { key: 'systemCapacity', label: 'System Capacity (kWp)', placeholder: 'Enter solar capacity in kWp' },
      { key: 'energyGenerated', label: 'Energy Generated (kWh)', placeholder: 'Enter energy generated in kWh' },
      { key: 'usageNotes', label: 'Usage / Export Notes', placeholder: 'Enter usage or grid export notes' }
    ]
  },
  {
    id: 'wind-hydro-energy',
    number: '2',
    title: 'Wind & Hydro Clean Energy',
    question: 'Has wind, hydro, or other renewable clean energy been recorded during the reporting period?',
    fields: [
      { key: 'sourceType', label: 'Clean Energy Source', placeholder: 'e.g. Wind, Hydro, Biomass' },
      { key: 'providerName', label: 'Supplier / Source Name', placeholder: 'Enter supplier or source name' },
      { key: 'energyConsumed', label: 'Energy Consumed (kWh)', placeholder: 'Enter energy consumed in kWh' },
      { key: 'reportingPeriod', label: 'Reporting Period / Meter', placeholder: 'Enter period or meter reference' }
    ]
  }
];

const PAGE_SIZE_OPTIONS = [5, 10, 20, 'All'];

const getTodayDateStr = () => new Date().toISOString().slice(0, 10);

function createEmptyValuesMap() {
  const map = {};
  RENEWABLE_SECTIONS.forEach((sec) => {
    map[sec.id] = {};
    sec.fields.forEach((f) => {
      map[sec.id][f.key] = '';
    });
  });
  return map;
}

function createInitialDatesMap() {
  const map = {};
  RENEWABLE_SECTIONS.forEach((sec) => {
    map[sec.id] = getTodayDateStr();
  });
  return map;
}

const NAV_ROUTES = {
  dashboard: '/dashboard',
  environment: '/environment',
  hr: '/hr',
  marketing: '/marketing',
  procurement: '/procurement',
  travel: '/travel'
};

export default function RenewableEnergy() {
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const [navExpanded, setNavExpanded] = useState(false);

  const [selectedSectionId, setSelectedSectionId] = useState(() => {
    const wanted = new URLSearchParams(routeLocation.search).get('type');
    return RENEWABLE_SECTIONS.some((x) => x.id === wanted) ? wanted : 'solar-energy';
  });

  const [answers, setAnswers] = useState({
    'solar-energy': 'Yes',
    'wind-hydro-energy': 'Yes'
  });

  const [datesBySection, setDatesBySection] = useState(createInitialDatesMap);
  const [valuesBySection, setValuesBySection] = useState(createEmptyValuesMap);
  const [records, setRecords] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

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

  const activeSection =
    RENEWABLE_SECTIONS.find((s) => s.id === selectedSectionId) || RENEWABLE_SECTIONS[0];
  const currentAnswer = answers[activeSection.id] || 'No';
  const currentDate = datesBySection[activeSection.id] || getTodayDateStr();
  const currentValues = valuesBySection[activeSection.id] || {};

  const openFormModal = () => {
    setDatesBySection((prev) => ({
      ...prev,
      [activeSection.id]: prev[activeSection.id] || getTodayDateStr()
    }));
    setErrorMsg('');
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setErrorMsg('');
    setIsFormModalOpen(false);
  };

  const handleSelectSection = (secId) => {
    setSelectedSectionId(secId);
    setCurrentPage(1);
    setIsFormModalOpen(false);
    setErrorMsg('');
  };

  const handleAnswerSelect = (secId, choice) => {
    setAnswers((prev) => ({ ...prev, [secId]: choice }));
    if (choice !== 'Yes') {
      setIsFormModalOpen(false);
    }
    setErrorMsg('');
  };

  const handleDateChange = (secId, dateVal) => {
    setDatesBySection((prev) => ({ ...prev, [secId]: dateVal }));
    if (errorMsg) setErrorMsg('');
  };

  const handleFieldChange = (secId, fieldKey, val) => {
    setValuesBySection((prev) => ({
      ...prev,
      [secId]: {
        ...(prev[secId] || {}),
        [fieldKey]: val
      }
    }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (currentAnswer !== 'Yes') {
      setErrorMsg('Please select "Yes" and fill in the text fields.');
      return;
    }

    const entryDate = currentDate || getTodayDateStr();
    if (!entryDate) {
      setErrorMsg('Please select a Date before submitting.');
      return;
    }

    const savedFields = {};
    let hasValue = false;

    activeSection.fields.forEach((field) => {
      const text = (currentValues[field.key] || '').trim();
      savedFields[field.key] = text || '—';
      if (text) hasValue = true;
    });

    if (!hasValue) {
      setErrorMsg('Please fill in at least one text field before submitting.');
      return;
    }

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: entryDate,
      sectionId: activeSection.id,
      sectionTitle: `${activeSection.number}. ${activeSection.title}`,
      question: activeSection.question,
      answer: currentAnswer,
      details: savedFields
    };

    setRecords((prev) => [newEntry, ...prev]);
    setCurrentPage(1);
    setDatesBySection((prev) => ({
      ...prev,
      [activeSection.id]: getTodayDateStr()
    }));
    setValuesBySection((prev) => {
      const cleared = {};
      activeSection.fields.forEach((f) => {
        cleared[f.key] = '';
      });
      return {
        ...prev,
        [activeSection.id]: cleared
      };
    });
    setErrorMsg('');
    setIsFormModalOpen(false);
  };

  const handleRemove = (id) => {
    setRecords((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePageSizeChange = (e) => {
    const val = e.target.value;
    setRowsPerPage(val === 'All' ? 'All' : Number(val));
    setCurrentPage(1);
  };

  const sectionRecords = records.filter((item) => item.sectionId === activeSection.id);
  const effectivePageSize = rowsPerPage === 'All' ? Math.max(1, sectionRecords.length) : rowsPerPage;
  const totalPages =
    rowsPerPage === 'All' ? 1 : Math.max(1, Math.ceil(sectionRecords.length / effectivePageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * effectivePageSize;
  const paginatedRecords =
    rowsPerPage === 'All'
      ? sectionRecords
      : sectionRecords.slice(startIndex, startIndex + effectivePageSize);

  const handleSelectTab = (tabId) => {
    const targetPath = NAV_ROUTES[tabId];
    if (targetPath) navigate(targetPath);
  };

  useEffect(() => {
    const wanted = new URLSearchParams(routeLocation.search).get('type');
    if (RENEWABLE_SECTIONS.some((x) => x.id === wanted)) {
      setSelectedSectionId(wanted);
      setCurrentPage(1);
    }
  }, [routeLocation.search]);

  return (
    <div className="qre-root">
      <style>{css}</style>

      <div className={`qre-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qre-left-rail">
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

        <main className="qre-main">
          <EnvironmentTopHeader activeKey="energy" />

          <div className="qre-head">
            <div>
              <h1>Energy</h1>
              <p className="qre-sub">
                Solar, wind, hydro &amp; clean energy consumption records
              </p>
            </div>

            <div className="qre-mode-tabs" role="tablist" aria-label="Energy type">
              <button
                type="button"
                role="tab"
                aria-selected="true"
                className="qre-mode-tab is-active"
                onClick={() => navigate('/environment/renewable-energy')}
              >
                Renewable
              </button>
              <button
                type="button"
                role="tab"
                aria-selected="false"
                className="qre-mode-tab"
                onClick={() => navigate('/environment/non-renewable-energy')}
              >
                Non-Renewable
              </button>
            </div>
          </div>

          <nav className="qre-pill-bar" aria-label="Renewable energy categories">
            {RENEWABLE_SECTIONS.map((sec) => {
              const isSelected = sec.id === selectedSectionId;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelectSection(sec.id)}
                  className={`qre-pill-tab ${isSelected ? 'is-active' : ''}`}
                  aria-pressed={isSelected}
                >
                  {sec.title}
                </button>
              );
            })}
          </nav>

          <section className="qre-card qre-qa-card" aria-label={activeSection.title}>
            <div className="qre-question-box">
              <p className="qre-question-text">{activeSection.question}</p>

              <div className="qre-actions-right">
                <div className="qre-yesno-group" role="radiogroup" aria-label={activeSection.question}>
                  {['Yes', 'No'].map((choice) => {
                    const active = currentAnswer === choice;
                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => handleAnswerSelect(activeSection.id, choice)}
                        className={`qre-yesno-btn ${active ? 'is-active' : ''} ${
                          choice === 'Yes' ? 'is-yes' : 'is-no'
                        }`}
                        aria-pressed={active}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </div>

                {currentAnswer === 'Yes' && (
                  <button type="button" className="qre-btn-primary" onClick={openFormModal}>
                    + Add Entry
                  </button>
                )}
              </div>
            </div>

            {currentAnswer === 'No' && (
              <div className="qre-no-banner">
                No reported for <strong>{activeSection.title}</strong> during the reporting period.
              </div>
            )}
          </section>

          {currentAnswer === 'Yes' && isFormModalOpen && (
            <div
              className="qre-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="re-modal-title"
              onClick={closeFormModal}
            >
              <div className="qre-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qre-modal-header">
                  <div>
                    <h2 id="re-modal-title">{activeSection.number}. {activeSection.title}</h2>
                    <span className="qre-modal-sub">Fill the details and save to the table</span>
                  </div>
                  <button
                    type="button"
                    className="qre-modal-close"
                    onClick={closeFormModal}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <form className="qre-modal-body" onSubmit={handleSubmit}>
                  <div className="qre-field">
                    <label htmlFor={`${activeSection.id}-date`}>Date</label>
                    <input
                      id={`${activeSection.id}-date`}
                      type="date"
                      required
                      value={currentDate}
                      onChange={(e) => handleDateChange(activeSection.id, e.target.value)}
                    />
                  </div>

                  <div className="qre-fields-grid">
                    {activeSection.fields.map((field) => (
                      <div key={field.key} className="qre-field">
                        <label htmlFor={`${activeSection.id}-${field.key}`}>{field.label}</label>
                        <input
                          id={`${activeSection.id}-${field.key}`}
                          type="text"
                          placeholder={field.placeholder}
                          value={currentValues[field.key] || ''}
                          onChange={(e) =>
                            handleFieldChange(activeSection.id, field.key, e.target.value)
                          }
                        />
                      </div>
                    ))}
                  </div>

                  {errorMsg && <p className="qre-error">{errorMsg}</p>}

                  <div className="qre-modal-footer">
                    <button type="button" className="qre-btn-cancel" onClick={closeFormModal}>
                      Cancel
                    </button>
                    <button type="submit" className="qre-btn-primary">
                      Save &amp; Update Table
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <section className="qre-card" aria-label="Submitted records table">
            <div className="qre-table-meta-bar">
              <label className="qre-show-select-wrap">
                <span>Show</span>
                <select
                  className="qre-show-select"
                  value={rowsPerPage}
                  onChange={handlePageSizeChange}
                  aria-label="Rows per page"
                >
                  {PAGE_SIZE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <span>rows</span>
              </label>
            </div>

            <div className="qre-table-wrap">
              <table className="qre-table">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Date</th>
                    {activeSection.fields.map((field) => (
                      <th key={field.key}>{field.label}</th>
                    ))}
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRecords.length === 0 ? (
                    <tr>
                      <td colSpan={activeSection.fields.length + 3} className="qre-empty">
                        No entries added yet. Select &ldquo;Yes&rdquo; and click &ldquo;+ Add Entry&rdquo; to add a record.
                      </td>
                    </tr>
                  ) : (
                    paginatedRecords.map((row, index) => (
                      <tr key={row.id}>
                        <td>
                          <span className="qre-row-num">{startIndex + index + 1}</span>
                        </td>
                        <td className="qre-val-cell">{row.date || '—'}</td>
                        {activeSection.fields.map((field) => (
                          <td key={field.key} className="qre-val-cell">
                            {row.details?.[field.key] || '—'}
                          </td>
                        ))}
                        <td>
                          <button
                            type="button"
                            className="qre-btn-remove"
                            onClick={() => handleRemove(row.id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {sectionRecords.length > 0 && (
              <div className="qre-pagination" aria-label="Table pagination">
                <span className="qre-page-info">
                  Showing {startIndex + 1}–{startIndex + paginatedRecords.length} of{' '}
                  {sectionRecords.length}
                </span>

                <div className="qre-page-controls">
                  <button
                    type="button"
                    className="qre-page-btn"
                    disabled={safePage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      className={`qre-page-btn ${safePage === pageNum ? 'is-active' : ''}`}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    className="qre-page-btn"
                    disabled={safePage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

const css = `
.qre-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;background:#ffffff;color-scheme:light;
  font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qre-root *{box-sizing:border-box}
.qre-root h1,.qre-root h2,.qre-root p{margin:0;letter-spacing:0;font-family:inherit}
.qre-root h1,.qre-root h2{color:#112b14}
.qre-root button,.qre-root input,.qre-root select{font-family:inherit}
.qre-root button{cursor:pointer}
.qre-root button:focus-visible,.qre-root input:focus-visible,.qre-root select:focus-visible{outline:2px solid #22a648;outline-offset:2px}

.qre-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:#ffffff}
.qre-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qre-left-rail{position:relative;width:100%;height:100%;padding:14px 0 14px 12px;display:flex;align-items:stretch;min-width:0;background:#ffffff}
.qre-main{height:100%;width:100%;min-width:0;padding:14px 18px 18px;background:#ffffff;overflow-y:auto;display:flex;flex-direction:column;gap:8px}

.qre-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qre-head h1{font-size:19px;font-weight:700;line-height:1.15}
.qre-sub{font-size:11px;color:#4b6b4f;font-style:italic;margin-top:2px}

.qre-mode-tabs{display:inline-flex;align-items:center;gap:2px;padding:2.5px;border-radius:999px;
  background:#ffffff;border:1px solid #e5e7eb}
.qre-mode-tab{height:26px;padding:0 11px;border-radius:999px;border:none;background:#ffffff;
  color:#1f4d26;font-size:10.5px;font-weight:600;white-space:nowrap;line-height:1;transition:all 0.16s ease}
.qre-mode-tab:hover{background:#f9fafb;color:#112b14}
.qre-mode-tab.is-active{color:#ffffff;
  background:linear-gradient(180deg,#2d8f40 0%,#1e6c2e 52%,#134b1e 100%);
  box-shadow:0 2px 6px rgba(13,54,21,0.2)}

.qre-card{background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 14px;
  box-shadow:0 2px 8px rgba(0,0,0,0.03)}
.qre-qa-card{display:flex;flex-direction:column;gap:4px;padding:5px 12px;border-radius:11px}
.qre-table-meta-bar{display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px}
.qre-show-select-wrap{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500;color:#4b6b4f}
.qre-show-select{height:28px;padding:0 8px;border:1px solid #d1d5db;border-radius:999px;background:#ffffff;
  color:#133318;font-size:11px;font-weight:600;cursor:pointer}

.qre-pill-bar{position:relative;z-index:10;display:flex;align-items:center;gap:4px;flex-wrap:wrap;width:100%;
  background:#ffffff;border:1px solid #e5e7eb;border-radius:999px;padding:4px;overflow:visible}

.qre-pill-tab{border:none;background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;
  padding:6px 11px;border-radius:999px;white-space:nowrap;line-height:1.15;
  transition:background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease}

.qre-pill-tab:hover{background:#f9fafb;color:#112b14}

.qre-pill-tab.is-active{position:relative;overflow:hidden;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  color:#ffffff;border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;
  box-shadow:0 4px 10px rgba(13,54,21,0.22), inset 0 1px 1px rgba(255,255,255,0.42)}

.qre-question-box{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;
  background:transparent;border:none;border-radius:0;padding:1px 0;min-height:28px}
.qre-question-text{font-size:12px;font-weight:500;color:#112b14;flex:1 1 420px;line-height:1.25}
.qre-actions-right{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.qre-yesno-group{display:inline-flex;gap:6px}
.qre-yesno-btn{min-width:68px;height:27px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;line-height:1;transition:all 0.16s ease}
.qre-yesno-btn:hover{background:#f9fafb}
.qre-yesno-btn.is-active.is-yes{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;color:#ffffff;
  box-shadow:0 3px 8px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qre-yesno-btn.is-active.is-no{background:#dc2626;border-color:#dc2626;color:#ffffff;
  box-shadow:0 3px 8px rgba(220,38,38,0.22)}

.qre-no-banner{padding:5px 10px;border-radius:8px;background:#ffffff;
  color:#991b1b;font-size:11px;font-weight:500;border:1px solid #fecaca}

.qre-fields-grid{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px 12px}
.qre-fields-grid > .qre-field:last-child:nth-child(odd){grid-column:1 / -1}
.qre-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.qre-field label{font-size:11px;font-weight:600;color:#1f4d26}
.qre-field input,.qre-field select{width:100%;height:34px;padding:0 10px;border:1px solid #d1d5db;border-radius:9px;
  font-size:12px;color:#133318;background-color:#ffffff;transition:border-color 0.16s ease, box-shadow 0.16s ease}
.qre-field input::placeholder{color:#9ca3af}
.qre-field input:focus,.qre-field select:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2.5px rgba(34,166,72,0.14)}

.qre-error{font-size:11px;font-weight:600;color:#b91c1c}
.qre-btn-primary{position:relative;overflow:hidden;height:27px;padding:0 12px;
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;border-radius:999px;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  font-size:11px;font-weight:600;white-space:nowrap;line-height:1;
  box-shadow:0 3px 8px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qre-btn-primary:hover{filter:brightness(1.05)}

.qre-table-wrap{width:100%;overflow-x:auto;background:#ffffff}
.qre-table{width:100%;border-collapse:separate;border-spacing:0;font-size:11px;background:#ffffff}
.qre-table th,.qre-table td{padding:9px 11px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:middle;line-height:1.3}
.qre-table td{background:#ffffff}
.qre-table th{background:#e6e5e0;color:#111827;font-weight:600;font-size:11px;white-space:nowrap;border-bottom:1px solid #d4d3ce}
.qre-table th:first-child,.qre-table td:first-child,.qre-table th:last-child,.qre-table td:last-child{text-align:center;white-space:nowrap}
.qre-table thead tr:first-child th:first-child{border-top-left-radius:10px}
.qre-table thead tr:first-child th:last-child{border-top-right-radius:10px}
.qre-table tbody tr{transition:background 0.15s ease}
.qre-table tbody tr:hover td{background:#fafafa}
.qre-row-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;
  border-radius:999px;background:#ffffff;color:#166534;border:1px solid #d1d5db;font-weight:700;font-size:11px}
.qre-val-cell{color:#112b14;font-weight:500;min-width:110px;word-break:break-word}

.qre-empty{text-align:center !important;color:#6b7280;padding:14px 10px !important;font-size:11px !important;background:#ffffff !important}

.qre-btn-remove{border:1px solid #fecaca;background:#ffffff;color:#b91c1c;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;white-space:nowrap;transition:background 0.15s ease}
.qre-btn-remove:hover{background:#fef2f2}

.qre-pagination{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px;padding-top:8px;border-top:1px solid #e5e7eb}
.qre-page-info{font-size:11px;color:#4b6b4f;font-weight:500}
.qre-page-controls{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.qre-page-btn{min-width:30px;height:28px;padding:0 9px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;transition:all 0.15s ease}
.qre-page-btn:hover:not(:disabled){background:#f9fafb}
.qre-page-btn:disabled{opacity:0.45;cursor:not-allowed}
.qre-page-btn.is-active{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border-color:rgba(134,239,172,0.52);color:#ffffff}

.qre-modal-backdrop{position:fixed;inset:0;z-index:200;background:rgba(15,23,42,0.35);
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}
.qre-modal-card{width:100%;max-width:640px;max-height:90vh;background:#ffffff;
  border:1px solid #e5e7eb;border-radius:18px;
  box-shadow:0 20px 48px rgba(0,0,0,0.16);display:flex;flex-direction:column;overflow:hidden}
.qre-modal-header{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  border-bottom:1px solid rgba(134,239,172,0.45);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.qre-modal-header h2{color:#ffffff;font-size:14.5px;font-weight:600}
.qre-modal-sub{font-size:11px;color:#effbe0;display:inline-block;margin-top:1px}
.qre-modal-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);
  background:rgba(255,255,255,0.2);color:#ffffff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.qre-modal-close:hover{background:rgba(255,255,255,0.34)}
.qre-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:#ffffff}
.qre-modal-footer{display:flex;justify-content:flex-end;gap:8px;padding-top:12px;margin-top:2px;border-top:1px solid #e5e7eb}
.qre-btn-cancel{height:31px;padding:0 14px;border:1px solid #d1d5db;border-radius:999px;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600}
.qre-btn-cancel:hover{background:#f9fafb}
.qre-modal-body .qre-field input:not(:focus),.qre-modal-body .qre-field select:not(:focus){background-color:#ffffff;border-color:#d1d5db}
.qre-modal-body .qre-error{margin:0}

@media (max-width:760px){
  .qre-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qre-shell,.qre-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qre-left-rail{width:100%;height:auto;padding:10px 12px 0}
  .qre-main{height:auto;padding:12px 12px}
  .qre-pill-bar{border-radius:16px}
  .qre-fields-grid{grid-template-columns:1fr}
  .qre-modal-footer{flex-direction:column-reverse}
}
`;