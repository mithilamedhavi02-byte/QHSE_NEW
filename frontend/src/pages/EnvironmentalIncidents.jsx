// File: EnvironmentalIncidents.jsx
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import EnvironmentTopHeader from '../components/EnvironmentTopHeader';

const INCIDENT_TYPES = [
  {
    id: 'fire-incident',
    title: 'Fire Incident',
    question:
      'Has there been any fire incident causing damage to property, materials, equipment or the environment during the reporting period?',
    detailFields: [
      { key: 'incidentLocation', label: 'Incident Location', placeholder: 'Enter incident location' },
      { key: 'descriptionOfIncident', label: 'Description of the Incident', placeholder: 'Enter description of the incident' },
      { key: 'correctiveActionsTaken', label: 'Corrective Actions Taken', placeholder: 'Enter corrective actions taken' },
      { key: 'preventiveMeasuresImplemented', label: 'Preventive Measures Implemented', placeholder: 'Enter preventive measures implemented' },
      {
        key: 'delayDuration',
        label: 'Total Duration of Operation Delay (Days / Hours)',
        placeholder: 'Enter total duration of operation delay (Days / Hours)'
      }
    ]
  },
  {
    id: 'chemical-spill',
    title: 'Chemical Spill or Leakage',
    question:
      'Has there been any spill or leakage of non-hazardous chemicals during the reporting period?',
    detailFields: [
      { key: 'incidentLocation', label: 'Incident Location', placeholder: 'Enter incident location' },
      { key: 'descriptionOfIncident', label: 'Description of the Incident', placeholder: 'Enter description of the incident' },
      { key: 'correctiveActionsTaken', label: 'Corrective Actions Taken', placeholder: 'Enter corrective actions taken' },
      { key: 'preventiveMeasuresImplemented', label: 'Preventive Measures Implemented', placeholder: 'Enter preventive measures implemented' },
      {
        key: 'delayDuration',
        label: 'Total Duration of Operation Delay (Days / Hours)',
        placeholder: 'Enter total duration of operation delay (Days / Hours)'
      }
    ]
  },
  {
    id: 'disturbance',
    title: 'Noise / Light / Odour / Vibration Disturbance',
    question:
      'Has there been any noise, light, odour or vibration disturbance caused by site operations that affected nearby communities, workers or the surrounding environment during the reporting period?',
    detailFields: [
      { key: 'incidentLocation', label: 'Incident Location', placeholder: 'Enter incident location' },
      { key: 'descriptionOfIncident', label: 'Description of the Incident', placeholder: 'Enter description of the incident' },
      { key: 'correctiveActionsTaken', label: 'Corrective Actions Taken', placeholder: 'Enter corrective actions taken' },
      { key: 'preventiveMeasuresImplemented', label: 'Preventive Measures Implemented', placeholder: 'Enter preventive measures implemented' },
      {
        key: 'delayDuration',
        label: 'Total Duration of Operation Delay (Days / Hours)',
        placeholder: 'Enter total duration of operation delay (Days / Hours)'
      }
    ]
  },
  {
    id: 'land-ecosystem-contamination',
    title: 'Land or Ecosystem Contamination',
    question: 'Has there been any land or ecosystem contamination during the reporting period?',
    detailFields: [
      { key: 'incidentLocation', label: 'Incident Location', placeholder: 'Enter incident location' },
      { key: 'descriptionOfIncident', label: 'Description of the Incident', placeholder: 'Enter description of the incident' },
      { key: 'correctiveActionsTaken', label: 'Corrective Actions Taken', placeholder: 'Enter corrective actions taken' },
      { key: 'preventiveMeasuresImplemented', label: 'Preventive Measures Implemented', placeholder: 'Enter preventive measures implemented' },
      {
        key: 'delayDuration',
        label: 'Total Duration of Operation Delay (Days / Hours)',
        placeholder: 'Enter total duration of operation delay (Days / Hours)'
      }
    ]
  },
  {
    id: 'extreme-weather',
    title: 'Extreme Weather or Natural Event Impact',
    question:
      'Has any extreme weather event or natural disaster, such as flooding, storms or drought, affected site operations during the reporting period?',
    detailFields: [
      { key: 'incidentLocation', label: 'Incident Location', placeholder: 'Enter incident location' },
      { key: 'descriptionOfIncident', label: 'Description of the Incident', placeholder: 'Enter description of the incident' },
      { key: 'correctiveActionsTaken', label: 'Corrective Actions Taken', placeholder: 'Enter corrective actions taken' },
      { key: 'preventiveMeasuresImplemented', label: 'Preventive Measures Implemented', placeholder: 'Enter preventive measures implemented' },
      {
        key: 'delayDuration',
        label: 'Total Duration of Operation Delay (Days / Hours)',
        placeholder: 'Enter total duration of operation delay (Days / Hours)'
      }
    ]
  },
  {
    id: 'law-violation',
    title: 'Violation of Environmental Laws or Regulations',
    question:
      'Has there been any violation or non-compliance with applicable environmental laws, regulations, permits, licence conditions or environmental requirements during the reporting period?',
    detailFields: [
      {
        key: 'descriptionOfNonCompliance',
        label: 'Description of non-compliance',
        placeholder: 'Enter description of non-compliance'
      },
      {
        key: 'regulatoryAuthorityInvolved',
        label: 'Regulatory Authority Involved',
        placeholder: 'Enter regulatory authority involved'
      },
      { key: 'correctiveActionsTaken', label: 'Corrective Actions Taken', placeholder: 'Enter corrective actions taken' },
      { key: 'preventiveMeasuresImplemented', label: 'Preventive Measures Implemented', placeholder: 'Enter preventive measures implemented' },
      {
        key: 'delayDuration',
        label: 'Total Duration of Operation Delay (Days / Hours)',
        placeholder: 'Enter total duration of operation delay (Days / Hours)'
      }
    ]
  }
];

const PAGE_SIZE_OPTIONS = [5, 10, 20, 'All'];
const MAX_REPEAT_INCIDENTS = 25;

function createEmptyDetailRow(detailFields) {
  const row = {};
  detailFields.forEach((f) => {
    row[f.key] = '';
  });
  return row;
}

function createEmptyFormStateForType(incidentType) {
  return {
    numberOfIncidents: '1',
    items: [createEmptyDetailRow(incidentType.detailFields)]
  };
}

function createEmptyIncidentFormsMap() {
  const map = {};
  INCIDENT_TYPES.forEach((item) => {
    map[item.id] = createEmptyFormStateForType(item);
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

export default function EnvironmentalIncidents() {
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const [navExpanded, setNavExpanded] = useState(false);

  const [selectedIncidentId, setSelectedIncidentId] = useState(() => {
    const wanted = new URLSearchParams(routeLocation.search).get('type');
    return INCIDENT_TYPES.some((x) => x.id === wanted) ? wanted : 'fire-incident';
  });
  const [answers, setAnswers] = useState({
    'fire-incident': 'No',
    'chemical-spill': 'No',
    'disturbance': 'No',
    'land-ecosystem-contamination': 'No',
    'extreme-weather': 'No',
    'law-violation': 'No'
  });
  const [formsByType, setFormsByType] = useState(createEmptyIncidentFormsMap);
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

  const activeIncident =
    INCIDENT_TYPES.find((t) => t.id === selectedIncidentId) || INCIDENT_TYPES[0];
  const currentAnswer = answers[activeIncident.id] || 'No';
  const currentForm = formsByType[activeIncident.id] || createEmptyFormStateForType(activeIncident);

  const parsedCount = parseInt(currentForm.numberOfIncidents, 10);
  const repeatCount =
    Number.isNaN(parsedCount) || parsedCount < 1
      ? 0
      : Math.min(parsedCount, MAX_REPEAT_INCIDENTS);

  const openFormModal = () => {
    setErrorMsg('');
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setErrorMsg('');
    setIsFormModalOpen(false);
  };

  const handleAnswerSelect = (choice) => {
    setAnswers((prev) => ({ ...prev, [activeIncident.id]: choice }));
    setIsFormModalOpen(false);
    setErrorMsg('');
  };

  const handleCountChange = (rawVal) => {
    setFormsByType((prev) => {
      const existing = prev[activeIncident.id] || createEmptyFormStateForType(activeIncident);
      const nextNum = parseInt(rawVal, 10);
      const targetLen =
        Number.isNaN(nextNum) || nextNum < 1
          ? 0
          : Math.min(nextNum, MAX_REPEAT_INCIDENTS);

      const nextItems = [...(existing.items || [])];
      while (nextItems.length < targetLen) {
        nextItems.push(createEmptyDetailRow(activeIncident.detailFields));
      }
      if (nextItems.length > targetLen) {
        nextItems.length = targetLen;
      }

      return {
        ...prev,
        [activeIncident.id]: {
          numberOfIncidents: rawVal,
          items: nextItems
        }
      };
    });

    if (errorMsg) setErrorMsg('');
  };

  const handleDetailFieldChange = (incidentIndex, fieldKey, val) => {
    setFormsByType((prev) => {
      const existing = prev[activeIncident.id] || createEmptyFormStateForType(activeIncident);
      const nextItems = [...(existing.items || [])];
      while (nextItems.length <= incidentIndex) {
        nextItems.push(createEmptyDetailRow(activeIncident.detailFields));
      }
      nextItems[incidentIndex] = {
        ...(nextItems[incidentIndex] || {}),
        [fieldKey]: val
      };

      return {
        ...prev,
        [activeIncident.id]: {
          ...existing,
          items: nextItems
        }
      };
    });

    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (currentAnswer !== 'Yes') return;

    const countVal = parseInt(currentForm.numberOfIncidents, 10);
    if (Number.isNaN(countVal) || countVal < 1) {
      setErrorMsg('Please enter a valid Number of incidents (1 or more).');
      return;
    }

    const effectiveCount = Math.min(countVal, MAX_REPEAT_INCIDENTS);
    let hasAnyValue = false;

    const incidentBlocksSummary = Array.from({ length: effectiveCount }, (_, idx) => {
      const itemRow = (currentForm.items && currentForm.items[idx]) || {};
      const parts = activeIncident.detailFields.map((field) => {
        const text = (itemRow[field.key] || '').trim();
        if (text) hasAnyValue = true;
        return `${field.label}: ${text || '—'}`;
      });
      return `[Incident #${idx + 1}] ${parts.join(' | ')}`;
    });

    if (!hasAnyValue) {
      setErrorMsg('Please fill in at least one incident detail field before submitting.');
      return;
    }

    const summaryText = `Number of incidents: ${effectiveCount} — ${incidentBlocksSummary.join(' || ')}`;

    const newRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      typeId: activeIncident.id,
      typeTitle: activeIncident.title,
      answer: currentAnswer,
      summaryText
    };

    setRecords((prev) => [newRecord, ...prev]);
    setCurrentPage(1);
    setFormsByType((prev) => ({
      ...prev,
      [activeIncident.id]: createEmptyFormStateForType(activeIncident)
    }));
    setErrorMsg('');
    setIsFormModalOpen(false);
  };

  const filteredRecords = records.filter((item) => item.typeId === activeIncident.id);

  const pagedRecords = (() => {
    if (rowsPerPage === 'All') {
      return { rows: filteredRecords, totalPages: 1, safePage: 1, startIndex: 0 };
    }
    const size = Number(rowsPerPage) || 5;
    const totalPages = Math.max(1, Math.ceil(filteredRecords.length / size));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * size;
    return {
      rows: filteredRecords.slice(startIndex, startIndex + size),
      totalPages,
      safePage,
      startIndex
    };
  })();

  const handleSelectTab = (tabId) => {
    const targetPath = NAV_ROUTES[tabId];
    if (targetPath) navigate(targetPath);
  };

  useEffect(() => {
    const wanted = new URLSearchParams(routeLocation.search).get('type');
    if (INCIDENT_TYPES.some((x) => x.id === wanted)) {
      setSelectedIncidentId(wanted);
      setCurrentPage(1);
    }
  }, [routeLocation.search]);

  return (
    <div className="qei-root">
      <style>{css}</style>

      <div className={`qei-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qei-left-rail">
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

        <main className="qei-main">
          <EnvironmentTopHeader activeKey="incidents" />

          <div className="qei-head">
            <div>
              <h1>Environmental Incidents &amp; Operational Impacts</h1>
              <p className="qei-sub">
                Fire, chemical spill, disturbance, land/ecosystem contamination, extreme weather &amp; law violations
              </p>
            </div>
          </div>

          {/* Horizontal Pill Tab Bar */}
          <nav className="qei-pill-bar" aria-label="Environmental incident types">
            {INCIDENT_TYPES.map((inc) => {
              const isSelected = inc.id === selectedIncidentId;
              return (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => {
                    setSelectedIncidentId(inc.id);
                    setIsFormModalOpen(false);
                    setErrorMsg('');
                    setCurrentPage(1);
                  }}
                  className={`qei-pill-tab ${isSelected ? 'is-active' : ''}`}
                  aria-pressed={isSelected}
                >
                  {inc.title}
                </button>
              );
            })}
          </nav>

          <section className="qei-card" aria-label={activeIncident.title}>
            <div className="qei-card-head">
              <h2>{activeIncident.title}</h2>
              <span className="qei-badge">{currentAnswer}</span>
            </div>

            <div className="qei-question-box">
              <p className="qei-question-text">{activeIncident.question}</p>

              <div className="qei-yesno-group" role="radiogroup" aria-label={activeIncident.question}>
                {['No', 'Yes'].map((choice) => {
                  const active = currentAnswer === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => handleAnswerSelect(choice)}
                      className={`qei-yesno-btn ${active ? 'is-active' : ''} ${
                        choice === 'Yes' ? 'is-yes' : 'is-no'
                      }`}
                      aria-pressed={active}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>

            {currentAnswer === 'Yes' && (
              <div className="qei-open-bar">
                <span className="qei-open-text">Fill the form using the button on the right</span>
                <button type="button" className="qei-btn-primary" onClick={openFormModal}>
                  + Add Entry
                </button>
              </div>
            )}
          </section>

          {currentAnswer === 'Yes' && isFormModalOpen && (
            <div
              className="qei-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ei-modal-title"
              onClick={closeFormModal}
            >
              <div className="qei-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qei-modal-header">
                  <div>
                    <h2 id="ei-modal-title">{activeIncident.title}</h2>
                    <span className="qei-modal-sub">
                      Enter number of incidents to repeat incident details below
                    </span>
                  </div>
                  <button
                    type="button"
                    className="qei-modal-close"
                    onClick={closeFormModal}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <form className="qei-modal-body" onSubmit={handleSubmit}>
                  <div className="qei-count-box">
                    <div className="qei-field">
                      <label htmlFor={`${activeIncident.id}-numberOfIncidents`}>
                        Number of incidents
                      </label>
                      <input
                        id={`${activeIncident.id}-numberOfIncidents`}
                        type="number"
                        min="1"
                        max={MAX_REPEAT_INCIDENTS}
                        step="1"
                        placeholder="Enter number of incidents"
                        value={currentForm.numberOfIncidents}
                        onChange={(e) => handleCountChange(e.target.value)}
                      />
                    </div>
                    <p className="qei-count-helper">
                      {repeatCount > 0
                        ? `Showing ${repeatCount} incident detail ${repeatCount === 1 ? 'set' : 'sets'} below.`
                        : 'Enter 1 or more to display incident detail fields.'}
                    </p>
                  </div>

                  {repeatCount > 0 && (
                    <div className="qei-repeat-list">
                      {Array.from({ length: repeatCount }, (_, incidentIdx) => {
                        const rowVals = (currentForm.items && currentForm.items[incidentIdx]) || {};
                        return (
                          <div key={incidentIdx} className="qei-incident-block">
                            <div className="qei-incident-block-head">
                              <span className="qei-incident-badge">Incident #{incidentIdx + 1}</span>
                              <span className="qei-incident-sub">{activeIncident.title} Details</span>
                            </div>

                            <div className="qei-fields-grid">
                              {activeIncident.detailFields.map((field) => {
                                const inputId = `${activeIncident.id}-${incidentIdx}-${field.key}`;
                                return (
                                  <div key={field.key} className="qei-field">
                                    <label htmlFor={inputId}>{field.label}</label>
                                    <input
                                      id={inputId}
                                      type="text"
                                      placeholder={`${field.placeholder} (Incident #${incidentIdx + 1})`}
                                      value={rowVals[field.key] || ''}
                                      onChange={(e) =>
                                        handleDetailFieldChange(incidentIdx, field.key, e.target.value)
                                      }
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {errorMsg && <p className="qei-error">{errorMsg}</p>}

                  <div className="qei-modal-footer">
                    <button type="button" className="qei-btn-cancel" onClick={closeFormModal}>
                      Cancel
                    </button>
                    <button type="submit" className="qei-btn-primary">
                      Save &amp; Update Table
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <section className="qei-card" aria-label="Environmental incident records table">
            <div className="qei-card-head">
              <h2>{activeIncident.title} — Records</h2>
              <div className="qei-head-right">
                <label className="qei-show-select-wrap">
                  <span>Show</span>
                  <select
                    className="qei-show-select"
                    value={rowsPerPage}
                    onChange={(e) => {
                      const v = e.target.value;
                      setRowsPerPage(v === 'All' ? 'All' : Number(v));
                      setCurrentPage(1);
                    }}
                    aria-label="Incident rows per page"
                  >
                    {PAGE_SIZE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  <span>rows</span>
                </label>
              </div>
            </div>

            <div className="qei-table-wrap">
              <table className="qei-table">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Incident Type</th>
                    <th>Response</th>
                    <th>Incident Details</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedRecords.rows.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="qei-empty">
                        No incident records added yet.
                      </td>
                    </tr>
                  ) : (
                    pagedRecords.rows.map((row, idx) => (
                      <tr key={row.id}>
                        <td><span className="qei-row-num">{pagedRecords.startIndex + idx + 1}</span></td>
                        <td>
                          <strong>{row.typeTitle}</strong>
                        </td>
                        <td>
                          <span className="qei-yes-pill">{row.answer}</span>
                        </td>
                        <td className="qei-details-cell">{row.summaryText}</td>
                        <td>
                          <button
                            type="button"
                            className="qei-btn-remove"
                            onClick={() =>
                              setRecords((prev) => prev.filter((item) => item.id !== row.id))
                            }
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

            {filteredRecords.length > 0 && (
              <div className="qei-pagination">
                <span className="qei-page-info">
                  Showing {pagedRecords.startIndex + 1}–{pagedRecords.startIndex + pagedRecords.rows.length} of {filteredRecords.length}
                </span>
                <div className="qei-page-controls">
                  <button
                    type="button"
                    className="qei-page-btn"
                    disabled={pagedRecords.safePage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </button>
                  {Array.from({ length: pagedRecords.totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`qei-page-btn ${pagedRecords.safePage === num ? 'is-active' : ''}`}
                      onClick={() => setCurrentPage(num)}
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="qei-page-btn"
                    disabled={pagedRecords.safePage === pagedRecords.totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(pagedRecords.totalPages, p + 1))}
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
.qei-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;background:#ffffff;color-scheme:light;
  font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qei-root *{box-sizing:border-box}
.qei-root h1,.qei-root h2,.qei-root p{margin:0;letter-spacing:0;font-family:inherit}
.qei-root h1,.qei-root h2{color:#112b14}
.qei-root button,.qei-root input,.qei-root select{font-family:inherit}
.qei-root button{cursor:pointer}
.qei-root button:focus-visible,.qei-root input:focus-visible,.qei-root select:focus-visible{outline:2px solid #22a648;outline-offset:2px}

.qei-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:#ffffff}
.qei-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qei-left-rail{position:relative;width:100%;height:100%;padding:14px 0 14px 12px;display:flex;align-items:stretch;min-width:0;background:#ffffff}
.qei-main{height:100%;width:100%;min-width:0;padding:14px 18px 18px;background:#ffffff;overflow-y:auto;display:flex;flex-direction:column;gap:8px}

.qei-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qei-head h1{font-size:19px;font-weight:700;line-height:1.15}
.qei-sub{font-size:11px;color:#4b6b4f;font-style:italic;margin-top:2px}

/* Horizontal Pill Tab Bar */
.qei-pill-bar{position:relative;z-index:10;display:flex;align-items:center;gap:4px;flex-wrap:wrap;width:100%;
  background:#ffffff;border:1px solid #e5e7eb;border-radius:999px;padding:4px;overflow:visible}

.qei-pill-tab{border:none;background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;
  padding:6px 11px;border-radius:999px;white-space:nowrap;line-height:1.15;
  transition:background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease}

.qei-pill-tab:hover{background:#f9fafb;color:#112b14}

.qei-pill-tab.is-active{position:relative;overflow:hidden;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  color:#ffffff;border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;
  box-shadow:0 4px 10px rgba(13,54,21,0.22), inset 0 1px 1px rgba(255,255,255,0.42)}

.qei-card{background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 14px;
  box-shadow:0 2px 8px rgba(0,0,0,0.03)}
.qei-card-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.qei-card-head h2{font-size:13.5px;font-weight:600;line-height:1.2}
.qei-head-right{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.qei-badge{background:#ffffff;color:#1f4d26;border:1px solid #e5e7eb;border-radius:999px;padding:3px 9px;font-size:10.5px;font-weight:600}
.qei-show-select-wrap{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500;color:#4b6b4f}
.qei-show-select{height:28px;padding:0 8px;border:1px solid #d1d5db;border-radius:999px;background:#ffffff;
  color:#133318;font-size:11px;font-weight:600;cursor:pointer}

.qei-question-box{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;
  background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:11px 14px}
.qei-question-text{font-size:12.5px;font-weight:500;color:#112b14;max-width:780px;line-height:1.45}
.qei-yesno-group{display:inline-flex;gap:8px}
.qei-yesno-btn{min-width:76px;height:32px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11.5px;font-weight:600;transition:all 0.16s ease}
.qei-yesno-btn:hover{background:#f9fafb}
.qei-yesno-btn.is-active.is-yes{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;color:#ffffff;
  box-shadow:0 4px 10px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qei-yesno-btn.is-active.is-no{background:#dc2626;border-color:#dc2626;color:#ffffff;
  box-shadow:0 4px 10px rgba(220,38,38,0.22)}

/* Repeating Incident Count & Blocks */
.qei-count-box{background:#f3fbf5;border:1px solid #bbf7d0;border-radius:12px;padding:11px 13px;
  display:flex;flex-direction:column;gap:6px}
.qei-count-helper{font-size:11px;font-weight:500;color:#14532d}

.qei-repeat-list{display:flex;flex-direction:column;gap:12px}
.qei-incident-block{border:1px solid #d1d5db;border-radius:12px;padding:12px 13px;background:#ffffff;
  box-shadow:0 1px 4px rgba(0,0,0,0.03);display:flex;flex-direction:column;gap:10px}
.qei-incident-block-head{display:flex;justify-content:space-between;align-items:center;gap:8px;
  padding-bottom:7px;border-bottom:1px solid #e5e7eb}
.qei-incident-badge{display:inline-flex;align-items:center;padding:2.5px 10px;border-radius:999px;
  font-size:11px;font-weight:700;color:#ffffff;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%)}
.qei-incident-sub{font-size:11px;font-weight:600;color:#4b6b4f}

.qei-fields-grid{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px 12px}
.qei-fields-grid > .qei-field:last-child:nth-child(odd){grid-column:1 / -1}
.qei-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.qei-field label{font-size:11px;font-weight:600;color:#1f4d26}
.qei-field input,.qei-field select{width:100%;height:34px;padding:0 10px;border:1px solid #d1d5db;border-radius:9px;
  font-size:12px;color:#133318;background-color:#ffffff;transition:border-color 0.16s ease, box-shadow 0.16s ease}
.qei-field input::placeholder{color:#9ca3af}
.qei-field input:focus,.qei-field select:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2.5px rgba(34,166,72,0.14)}

.qei-error{font-size:11px;font-weight:600;color:#b91c1c}
.qei-btn-primary{position:relative;overflow:hidden;height:28px;padding:0 13px;
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;border-radius:999px;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  font-size:11px;font-weight:600;white-space:nowrap;line-height:1;
  box-shadow:0 3px 8px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qei-btn-primary:hover{filter:brightness(1.05)}

/* Table with Ash Header & Row Numbers */
.qei-table-wrap{width:100%;overflow-x:auto;background:#ffffff}
.qei-table{width:100%;border-collapse:separate;border-spacing:0;font-size:11px;background:#ffffff}
.qei-table th,.qei-table td{padding:7px 9px;border-bottom:1px solid #e5e7eb;text-align:center;white-space:nowrap;line-height:1.25}
.qei-table td{background:#ffffff}
.qei-table th{background:#e6e5e0;color:#111827;font-weight:600;font-size:11px;border-bottom:1px solid #d4d3ce}
.qei-table thead tr:first-child th:first-child{border-top-left-radius:10px}
.qei-table thead tr:first-child th:last-child{border-top-right-radius:10px}
.qei-table tbody tr:hover td{background:#fafafa}
.qei-details-cell{white-space:normal !important;text-align:left !important;min-width:260px}
.qei-empty{text-align:center !important;color:#6b7280;padding:14px 10px !important;font-size:11px !important;background:#ffffff !important}

.qei-row-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;
  border-radius:999px;background:#ffffff;color:#166534;border:1px solid #d1d5db;font-weight:700;font-size:11px}

.qei-yes-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:600;
  background:#ffffff;color:#166534;border:1px solid #e5e7eb}

.qei-btn-remove{border:1px solid #fecaca;background:#ffffff;color:#b91c1c;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;white-space:nowrap;transition:background 0.15s ease}
.qei-btn-remove:hover{background:#fef2f2}

.qei-open-bar{padding:8px 11px;border-radius:10px;background:#ffffff;border:1px solid #e5e7eb;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px}
.qei-open-text{font-size:11px;font-weight:600;color:#14532d}

/* Pagination */
.qei-pagination{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px;padding-top:8px;border-top:1px solid #e5e7eb}
.qei-page-info{font-size:11px;color:#4b6b4f;font-weight:500}
.qei-page-controls{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.qei-page-btn{min-width:30px;height:28px;padding:0 9px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;transition:all 0.15s ease}
.qei-page-btn:hover:not(:disabled){background:#f9fafb}
.qei-page-btn:disabled{opacity:0.45;cursor:not-allowed}
.qei-page-btn.is-active{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border-color:rgba(134,239,172,0.52);color:#ffffff}

/* Modal */
.qei-modal-backdrop{position:fixed;inset:0;z-index:200;background:rgba(15,23,42,0.35);
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}
.qei-modal-card{width:100%;max-width:680px;max-height:90vh;background:#ffffff;
  border:1px solid #e5e7eb;border-radius:18px;
  box-shadow:0 20px 48px rgba(0,0,0,0.16);display:flex;flex-direction:column;overflow:hidden}
.qei-modal-header{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  border-bottom:1px solid rgba(134,239,172,0.45);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.qei-modal-header h2{color:#ffffff;font-size:14.5px;font-weight:600}
.qei-modal-sub{font-size:11px;color:#effbe0;display:inline-block;margin-top:1px}
.qei-modal-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);
  background:rgba(255,255,255,0.2);color:#ffffff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.qei-modal-close:hover{background:rgba(255,255,255,0.34)}
.qei-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:#ffffff}
.qei-modal-footer{display:flex;justify-content:flex-end;gap:8px;padding-top:12px;margin-top:2px;border-top:1px solid #e5e7eb}
.qei-btn-cancel{height:31px;padding:0 14px;border:1px solid #d1d5db;border-radius:999px;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600}
.qei-btn-cancel:hover{background:#f9fafb}
.qei-modal-body .qei-field input:not(:focus),.qei-modal-body .qei-field select:not(:focus){background-color:#ffffff;border-color:#d1d5db}
.qei-modal-body .qei-error{margin:0}

@media (max-width:760px){
  .qei-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qei-shell,.qei-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qei-left-rail{width:100%;height:auto;padding:10px 12px 0}
  .qei-main{height:auto;padding:12px 12px}
  .qei-pill-bar{border-radius:16px}
  .qei-fields-grid{grid-template-columns:1fr}
  .qei-modal-footer{flex-direction:column-reverse}
}
`;