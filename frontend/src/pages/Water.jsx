// File: Water.jsx
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import EnvironmentTopHeader from '../components/EnvironmentTopHeader';

const WATER_MAIN_TABS = [
  { id: 'withdrawal', label: 'Water Withdrawal (GRI 303-3)' },
  { id: 'discharge-impact', label: 'Management of Water Discharge-Related Impacts (GRI 303-2)' }
];

const WATER_SOURCE_TYPES = [
  { id: 'surface-water', label: 'Surface Water' },
  { id: 'ground-water', label: 'Ground Water' },
  { id: 'municipal-line', label: 'Municipal Line' },
  { id: 'purchased-drinking-water', label: 'Purchased Drinking Water' }
];

const MUNICIPAL_LOCATIONS = [
  'Head Office',
  'Warehouse',
  'Showroom / Experience Center',
  'Service Center'
];

const PAGE_SIZE_OPTIONS = [5, 10, 20, 'All'];

const getTodayDateStr = () => new Date().toISOString().slice(0, 10);

const getMonthKeyFromDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return '';
  return dateStr.slice(0, 7); // "YYYY-MM"
};

const formatMonthLabel = (monthKey) => {
  if (!monthKey || monthKey === 'all') return 'All Months';
  const parts = monthKey.split('-');
  if (parts.length !== 2) return monthKey;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  if (Number.isNaN(year) || monthIdx < 0 || monthIdx > 11) return monthKey;
  return new Date(year, monthIdx, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });
};

const createEmptyMunicipalForm = () => ({
  date: getTodayDateStr(),
  location: 'Head Office',
  consumed: '',
  cost: ''
});

const createEmptySourceForm = () => ({
  date: getTodayDateStr(),
  totalLiters: '',
  totalCost: ''
});

const EMPTY_INCIDENT_FORM = {
  waterSourceAffected: 'Surface Water',
  severity: 'Minor',
  description: '',
  impact: '',
  correctiveAction: '',
  preventiveMeasures: ''
};

const NAV_ROUTES = {
  dashboard: '/dashboard',
  environment: '/environment',
  hr: '/hr',
  marketing: '/marketing',
  procurement: '/procurement',
  travel: '/travel'
};

export default function Water() {
  const navigate = useNavigate();
  const location = useLocation();
  const [navExpanded, setNavExpanded] = useState(false);
  const [activeMainTab, setActiveMainTab] = useState('withdrawal');

  // Sync section whenever navigated via /environment/water?section=...
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const section = params.get('section');
    if (section === 'withdrawal' || section === 'discharge-impact') {
      setActiveMainTab(section);
    }
  }, [location.search]);

  const handleSelectMainTab = (tabId) => {
    setActiveMainTab(tabId);
    navigate(`/environment/water?section=${tabId}`, { replace: true });
  };

  // GRI 303-3: Water Withdrawal state
  const [selectedSourceType, setSelectedSourceType] = useState('municipal-line');

  // Municipal Line Modal, Table & Pagination state
  const [municipalModalOpen, setMunicipalModalOpen] = useState(false);
  const [municipalForm, setMunicipalForm] = useState(createEmptyMunicipalForm);
  const [municipalEntries, setMunicipalEntries] = useState([]);
  const [municipalError, setMunicipalError] = useState('');
  const [municipalPage, setMunicipalPage] = useState(1);
  const [municipalRowsPerPage, setMunicipalRowsPerPage] = useState(5);

  // Purchased Drinking Water / Surface Water / Ground Water form, table & pagination state
  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [sourceForm, setSourceForm] = useState(createEmptySourceForm);
  const [sourceEntries, setSourceEntries] = useState([]);
  const [sourceError, setSourceError] = useState('');
  const [sourcePage, setSourcePage] = useState(1);
  const [sourceRowsPerPage, setSourceRowsPerPage] = useState(5);

  // Monthly Water Summary state (Total Water Liters & Total Water Cost)
  const [selectedSummaryMonth, setSelectedSummaryMonth] = useState('all');

  // GRI 303-2: Management of Water Discharge-Related Impacts state
  const [hasContaminationIncident, setHasContaminationIncident] = useState('No');
  const [incidentModalOpen, setIncidentModalOpen] = useState(false);
  const [incidentForm, setIncidentForm] = useState(EMPTY_INCIDENT_FORM);
  const [incidentEntries, setIncidentEntries] = useState([]);
  const [editingIncidentId, setEditingIncidentId] = useState(null);
  const [incidentError, setIncidentError] = useState('');
  const [incidentPage, setIncidentPage] = useState(1);
  const [incidentRowsPerPage, setIncidentRowsPerPage] = useState(5);

  let user = { name: 'QHSE Admin', role: 'Admin' };
  try {
    const saved = localStorage.getItem('qhse_user') || sessionStorage.getItem('qhse_user');
    if (saved) user = JSON.parse(saved);
  } catch { /* ignore */ }

  const logout = () => {
    localStorage.removeItem('qhse_user');
    sessionStorage.removeItem('qhse_user');
    navigate('/');
  };

  // Source type selection handler
  const handleSelectSourceType = (sourceId) => {
    setSelectedSourceType(sourceId);
    setSourceError('');
    setMunicipalError('');
    setMunicipalPage(1);
    setSourcePage(1);
  };

  const handleOpenAddEntryModal = () => {
    setSourceError('');
    setMunicipalError('');
    if (selectedSourceType === 'municipal-line') {
      setMunicipalModalOpen(true);
    } else {
      setSourceModalOpen(true);
    }
  };

  // Municipal Line Modal handlers
  const openMunicipalModal = () => {
    setMunicipalError('');
    setMunicipalModalOpen(true);
  };

  const closeMunicipalModal = () => {
    setMunicipalError('');
    setMunicipalModalOpen(false);
  };

  const handleMunicipalSubmit = (e) => {
    e.preventDefault();
    const dateVal = municipalForm.date || getTodayDateStr();
    const consumedVal = parseFloat(municipalForm.consumed);
    const costVal = parseFloat(municipalForm.cost);

    if (
      !dateVal ||
      !municipalForm.location ||
      Number.isNaN(consumedVal) ||
      consumedVal <= 0 ||
      Number.isNaN(costVal) ||
      costVal < 0
    ) {
      setMunicipalError('Please select a Date and Location, and enter a valid Number of Consumed and Cost.');
      return;
    }

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: dateVal,
      monthKey: getMonthKeyFromDate(dateVal),
      location: municipalForm.location,
      consumed: consumedVal,
      cost: costVal
    };

    setMunicipalEntries((prev) => [newEntry, ...prev]);
    setMunicipalPage(1);
    setMunicipalForm((prev) => ({
      ...createEmptyMunicipalForm(),
      date: prev.date || getTodayDateStr(),
      location: prev.location
    }));
    setMunicipalError('');
    setMunicipalModalOpen(false);
  };

  const handleDeleteMunicipalEntry = (id) => {
    setMunicipalEntries((prev) => prev.filter((item) => item.id !== id));
  };

  // Purchased Drinking Water / Surface / Ground Water handlers
  const handleSourceSubmit = (e) => {
    e.preventDefault();
    const dateVal = sourceForm.date || getTodayDateStr();
    const litersVal = parseFloat(sourceForm.totalLiters);
    const costVal = parseFloat(sourceForm.totalCost);

    if (!dateVal || Number.isNaN(litersVal) || litersVal <= 0 || Number.isNaN(costVal) || costVal < 0) {
      setSourceError('Please select a Date and enter a valid Total Water (Liters) and Total Water Cost.');
      return;
    }

    const sourceObj = WATER_SOURCE_TYPES.find((s) => s.id === selectedSourceType);

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: dateVal,
      monthKey: getMonthKeyFromDate(dateVal),
      sourceId: selectedSourceType,
      sourceLabel: sourceObj ? sourceObj.label : 'Water Source',
      totalLiters: litersVal,
      totalCost: costVal
    };

    setSourceEntries((prev) => [newEntry, ...prev]);
    setSourcePage(1);
    setSourceForm((prev) => ({
      ...createEmptySourceForm(),
      date: prev.date || getTodayDateStr()
    }));
    setSourceError('');
    setSourceModalOpen(false);
  };

  const handleDeleteSourceEntry = (id) => {
    setSourceEntries((prev) => prev.filter((item) => item.id !== id));
  };

  // GRI 303-2 Yes / No & Incident Modal handlers
  const handleContaminationChoice = (option) => {
    setHasContaminationIncident(option);
    setIncidentError('');
    if (option === 'Yes') {
      setEditingIncidentId(null);
      setIncidentForm(EMPTY_INCIDENT_FORM);
      setIncidentModalOpen(true);
    } else {
      setIncidentModalOpen(false);
      setEditingIncidentId(null);
    }
  };

  const openNewIncidentModal = () => {
    setHasContaminationIncident('Yes');
    setEditingIncidentId(null);
    setIncidentForm(EMPTY_INCIDENT_FORM);
    setIncidentError('');
    setIncidentModalOpen(true);
  };

  const closeIncidentModal = () => {
    setIncidentError('');
    setIncidentModalOpen(false);
    setEditingIncidentId(null);
  };

  const handleIncidentInputChange = (field, value) => {
    setIncidentForm((prev) => ({ ...prev, [field]: value }));
    if (incidentError) setIncidentError('');
  };

  const handleIncidentSubmit = (e) => {
    e.preventDefault();
    const description = incidentForm.description.trim();
    const impact = incidentForm.impact.trim();
    const correctiveAction = incidentForm.correctiveAction.trim();
    const preventiveMeasures = incidentForm.preventiveMeasures.trim();

    if (!description || !impact || !correctiveAction || !preventiveMeasures) {
      setIncidentError('Please fill in Description, Environmental/Social Impact, Immediate Corrective Action, and Preventive Measures.');
      return;
    }

    if (editingIncidentId) {
      setIncidentEntries((prev) =>
        prev.map((item) =>
          item.id === editingIncidentId
            ? {
                ...item,
                waterSourceAffected: incidentForm.waterSourceAffected,
                severity: incidentForm.severity,
                description,
                impact,
                correctiveAction,
                preventiveMeasures
              }
            : item
        )
      );
      setEditingIncidentId(null);
    } else {
      const newIncident = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        waterSourceAffected: incidentForm.waterSourceAffected,
        severity: incidentForm.severity,
        description,
        impact,
        correctiveAction,
        preventiveMeasures
      };
      setIncidentEntries((prev) => [newIncident, ...prev]);
      setIncidentPage(1);
    }

    setIncidentForm(EMPTY_INCIDENT_FORM);
    setIncidentError('');
    setIncidentModalOpen(false);
  };

  const handleEditIncident = (row) => {
    setHasContaminationIncident('Yes');
    setEditingIncidentId(row.id);
    setIncidentForm({
      waterSourceAffected: row.waterSourceAffected,
      severity: row.severity,
      description: row.description,
      impact: row.impact,
      correctiveAction: row.correctiveAction,
      preventiveMeasures: row.preventiveMeasures
    });
    setIncidentError('');
    setIncidentModalOpen(true);
  };

  const handleDeleteIncident = (id) => {
    setIncidentEntries((prev) => prev.filter((item) => item.id !== id));
    if (editingIncidentId === id) {
      closeIncidentModal();
    }
  };

  const slicePage = (items, page, perPage) => {
    if (perPage === 'All') {
      return { rows: items, totalPages: 1, safePage: 1, startIndex: 0 };
    }
    const size = Number(perPage) || 5;
    const totalPages = Math.max(1, Math.ceil(items.length / size));
    const safePage = Math.min(page, totalPages);
    const startIndex = (safePage - 1) * size;
    return {
      rows: items.slice(startIndex, startIndex + size),
      totalPages,
      safePage,
      startIndex
    };
  };

  // Monthly calculation across water withdrawal entries
  const availableMonths = Array.from(
    new Set([
      ...municipalEntries.map((m) => m.monthKey || getMonthKeyFromDate(m.date)),
      ...sourceEntries.map((s) => s.monthKey || getMonthKeyFromDate(s.date))
    ].filter(Boolean))
  ).sort((a, b) => b.localeCompare(a));

  const monthlyMunicipal =
    selectedSummaryMonth === 'all'
      ? municipalEntries
      : municipalEntries.filter(
          (m) => (m.monthKey || getMonthKeyFromDate(m.date)) === selectedSummaryMonth
        );

  const monthlySources =
    selectedSummaryMonth === 'all'
      ? sourceEntries
      : sourceEntries.filter(
          (s) => (s.monthKey || getMonthKeyFromDate(s.date)) === selectedSummaryMonth
        );

  const municipalLiters = monthlyMunicipal.reduce(
    (sum, item) => sum + (Number(item.consumed) || 0),
    0
  );
  const municipalCost = monthlyMunicipal.reduce(
    (sum, item) => sum + (Number(item.cost) || 0),
    0
  );

  const otherSourcesLiters = monthlySources.reduce(
    (sum, item) => sum + (Number(item.totalLiters) || 0),
    0
  );
  const otherSourcesCost = monthlySources.reduce(
    (sum, item) => sum + (Number(item.totalCost) || 0),
    0
  );

  const totalMonthlyWaterLiters = municipalLiters + otherSourcesLiters;
  const totalMonthlyWaterCost = municipalCost + otherSourcesCost;

  const currentSourceObj = WATER_SOURCE_TYPES.find((s) => s.id === selectedSourceType);
  const filteredSourceEntries = sourceEntries.filter((item) => item.sourceId === selectedSourceType);

  const municipalPaged = slicePage(municipalEntries, municipalPage, municipalRowsPerPage);
  const sourcePaged = slicePage(filteredSourceEntries, sourcePage, sourceRowsPerPage);
  const incidentPaged = slicePage(incidentEntries, incidentPage, incidentRowsPerPage);

  const handleSelectTab = (tabId) => {
    const targetPath = NAV_ROUTES[tabId];
    if (targetPath) navigate(targetPath);
  };

  return (
    <div className="qw-root">
      <style>{css}</style>

      <div className={`qw-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qw-left-rail">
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

        <main className="qw-main">
          <EnvironmentTopHeader activeKey="water" />

          <div className="qw-head">
            <div>
              <h1>Water Management</h1>
              <p className="qw-sub">
                Water Withdrawal (GRI 303-3) &amp; Management of Water Discharge-Related Impacts (GRI 303-2)
              </p>
            </div>
          </div>

          {/* Main Category Pill Bar */}
          <nav className="qw-pill-bar" aria-label="Water GRI categories">
            {WATER_MAIN_TABS.map((tab) => {
              const isActive = activeMainTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectMainTab(tab.id)}
                  className={`qw-pill-tab ${isActive ? 'is-active' : ''}`}
                  aria-pressed={isActive}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* SECTION 1: WATER WITHDRAWAL (GRI 303-3) */}
          {activeMainTab === 'withdrawal' && (
            <section className="qw-panel" aria-label="Water Withdrawal GRI 303-3">
              {/* Source Type Selection Card */}
              <div className="qw-card">
                <div className="qw-source-toolbar">
                  <div className="qw-source-center">
                    {WATER_SOURCE_TYPES.map((source) => {
                      const isPicked = selectedSourceType === source.id;
                      return (
                        <button
                          key={source.id}
                          type="button"
                          onClick={() => handleSelectSourceType(source.id)}
                          className={`qw-source-btn ${isPicked ? 'is-picked' : ''}`}
                        >
                          <span className="qw-source-dot" />
                          <span>{source.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="qw-btn-primary qw-source-add-btn"
                    onClick={handleOpenAddEntryModal}
                  >
                    + Add Entry
                  </button>
                </div>
              </div>

              {/* Municipal Line Records */}
              {selectedSourceType === 'municipal-line' && (
                <div className="qw-card">
                  <div className="qw-card-head">
                    <h2>Municipal Line — Consumption Records</h2>
                    <div className="qw-head-right">
                      <label className="qw-show-select-wrap">
                        <span>Show</span>
                        <select
                          className="qw-show-select"
                          value={municipalRowsPerPage}
                          onChange={(e) => {
                            const v = e.target.value;
                            setMunicipalRowsPerPage(v === 'All' ? 'All' : Number(v));
                            setMunicipalPage(1);
                          }}
                          aria-label="Municipal rows per page"
                        >
                          {PAGE_SIZE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                        <span>rows</span>
                      </label>
                    </div>
                  </div>

                  <div className="qw-table-wrap">
                    <table className="qw-table">
                      <thead>
                        <tr>
                          <th>No.</th>
                          <th>Date</th>
                          <th>Location</th>
                          <th>Number of Consumed</th>
                          <th>Cost (LKR)</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {municipalPaged.rows.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="qw-empty">
                              No Municipal Line records added yet. Click &ldquo;+ Add Entry&rdquo; to fill out the form.
                            </td>
                          </tr>
                        ) : (
                          municipalPaged.rows.map((row, index) => (
                            <tr key={row.id}>
                              <td>
                                <span className="qw-row-num">{municipalPaged.startIndex + index + 1}</span>
                              </td>
                              <td>{row.date}</td>
                              <td><strong>{row.location}</strong></td>
                              <td>{row.consumed.toFixed(2)}</td>
                              <td>{row.cost.toFixed(2)}</td>
                              <td>
                                <button
                                  type="button"
                                  className="qw-btn-remove"
                                  onClick={() => handleDeleteMunicipalEntry(row.id)}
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

                  {municipalEntries.length > 0 && (
                    <div className="qw-pagination">
                      <span className="qw-page-info">
                        Showing {municipalPaged.startIndex + 1}–{municipalPaged.startIndex + municipalPaged.rows.length} of {municipalEntries.length}
                      </span>
                      <div className="qw-page-controls">
                        <button
                          type="button"
                          className="qw-page-btn"
                          disabled={municipalPaged.safePage === 1}
                          onClick={() => setMunicipalPage((p) => Math.max(1, p - 1))}
                        >
                          Prev
                        </button>
                        {Array.from({ length: municipalPaged.totalPages }, (_, i) => i + 1).map((num) => (
                          <button
                            key={num}
                            type="button"
                            className={`qw-page-btn ${municipalPaged.safePage === num ? 'is-active' : ''}`}
                            onClick={() => setMunicipalPage(num)}
                          >
                            {num}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="qw-page-btn"
                          disabled={municipalPaged.safePage === municipalPaged.totalPages}
                          onClick={() => setMunicipalPage((p) => Math.min(municipalPaged.totalPages, p + 1))}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Purchased Drinking Water / Surface Water / Ground Water Modal & Table */}
              {selectedSourceType !== 'municipal-line' && (
                <>
                  {sourceModalOpen && (
                    <div className="qw-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSourceModalOpen(false)}>
                      <div className="qw-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="qw-modal-header">
                          <div>
                            <h2>Add {currentSourceObj?.label} Entry</h2>
                            <span className="qw-modal-sub">Select date and enter total water and cost details</span>
                          </div>
                          <button type="button" className="qw-modal-close" onClick={() => setSourceModalOpen(false)} aria-label="Close modal">
                            ✕
                          </button>
                        </div>

                        <form className="qw-modal-body" onSubmit={handleSourceSubmit}>
                          <div className="qw-field">
                            <label htmlFor="source-date">Date</label>
                            <input
                              id="source-date"
                              type="date"
                              value={sourceForm.date}
                              onChange={(e) => {
                                setSourceForm((prev) => ({ ...prev, date: e.target.value }));
                                if (sourceError) setSourceError('');
                              }}
                            />
                          </div>

                          <div className="qw-two-col">
                            <div className="qw-field">
                              <label htmlFor="source-total-liters">Total Water (Liters)</label>
                              <input
                                id="source-total-liters"
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="e.g. 500.00"
                                value={sourceForm.totalLiters}
                                onChange={(e) => {
                                  setSourceForm((prev) => ({ ...prev, totalLiters: e.target.value }));
                                  if (sourceError) setSourceError('');
                                }}
                              />
                            </div>

                            <div className="qw-field">
                              <label htmlFor="source-total-cost">Total Water Cost (LKR)</label>
                              <input
                                id="source-total-cost"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="e.g. 12500.00"
                                value={sourceForm.totalCost}
                                onChange={(e) => {
                                  setSourceForm((prev) => ({ ...prev, totalCost: e.target.value }));
                                  if (sourceError) setSourceError('');
                                }}
                              />
                            </div>
                          </div>

                          {sourceError && <p className="qw-error">{sourceError}</p>}

                          <div className="qw-modal-footer">
                            <button type="button" className="qw-btn-cancel" onClick={() => setSourceModalOpen(false)}>
                              Cancel
                            </button>
                            <button type="submit" className="qw-btn-primary">
                              Save &amp; Update Table
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}

                  <div className="qw-card">
                    <div className="qw-card-head">
                      <h2>{currentSourceObj?.label} — Records</h2>
                      <div className="qw-head-right">
                        <label className="qw-show-select-wrap">
                          <span>Show</span>
                          <select
                            className="qw-show-select"
                            value={sourceRowsPerPage}
                            onChange={(e) => {
                              const v = e.target.value;
                              setSourceRowsPerPage(v === 'All' ? 'All' : Number(v));
                              setSourcePage(1);
                            }}
                            aria-label="Source rows per page"
                          >
                            {PAGE_SIZE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                          <span>rows</span>
                        </label>
                      </div>
                    </div>

                    <div className="qw-table-wrap">
                      <table className="qw-table">
                        <thead>
                          <tr>
                            <th>No.</th>
                            <th>Date</th>
                            <th>Source Type</th>
                            <th>Total Water (Liters)</th>
                            <th>Total Water Cost (LKR)</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sourcePaged.rows.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="qw-empty">
                                No {currentSourceObj?.label} records added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                              </td>
                            </tr>
                          ) : (
                            sourcePaged.rows.map((row, index) => (
                              <tr key={row.id}>
                                <td>
                                  <span className="qw-row-num">{sourcePaged.startIndex + index + 1}</span>
                                </td>
                                <td>{row.date}</td>
                                <td><strong>{row.sourceLabel}</strong></td>
                                <td>{row.totalLiters.toFixed(2)} L</td>
                                <td>{row.totalCost.toFixed(2)}</td>
                                <td>
                                  <button
                                    type="button"
                                    className="qw-btn-remove"
                                    onClick={() => handleDeleteSourceEntry(row.id)}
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

                    {filteredSourceEntries.length > 0 && (
                      <div className="qw-pagination">
                        <span className="qw-page-info">
                          Showing {sourcePaged.startIndex + 1}–{sourcePaged.startIndex + sourcePaged.rows.length} of {filteredSourceEntries.length}
                        </span>
                        <div className="qw-page-controls">
                          <button
                            type="button"
                            className="qw-page-btn"
                            disabled={sourcePaged.safePage === 1}
                            onClick={() => setSourcePage((p) => Math.max(1, p - 1))}
                          >
                            Prev
                          </button>
                          {Array.from({ length: sourcePaged.totalPages }, (_, i) => i + 1).map((num) => (
                            <button
                              key={num}
                              type="button"
                              className={`qw-page-btn ${sourcePaged.safePage === num ? 'is-active' : ''}`}
                              onClick={() => setSourcePage(num)}
                            >
                              {num}
                            </button>
                          ))}
                          <button
                            type="button"
                            className="qw-page-btn"
                            disabled={sourcePaged.safePage === sourcePaged.totalPages}
                            onClick={() => setSourcePage((p) => Math.min(sourcePaged.totalPages, p + 1))}
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Monthly Total Water Liters & Total Water Cost Summary Card */}
              <div className="qw-card qw-monthly-summary-card" aria-label="Monthly water liters and cost summary">
                <div className="qw-card-head">
                  <div>
                    <h2>Monthly Water Summary</h2>
                    <p className="qw-summary-sub">
                      {selectedSummaryMonth === 'all'
                        ? 'Total water liters & cost across all recorded months'
                        : `Monthly totals for ${formatMonthLabel(selectedSummaryMonth)}`}
                    </p>
                  </div>

                  <div className="qw-head-right">
                    <label className="qw-show-select-wrap">
                      <span>Month</span>
                      <select
                        className="qw-show-select"
                        value={selectedSummaryMonth}
                        onChange={(e) => setSelectedSummaryMonth(e.target.value)}
                        aria-label="Select month for water summary"
                      >
                        <option value="all">All Months</option>
                        {availableMonths.map((mKey) => (
                          <option key={mKey} value={mKey}>
                            {formatMonthLabel(mKey)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                <div className="qw-summary-grid">
                  <div className="qw-summary-metric">
                    <span className="qw-summary-metric-label">Total Water Liters</span>
                    <strong className="qw-summary-metric-value">
                      {totalMonthlyWaterLiters.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}{' '}
                      L
                    </strong>
                  </div>

                  <div className="qw-summary-metric">
                    <span className="qw-summary-metric-label">Total Water Cost (LKR)</span>
                    <strong className="qw-summary-metric-value">
                      LKR{' '}
                      {totalMonthlyWaterCost.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </strong>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Municipal Line Modal Form */}
          {municipalModalOpen && (
            <div
              className="qw-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="municipal-modal-title"
              onClick={closeMunicipalModal}
            >
              <div className="qw-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qw-modal-header">
                  <div>
                    <h2 id="municipal-modal-title">Municipal Line Water Consumption</h2>
                    <span className="qw-modal-sub">Select date and location, and enter consumption details</span>
                  </div>
                  <button
                    type="button"
                    className="qw-modal-close"
                    onClick={closeMunicipalModal}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <form className="qw-modal-body" onSubmit={handleMunicipalSubmit}>
                  <div className="qw-two-col">
                    <div className="qw-field">
                      <label htmlFor="municipal-date">Date</label>
                      <input
                        id="municipal-date"
                        type="date"
                        value={municipalForm.date}
                        onChange={(e) => {
                          setMunicipalForm((prev) => ({ ...prev, date: e.target.value }));
                          if (municipalError) setMunicipalError('');
                        }}
                      />
                    </div>

                    <div className="qw-field">
                      <label htmlFor="municipal-location">Location</label>
                      <select
                        id="municipal-location"
                        value={municipalForm.location}
                        onChange={(e) => {
                          setMunicipalForm((prev) => ({ ...prev, location: e.target.value }));
                          if (municipalError) setMunicipalError('');
                        }}
                      >
                        {MUNICIPAL_LOCATIONS.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="qw-two-col">
                    <div className="qw-field">
                      <label htmlFor="municipal-consumed">Number of Consumed</label>
                      <input
                        id="municipal-consumed"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="e.g. 145.50"
                        value={municipalForm.consumed}
                        onChange={(e) => {
                          setMunicipalForm((prev) => ({ ...prev, consumed: e.target.value }));
                          if (municipalError) setMunicipalError('');
                        }}
                      />
                    </div>

                    <div className="qw-field">
                      <label htmlFor="municipal-cost">Cost (LKR)</label>
                      <input
                        id="municipal-cost"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g. 18500.00"
                        value={municipalForm.cost}
                        onChange={(e) => {
                          setMunicipalForm((prev) => ({ ...prev, cost: e.target.value }));
                          if (municipalError) setMunicipalError('');
                        }}
                      />
                    </div>
                  </div>

                  {municipalError && <p className="qw-error">{municipalError}</p>}

                  <div className="qw-modal-footer">
                    <button
                      type="button"
                      className="qw-btn-cancel"
                      onClick={closeMunicipalModal}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="qw-btn-primary">
                      Save &amp; Update Table
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* SECTION 2: MANAGEMENT OF WATER DISCHARGE-RELATED IMPACTS (GRI 303-2) */}
          {activeMainTab === 'discharge-impact' && (
            <section className="qw-panel" aria-label="Management of Water Discharge-Related Impacts GRI 303-2">
              {/* Yes / No Question Card */}
              <div className="qw-card">
                <div className="qw-card-head">
                  <h2>Water Contamination Incident Declaration</h2>
                  <span className="qw-badge">GRI 303-2</span>
                </div>

                <div className="qw-question-box">
                  <p className="qw-question-text">
                    Has there been any incident involving the contamination of surface water or groundwater due to company operations during the reporting period?
                  </p>

                  <div className="qw-yesno-group" role="radiogroup" aria-label="Contamination incident occurrence">
                    {['No', 'Yes'].map((option) => {
                      const active = hasContaminationIncident === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => handleContaminationChoice(option)}
                          className={`qw-yesno-btn ${active ? 'is-active' : ''} ${option === 'Yes' ? 'is-yes' : 'is-no'}`}
                          aria-pressed={active}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {hasContaminationIncident === 'No' && (
                  <div className="qw-no-incident-banner">
                    No surface water or groundwater contamination incidents reported during this period.
                  </div>
                )}
              </div>

              {/* Editable Incident Records Table */}
              {(hasContaminationIncident === 'Yes' || incidentEntries.length > 0) && (
                <div className="qw-card">
                  <div className="qw-card-head">
                    <h2>Water Contamination Incident Records</h2>
                    <div className="qw-head-right">
                      <label className="qw-show-select-wrap">
                        <span>Show</span>
                        <select
                          className="qw-show-select"
                          value={incidentRowsPerPage}
                          onChange={(e) => {
                            const v = e.target.value;
                            setIncidentRowsPerPage(v === 'All' ? 'All' : Number(v));
                            setIncidentPage(1);
                          }}
                          aria-label="Incident rows per page"
                        >
                          {PAGE_SIZE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                        <span>rows</span>
                      </label>
                      {hasContaminationIncident === 'Yes' && (
                        <button
                          type="button"
                          className="qw-btn-primary"
                          onClick={openNewIncidentModal}
                        >
                          + Add Incident
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="qw-table-wrap">
                    <table className="qw-table">
                      <thead>
                        <tr>
                          <th>No.</th>
                          <th>Water &amp; Source Affected</th>
                          <th>Severity</th>
                          <th>Description of Incident</th>
                          <th>Environmental / Social Impact</th>
                          <th>Immediate Corrective Action</th>
                          <th>Preventive Measures</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {incidentPaged.rows.length === 0 ? (
                          <tr>
                            <td colSpan="8" className="qw-empty">
                              No contamination incidents added yet. Fill out the modal form to add a record.
                            </td>
                          </tr>
                        ) : (
                          incidentPaged.rows.map((row, index) => (
                            <tr
                              key={row.id}
                              className={editingIncidentId === row.id ? 'qw-row-editing' : ''}
                            >
                              <td>
                                <span className="qw-row-num">{incidentPaged.startIndex + index + 1}</span>
                              </td>
                              <td><strong>{row.waterSourceAffected}</strong></td>
                              <td>
                                <span className={`qw-severity-pill is-${row.severity.toLowerCase()}`}>
                                  {row.severity}
                                </span>
                              </td>
                              <td className="qw-wrap-cell">{row.description}</td>
                              <td className="qw-wrap-cell">{row.impact}</td>
                              <td className="qw-wrap-cell">{row.correctiveAction}</td>
                              <td className="qw-wrap-cell">{row.preventiveMeasures}</td>
                              <td>
                                <div className="qw-action-btns">
                                  <button
                                    type="button"
                                    className="qw-btn-edit"
                                    onClick={() => handleEditIncident(row)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="qw-btn-remove"
                                    onClick={() => handleDeleteIncident(row.id)}
                                  >
                                    Remove
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {incidentEntries.length > 0 && (
                    <div className="qw-pagination">
                      <span className="qw-page-info">
                        Showing {incidentPaged.startIndex + 1}–{incidentPaged.startIndex + incidentPaged.rows.length} of {incidentEntries.length}
                      </span>
                      <div className="qw-page-controls">
                        <button
                          type="button"
                          className="qw-page-btn"
                          disabled={incidentPaged.safePage === 1}
                          onClick={() => setIncidentPage((p) => Math.max(1, p - 1))}
                        >
                          Prev
                        </button>
                        {Array.from({ length: incidentPaged.totalPages }, (_, i) => i + 1).map((num) => (
                          <button
                            key={num}
                            type="button"
                            className={`qw-page-btn ${incidentPaged.safePage === num ? 'is-active' : ''}`}
                            onClick={() => setIncidentPage(num)}
                          >
                            {num}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="qw-page-btn"
                          disabled={incidentPaged.safePage === incidentPaged.totalPages}
                          onClick={() => setIncidentPage((p) => Math.min(incidentPaged.totalPages, p + 1))}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Water Contamination Incident Details Modal Form */}
          {incidentModalOpen && (
            <div
              className="qw-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="incident-modal-title"
              onClick={closeIncidentModal}
            >
              <div className="qw-modal-card qw-modal-card-lg" onClick={(e) => e.stopPropagation()}>
                <div className="qw-modal-header">
                  <div>
                    <h2 id="incident-modal-title">
                      {editingIncidentId
                        ? 'Edit Water Contamination Incident Details'
                        : 'Water Contamination Incident Details'}
                    </h2>
                    <span className="qw-modal-sub">GRI 303-2 • Surface Water &amp; Groundwater Contamination</span>
                  </div>
                  <button
                    type="button"
                    className="qw-modal-close"
                    onClick={closeIncidentModal}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <form className="qw-incident-form qw-modal-body" onSubmit={handleIncidentSubmit}>
                  <div className="qw-two-col">
                    <div className="qw-field">
                      <label htmlFor="incident-water-source">Type of Water &amp; Source Affected</label>
                      <select
                        id="incident-water-source"
                        value={incidentForm.waterSourceAffected}
                        onChange={(e) => handleIncidentInputChange('waterSourceAffected', e.target.value)}
                      >
                        <option value="Surface Water">Surface Water</option>
                        <option value="Ground Water">Ground Water</option>
                      </select>
                    </div>

                    <div className="qw-field">
                      <label htmlFor="incident-severity">Severity of Incident</label>
                      <select
                        id="incident-severity"
                        value={incidentForm.severity}
                        onChange={(e) => handleIncidentInputChange('severity', e.target.value)}
                      >
                        <option value="Minor">Minor</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Major">Major</option>
                      </select>
                    </div>
                  </div>

                  <div className="qw-two-col">
                    <div className="qw-field">
                      <label htmlFor="incident-description">Description of Incident</label>
                      <input
                        id="incident-description"
                        type="text"
                        placeholder="Enter incident description"
                        value={incidentForm.description}
                        onChange={(e) => handleIncidentInputChange('description', e.target.value)}
                      />
                    </div>

                    <div className="qw-field">
                      <label htmlFor="incident-impact">Environmental / Social Impact</label>
                      <input
                        id="incident-impact"
                        type="text"
                        placeholder="Enter environmental or social impact"
                        value={incidentForm.impact}
                        onChange={(e) => handleIncidentInputChange('impact', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="qw-two-col">
                    <div className="qw-field">
                      <label htmlFor="incident-corrective">Immediate Corrective Action Taken</label>
                      <input
                        id="incident-corrective"
                        type="text"
                        placeholder="Enter immediate corrective action taken"
                        value={incidentForm.correctiveAction}
                        onChange={(e) => handleIncidentInputChange('correctiveAction', e.target.value)}
                      />
                    </div>

                    <div className="qw-field">
                      <label htmlFor="incident-preventive">Preventive Measures Implemented</label>
                      <input
                        id="incident-preventive"
                        type="text"
                        placeholder="Enter preventive measures implemented"
                        value={incidentForm.preventiveMeasures}
                        onChange={(e) => handleIncidentInputChange('preventiveMeasures', e.target.value)}
                      />
                    </div>
                  </div>

                  {incidentError && <p className="qw-error">{incidentError}</p>}

                  <div className="qw-modal-footer">
                    <button
                      type="button"
                      className="qw-btn-cancel"
                      onClick={closeIncidentModal}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="qw-btn-primary">
                      {editingIncidentId ? 'Update Record' : 'Save & Update Table'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

const css = `
.qw-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;background:#ffffff;color-scheme:light;
  font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qw-root *{box-sizing:border-box}
.qw-root h1,.qw-root h2,.qw-root p{margin:0;letter-spacing:0;font-family:inherit}
.qw-root h1,.qw-root h2{color:#112b14}
.qw-root button,.qw-root input,.qw-root select{font-family:inherit}
.qw-root button{cursor:pointer}
.qw-root button:focus-visible,.qw-root input:focus-visible,.qw-root select:focus-visible{outline:2px solid #22a648;outline-offset:2px}

.qw-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:#ffffff}
.qw-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qw-left-rail{position:relative;width:100%;height:100%;padding:14px 0 14px 12px;display:flex;align-items:stretch;min-width:0;background:#ffffff}
.qw-main{height:100%;width:100%;min-width:0;padding:14px 18px 18px;background:#ffffff;overflow-y:auto;display:flex;flex-direction:column;gap:8px}

.qw-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qw-head h1{font-size:19px;font-weight:700;line-height:1.15}
.qw-sub{font-size:11px;color:#4b6b4f;font-style:italic;margin-top:2px}

/* Main Pill Bar */
.qw-pill-bar{position:relative;z-index:10;display:flex;align-items:center;gap:4px;flex-wrap:wrap;width:100%;
  background:#ffffff;border:1px solid #e5e7eb;border-radius:999px;padding:4px;overflow:visible}
.qw-pill-tab{border:none;background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;
  padding:6px 11px;border-radius:999px;white-space:nowrap;line-height:1.15;
  transition:background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease}
.qw-pill-tab:hover{background:#f9fafb;color:#112b14}
.qw-pill-tab.is-active{position:relative;overflow:hidden;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  color:#ffffff;border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;
  box-shadow:0 4px 10px rgba(13,54,21,0.22), inset 0 1px 1px rgba(255,255,255,0.42)}

/* Panels & Cards */
.qw-panel{display:flex;flex-direction:column;gap:10px}
.qw-card{background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 14px;
  box-shadow:0 2px 8px rgba(0,0,0,0.03)}
.qw-card-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.qw-card-head h2{font-size:13.5px;font-weight:600;line-height:1.2}
.qw-head-right{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.qw-badge{background:#ffffff;color:#1f4d26;border:1px solid #e5e7eb;border-radius:999px;padding:3px 9px;font-size:10.5px;font-weight:600}
.qw-show-select-wrap{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500;color:#4b6b4f}
.qw-show-select{height:28px;padding:0 10px;border:1px solid #d1d5db;border-radius:999px;background:#ffffff;
  color:#133318;font-size:11px;font-weight:600;cursor:pointer}

/* Monthly Summary Card */
.qw-monthly-summary-card{border-color:#bbf7d0;background:#fcfffd}
.qw-summary-sub{font-size:11px;color:#4b6b4f;margin-top:2px}
.qw-summary-grid{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px;margin-top:4px}
.qw-summary-metric{background:#f3fbf5;border:1px solid #bbf7d0;border-radius:12px;padding:11px 14px;
  display:flex;justify-content:space-between;align-items:center;gap:10px}
.qw-summary-metric-label{font-size:12px;font-weight:600;color:#14532d}
.qw-summary-metric-value{font-size:15px;font-weight:700;color:#112b14}

/* Compact Centered Source Toolbar + Right Add Button */
.qw-source-toolbar{display:grid;grid-template-columns:1fr auto;align-items:center;gap:12px}
.qw-source-center{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:7px}
.qw-source-btn{border:1px solid #e5e7eb;background:#ffffff;color:#133318;border-radius:999px;
  padding:6px 11px;height:30px;display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;
  white-space:nowrap;transition:all 0.16s ease}
.qw-source-btn:hover{background:#f9fafb;border-color:#d1d5db;transform:translateY(-1px)}
.qw-source-btn.is-picked{position:relative;overflow:hidden;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  color:#ffffff;border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;
  box-shadow:0 3px 8px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qw-source-dot{width:7px;height:7px;border-radius:50%;background:#22a648;flex-shrink:0}
.qw-source-btn.is-picked .qw-source-dot{background:#bef264}
.qw-source-add-btn{justify-self:end}

/* Forms */
.qw-incident-form{display:flex;flex-direction:column;gap:12px}
.qw-two-col{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px 12px}
.qw-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.qw-field label{font-size:11px;font-weight:600;color:#1f4d26}
.qw-field input,.qw-field select{width:100%;height:34px;padding:0 10px;border:1px solid #d1d5db;border-radius:9px;
  font-size:12px;color:#133318;background-color:#ffffff;transition:border-color 0.16s ease, box-shadow 0.16s ease}
.qw-field select{appearance:none;-webkit-appearance:none;padding-right:28px;cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%231f4d26' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");background-repeat:no-repeat;background-position:right 10px center;background-size:10px 7px}
.qw-field input::placeholder{color:#9ca3af}
.qw-field input:focus,.qw-field select:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2.5px rgba(34,166,72,0.14)}

.qw-btn-primary{position:relative;overflow:hidden;height:28px;padding:0 13px;
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;border-radius:999px;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  font-size:11px;font-weight:600;white-space:nowrap;line-height:1;
  box-shadow:0 3px 8px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qw-btn-primary:hover{filter:brightness(1.05)}

.qw-error{margin-top:4px;font-size:11px;font-weight:600;color:#b91c1c}

/* Yes / No Declaration Box (No = Red, Yes = Glossy Green) */
.qw-question-box{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;
  background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:11px 14px}
.qw-question-text{font-size:12.5px;font-weight:500;color:#112b14;max-width:780px;line-height:1.45}
.qw-yesno-group{display:inline-flex;gap:8px}
.qw-yesno-btn{min-width:76px;height:32px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11.5px;font-weight:600;transition:all 0.16s ease}
.qw-yesno-btn:hover{background:#f9fafb}
.qw-yesno-btn.is-active.is-no{background:#dc2626;border-color:#dc2626;color:#ffffff;
  box-shadow:0 4px 10px rgba(220,38,38,0.22)}
.qw-yesno-btn.is-active.is-yes{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;color:#ffffff;
  box-shadow:0 4px 10px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}

.qw-no-incident-banner{margin-top:10px;padding:9px 12px;border-radius:10px;background:#fef2f2;
  color:#991b1b;font-size:11.5px;font-weight:500;border:1px solid #fecaca}

/* Table with Ash Header & Row Numbers */
.qw-table-wrap{width:100%;overflow-x:auto;background:#ffffff}
.qw-table{width:100%;border-collapse:separate;border-spacing:0;font-size:11px;background:#ffffff}
.qw-table th,.qw-table td{padding:9px 11px;border-bottom:1px solid #e5e7eb;text-align:center;vertical-align:middle;white-space:nowrap;line-height:1.3}
.qw-table td{background:#ffffff}
.qw-table th{background:#e6e5e0;color:#111827;font-weight:600;font-size:11px;border-bottom:1px solid #d4d3ce}
.qw-table thead tr:first-child th:first-child{border-top-left-radius:10px}
.qw-table thead tr:first-child th:last-child{border-top-right-radius:10px}
.qw-table tbody tr{transition:background 0.15s ease}
.qw-table tbody tr:hover td{background:#fafafa}
.qw-table tbody tr.qw-row-editing td{background:#fffdf7}
.qw-row-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;
  border-radius:999px;background:#ffffff;color:#166534;border:1px solid #d1d5db;font-weight:700;font-size:11px}
.qw-wrap-cell{white-space:normal !important;min-width:160px;max-width:240px;text-align:left !important}
.qw-empty{text-align:center !important;color:#6b7280;padding:14px 10px !important;font-size:11px !important;background:#ffffff !important}

.qw-severity-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:600;background:#ffffff;border:1px solid #e5e7eb}
.qw-severity-pill.is-minor{color:#166534}
.qw-severity-pill.is-moderate{color:#92400e}
.qw-severity-pill.is-major{color:#b91c1c}

.qw-action-btns{display:inline-flex;align-items:center;gap:6px}
.qw-btn-edit{border:1px solid #bae6fd;background:#ffffff;color:#0369a1;border-radius:999px;
  padding:4px 10px;font-size:10.5px;font-weight:600;transition:background 0.15s ease}
.qw-btn-edit:hover{background:#f0f9ff}
.qw-btn-remove{border:1px solid #fecaca;background:#ffffff;color:#b91c1c;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;transition:background 0.15s ease}
.qw-btn-remove:hover{background:#fef2f2}

/* Pagination */
.qw-pagination{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px;padding-top:8px;border-top:1px solid #e5e7eb}
.qw-page-info{font-size:11px;color:#4b6b4f;font-weight:500}
.qw-page-controls{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.qw-page-btn{min-width:30px;height:28px;padding:0 9px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;transition:all 0.15s ease}
.qw-page-btn:hover:not(:disabled){background:#f9fafb}
.qw-page-btn:disabled{opacity:0.45;cursor:not-allowed}
.qw-page-btn.is-active{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border-color:rgba(134,239,172,0.52);color:#ffffff}

/* Modal */
.qw-modal-backdrop{position:fixed;inset:0;z-index:200;background:rgba(15,23,42,0.35);
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}
.qw-modal-card{width:100%;max-width:640px;max-height:90vh;background:#ffffff;
  border:1px solid #e5e7eb;border-radius:18px;
  box-shadow:0 20px 48px rgba(0,0,0,0.16);display:flex;flex-direction:column;overflow:hidden}
.qw-modal-header{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  border-bottom:1px solid rgba(134,239,172,0.45);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.qw-modal-header h2{color:#ffffff;font-size:14.5px;font-weight:600}
.qw-modal-sub{font-size:11px;color:#effbe0;display:inline-block;margin-top:1px}
.qw-modal-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);
  background:rgba(255,255,255,0.2);color:#ffffff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.qw-modal-close:hover{background:rgba(255,255,255,0.34)}
.qw-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:#ffffff}
.qw-modal-footer{display:flex;justify-content:flex-end;gap:8px;padding-top:12px;margin-top:2px;border-top:1px solid #e5e7eb}
.qw-btn-cancel{height:31px;padding:0 14px;border:1px solid #d1d5db;border-radius:999px;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600}
.qw-btn-cancel:hover{background:#f9fafb}
.qw-modal-body .qw-field input:not(:focus),.qw-modal-body .qw-field select:not(:focus){background-color:#ffffff;border-color:#d1d5db}
.qw-modal-body .qw-error{margin:0}
.qw-modal-card-lg{max-width:640px}

@media (max-width:960px){
  .qw-source-toolbar{grid-template-columns:1fr}
  .qw-source-add-btn{justify-self:flex-end}
}

@media (max-width:760px){
  .qw-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qw-shell,.qw-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qw-left-rail{width:100%;height:auto;padding:10px 12px 0}
  .qw-main{height:auto;padding:12px 12px}
  .qw-pill-bar{border-radius:16px}
  .qw-two-col,.qw-summary-grid{grid-template-columns:1fr}
  .qw-modal-footer{flex-direction:column-reverse}
}
`;