// File: Waste.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import EnvironmentTopHeader from '../components/EnvironmentTopHeader';

const WASTE_LOCATIONS = [
  'Head Office',
  'Warehouse',
  'Showroom / Experience Center',
  'Service Center'
];

const NON_HAZARDOUS_WASTE_TYPES = [
  'Food',
  'Cardboard',
  'Polythene',
  'Plastic',
  'PET Bottles',
  'Glass',
  'Sanitary Waste',
  'Stationery Paper Waste',
  'Metal',
  'Cotton Waste'
];

const HAZARDOUS_WASTE_TYPES = [
  'E-Waste'
];

const WASTE_DISPOSAL_TYPES = [
  'Reuse',
  'Recycling',
  'Composting',
  'Energy Recovery',
  'Incineration',
  'Landfill',
  'Handover to Piggery Farm',
  'Handover to Municipal Council'
];

const DIRECTED_TO_DISPOSAL_TYPES = new Set([
  'Incineration',
  'Landfill',
  'Handover to Municipal Council'
]);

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
    month: 'short',
    year: 'numeric'
  });
};

const createInitialForm = () => ({
  date: getTodayDateStr(),
  location: 'Head Office',
  category: 'Non-Hazardous',
  wasteType: 'Food',
  disposalType: 'Recycling',
  quantityKg: '',
  cost: '',
  income: ''
});

const NAV_ROUTES = {
  dashboard: '/dashboard',
  environment: '/environment',
  hr: '/hr',
  marketing: '/marketing',
  procurement: '/procurement',
  travel: '/travel'
};

export default function Waste() {
  const navigate = useNavigate();
  const [navExpanded, setNavExpanded] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(createInitialForm);
  const [entries, setEntries] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Compact summary dropdowns & kg boxes
  const [summaryDisposalType, setSummaryDisposalType] = useState('Recycling');
  const [summaryMonth, setSummaryMonth] = useState('all');
  const [wasteDirectedToDisposalKg, setWasteDirectedToDisposalKg] = useState('0.00');
  const [wasteDivertedFromDisposalKg, setWasteDivertedFromDisposalKg] = useState('0.00');
  const [manualDirectedOverride, setManualDirectedOverride] = useState(false);
  const [manualDivertedOverride, setManualDivertedOverride] = useState(false);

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

  const openModal = () => {
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setErrorMsg('');
    setIsModalOpen(false);
  };

  const handleCategoryChange = (category) => {
    setForm((prev) => ({
      ...prev,
      category,
      wasteType: category === 'Hazardous' ? 'E-Waste' : 'Food'
    }));
    if (errorMsg) setErrorMsg('');
  };

  const handleAddEntry = (e) => {
    e.preventDefault();

    const dateVal = form.date || getTodayDateStr();
    const qtyNum = parseFloat(form.quantityKg);

    if (!dateVal || !form.location || !form.category || !form.wasteType || !form.disposalType) {
      setErrorMsg('Please select Date, Location, Category, Waste Type, and Waste Disposal Type.');
      return;
    }

    if (Number.isNaN(qtyNum) || qtyNum <= 0) {
      setErrorMsg('Please enter a valid Waste Quantity (kg).');
      return;
    }

    const parsedCost = form.cost.trim() === '' ? null : parseFloat(form.cost);
    const parsedIncome = form.income.trim() === '' ? null : parseFloat(form.income);

    if (parsedCost !== null && (Number.isNaN(parsedCost) || parsedCost < 0)) {
      setErrorMsg('Please enter a valid positive number for Cost.');
      return;
    }

    if (parsedIncome !== null && (Number.isNaN(parsedIncome) || parsedIncome < 0)) {
      setErrorMsg('Please enter a valid positive number for Income.');
      return;
    }

    const newRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: dateVal,
      monthKey: getMonthKeyFromDate(dateVal),
      location: form.location,
      category: form.category,
      wasteType: form.wasteType,
      disposalType: form.disposalType,
      quantityKg: qtyNum,
      cost: parsedCost,
      income: parsedIncome
    };

    setEntries((prev) => [newRow, ...prev]);
    setCurrentPage(1);
    setManualDirectedOverride(false);
    setManualDivertedOverride(false);
    setForm((prev) => ({
      ...prev,
      quantityKg: '',
      cost: '',
      income: ''
    }));
    setErrorMsg('');
    setIsModalOpen(false);
  };

  const handleRemoveEntry = (id) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    setManualDirectedOverride(false);
    setManualDivertedOverride(false);
  };

  const availableMonths = Array.from(
    new Set(
      entries
        .map((item) => item.monthKey || getMonthKeyFromDate(item.date))
        .filter(Boolean)
    )
  ).sort((a, b) => b.localeCompare(a));

  const matchedQtyKg = entries
    .filter((item) => {
      const mKey = item.monthKey || getMonthKeyFromDate(item.date);
      const monthOk = summaryMonth === 'all' || mKey === summaryMonth;
      const typeOk = item.disposalType === summaryDisposalType;
      return monthOk && typeOk;
    })
    .reduce((acc, item) => acc + (Number(item.quantityKg) || 0), 0);

  const calcDirectedKg = DIRECTED_TO_DISPOSAL_TYPES.has(summaryDisposalType)
    ? matchedQtyKg
    : 0;
  const calcDivertedKg = !DIRECTED_TO_DISPOSAL_TYPES.has(summaryDisposalType)
    ? matchedQtyKg
    : 0;

  useEffect(() => {
    if (!manualDirectedOverride) {
      setWasteDirectedToDisposalKg(calcDirectedKg.toFixed(2));
    }
    if (!manualDivertedOverride) {
      setWasteDivertedFromDisposalKg(calcDivertedKg.toFixed(2));
    }
  }, [
    calcDirectedKg,
    calcDivertedKg,
    manualDirectedOverride,
    manualDivertedOverride
  ]);

  const pagedEntries = (() => {
    if (rowsPerPage === 'All') {
      return { rows: entries, totalPages: 1, safePage: 1, startIndex: 0 };
    }
    const size = Number(rowsPerPage) || 5;
    const totalPages = Math.max(1, Math.ceil(entries.length / size));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * size;
    return {
      rows: entries.slice(startIndex, startIndex + size),
      totalPages,
      safePage,
      startIndex
    };
  })();

  const availableWasteTypes =
    form.category === 'Hazardous' ? HAZARDOUS_WASTE_TYPES : NON_HAZARDOUS_WASTE_TYPES;

  const handleSelectTab = (tabId) => {
    const targetPath = NAV_ROUTES[tabId];
    if (targetPath) navigate(targetPath);
  };

  return (
    <div className="qws-root">
      <style>{css}</style>

      <div className={`qws-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qws-left-rail">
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

        <main className="qws-main">
          <EnvironmentTopHeader activeKey="waste" />

          <div className="qws-head">
            <div>
              <h1>Waste Management</h1>
              <p className="qws-sub">
                Facility waste tracking, hazardous/non-hazardous classification &amp; disposal summary
              </p>
            </div>
            <div className="qws-head-actions">
              <button
                type="button"
                className="qws-btn-primary"
                onClick={openModal}
              >
                + Add Waste Entry
              </button>
            </div>
          </div>

          {/* Records Table */}
          <section className="qws-card" aria-label="Waste records table">
            <div className="qws-card-head">
              <h2>Waste Records</h2>
              <div className="qws-head-right">
                <label className="qws-show-select-wrap">
                  <span>Show</span>
                  <select
                    className="qws-show-select"
                    value={rowsPerPage}
                    onChange={(e) => {
                      const v = e.target.value;
                      setRowsPerPage(v === 'All' ? 'All' : Number(v));
                      setCurrentPage(1);
                    }}
                    aria-label="Waste rows per page"
                  >
                    {PAGE_SIZE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  <span>rows</span>
                </label>
              </div>
            </div>

            <div className="qws-table-wrap">
              <table className="qws-table">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Date</th>
                    <th>Location</th>
                    <th>Category</th>
                    <th>Waste Type</th>
                    <th>Waste Disposal Type</th>
                    <th>Quantity (kg)</th>
                    <th>Cost</th>
                    <th>Income</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedEntries.rows.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="qws-empty">
                        No waste entries added yet. Click &ldquo;+ Add Waste Entry&rdquo; to open the form modal.
                      </td>
                    </tr>
                  ) : (
                    pagedEntries.rows.map((row, index) => (
                      <tr key={row.id}>
                        <td>
                          <span className="qws-row-num">{pagedEntries.startIndex + index + 1}</span>
                        </td>
                        <td>{row.date}</td>
                        <td><strong>{row.location}</strong></td>
                        <td>
                          <span
                            className={`qws-cat-badge ${
                              row.category === 'Hazardous' ? 'is-haz' : 'is-nonhaz'
                            }`}
                          >
                            {row.category}
                          </span>
                        </td>
                        <td>{row.wasteType}</td>
                        <td>{row.disposalType}</td>
                        <td><strong>{row.quantityKg.toFixed(2)} kg</strong></td>
                        <td>{row.cost !== null ? row.cost.toFixed(2) : '—'}</td>
                        <td>{row.income !== null ? row.income.toFixed(2) : '—'}</td>
                        <td>
                          <button
                            type="button"
                            className="qws-btn-remove"
                            onClick={() => handleRemoveEntry(row.id)}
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

            {entries.length > 0 && (
              <div className="qws-pagination">
                <span className="qws-page-info">
                  Showing {pagedEntries.startIndex + 1}–{pagedEntries.startIndex + pagedEntries.rows.length} of {entries.length}
                </span>
                <div className="qws-page-controls">
                  <button
                    type="button"
                    className="qws-page-btn"
                    disabled={pagedEntries.safePage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </button>
                  {Array.from({ length: pagedEntries.totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`qws-page-btn ${pagedEntries.safePage === num ? 'is-active' : ''}`}
                      onClick={() => setCurrentPage(num)}
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="qws-page-btn"
                    disabled={pagedEntries.safePage === pagedEntries.totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(pagedEntries.totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Disposal & Diversion Summary with Compact Pill Dropdowns */}
          <section className="qws-card" aria-label="Waste disposal and diversion summary">
            <div className="qws-card-head">
              <h2>Disposal &amp; Diversion Summary</h2>
              <div className="qws-head-right">
                <label className="qws-show-select-wrap">
                  <span>Disposal Type</span>
                  <select
                    className="qws-show-select"
                    value={summaryDisposalType}
                    onChange={(e) => {
                      setSummaryDisposalType(e.target.value);
                      setManualDirectedOverride(false);
                      setManualDivertedOverride(false);
                    }}
                    aria-label="Summary waste disposal type"
                  >
                    {WASTE_DISPOSAL_TYPES.map((disposal) => (
                      <option key={disposal} value={disposal}>
                        {disposal}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="qws-show-select-wrap">
                  <span>Month</span>
                  <select
                    className="qws-show-select"
                    value={summaryMonth}
                    onChange={(e) => {
                      setSummaryMonth(e.target.value);
                      setManualDirectedOverride(false);
                      setManualDivertedOverride(false);
                    }}
                    aria-label="Summary month"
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

            <div className="qws-summary-grid">
              <div className="qws-summary-box">
                <label htmlFor="waste-directed-disposal" className="qws-summary-title">
                  Waste Directed to Disposal
                </label>
                <div className="qws-kg-inline">
                  <input
                    id="waste-directed-disposal"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="........."
                    value={wasteDirectedToDisposalKg}
                    onChange={(e) => {
                      setManualDirectedOverride(true);
                      setWasteDirectedToDisposalKg(e.target.value);
                    }}
                  />
                  <span className="qws-kg-unit">kg</span>
                </div>
              </div>

              <div className="qws-summary-box">
                <label htmlFor="waste-diverted-disposal" className="qws-summary-title">
                  Waste Diverted from Disposal
                </label>
                <div className="qws-kg-inline">
                  <input
                    id="waste-diverted-disposal"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="........."
                    value={wasteDivertedFromDisposalKg}
                    onChange={(e) => {
                      setManualDivertedOverride(true);
                      setWasteDivertedFromDisposalKg(e.target.value);
                    }}
                  />
                  <span className="qws-kg-unit">kg</span>
                </div>
              </div>
            </div>
          </section>

          {/* Modal Form */}
          {isModalOpen && (
            <div
              className="qws-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="waste-modal-title"
              onClick={closeModal}
            >
              <div className="qws-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qws-modal-header">
                  <div>
                    <h2 id="waste-modal-title">Add Waste Entry</h2>
                    <span className="qws-modal-sub">Select date, location, category, waste type &amp; disposal method</span>
                  </div>
                  <button
                    type="button"
                    className="qws-modal-close"
                    onClick={closeModal}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <form className="qws-modal-body" onSubmit={handleAddEntry}>
                  <div className="qws-two-col">
                    <div className="qws-field">
                      <label htmlFor="waste-date">Date</label>
                      <input
                        id="waste-date"
                        type="date"
                        value={form.date}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, date: e.target.value }));
                          if (errorMsg) setErrorMsg('');
                        }}
                      />
                    </div>

                    <div className="qws-field">
                      <label htmlFor="waste-location">Location</label>
                      <select
                        id="waste-location"
                        value={form.location}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, location: e.target.value }));
                          if (errorMsg) setErrorMsg('');
                        }}
                      >
                        {WASTE_LOCATIONS.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="qws-two-col">
                    <div className="qws-field">
                      <label htmlFor="waste-category">Waste Category</label>
                      <select
                        id="waste-category"
                        value={form.category}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                      >
                        <option value="Non-Hazardous">Non-Hazardous</option>
                        <option value="Hazardous">Hazardous</option>
                      </select>
                    </div>

                    <div className="qws-field">
                      <label htmlFor="waste-type">Waste Type</label>
                      <select
                        id="waste-type"
                        value={form.wasteType}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, wasteType: e.target.value }));
                          if (errorMsg) setErrorMsg('');
                        }}
                      >
                        {availableWasteTypes.map((wType) => (
                          <option key={wType} value={wType}>
                            {wType}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="qws-two-col">
                    <div className="qws-field">
                      <label htmlFor="waste-disposal-type">Waste Disposal Type</label>
                      <select
                        id="waste-disposal-type"
                        value={form.disposalType}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, disposalType: e.target.value }));
                          if (errorMsg) setErrorMsg('');
                        }}
                      >
                        {WASTE_DISPOSAL_TYPES.map((disposal) => (
                          <option key={disposal} value={disposal}>
                            {disposal}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="qws-field">
                      <label htmlFor="waste-quantity-kg">Waste Quantity (kg)</label>
                      <input
                        id="waste-quantity-kg"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="e.g. 25.50"
                        value={form.quantityKg}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, quantityKg: e.target.value }));
                          if (errorMsg) setErrorMsg('');
                        }}
                      />
                    </div>
                  </div>

                  <div className="qws-two-col">
                    <div className="qws-field">
                      <label htmlFor="waste-cost">Cost (Optional)</label>
                      <input
                        id="waste-cost"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Optional"
                        value={form.cost}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, cost: e.target.value }));
                          if (errorMsg) setErrorMsg('');
                        }}
                      />
                    </div>

                    <div className="qws-field">
                      <label htmlFor="waste-income">Income (Optional)</label>
                      <input
                        id="waste-income"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Optional"
                        value={form.income}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, income: e.target.value }));
                          if (errorMsg) setErrorMsg('');
                        }}
                      />
                    </div>
                  </div>

                  {errorMsg && <p className="qws-error">{errorMsg}</p>}

                  <div className="qws-modal-footer">
                    <button
                      type="button"
                      className="qws-btn-cancel"
                      onClick={closeModal}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="qws-btn-primary">
                      Save &amp; Update Table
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
.qws-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;background:#ffffff;color-scheme:light;
  font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qws-root *{box-sizing:border-box}
.qws-root h1,.qws-root h2,.qws-root p{margin:0;letter-spacing:0;font-family:inherit}
.qws-root h1,.qws-root h2{color:#112b14}
.qws-root button,.qws-root input,.qws-root select{font-family:inherit}
.qws-root button{cursor:pointer}
.qws-root button:focus-visible,.qws-root input:focus-visible,.qws-root select:focus-visible{outline:2px solid #22a648;outline-offset:2px}

.qws-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:#ffffff}
.qws-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qws-left-rail{position:relative;width:100%;height:100%;padding:14px 0 14px 12px;display:flex;align-items:stretch;min-width:0;background:#ffffff}
.qws-main{height:100%;width:100%;min-width:0;padding:14px 18px 18px;background:#ffffff;overflow-y:auto;display:flex;flex-direction:column;gap:8px}

.qws-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qws-head h1{font-size:19px;font-weight:700;line-height:1.15}
.qws-sub{font-size:11px;color:#4b6b4f;font-style:italic;margin-top:2px}
.qws-head-actions,.qws-head-right{display:flex;align-items:center;flex-wrap:wrap;gap:8px}

.qws-card{background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 14px;
  box-shadow:0 2px 8px rgba(0,0,0,0.03)}
.qws-card-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.qws-card-head h2{font-size:13.5px;font-weight:600;line-height:1.2}
.qws-show-select-wrap{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500;color:#4b6b4f}
.qws-show-select{height:28px;padding:0 10px;border:1px solid #d1d5db;border-radius:999px;background:#ffffff;
  color:#133318;font-size:11px;font-weight:600;cursor:pointer}

.qws-two-col{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px 12px}

.qws-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.qws-field label{font-size:11px;font-weight:600;color:#1f4d26}
.qws-field input,.qws-field select{width:100%;height:34px;padding:0 10px;border:1px solid #d1d5db;border-radius:9px;
  font-size:12px;color:#133318;background-color:#ffffff;transition:border-color 0.16s ease, box-shadow 0.16s ease}
.qws-field select{appearance:none;-webkit-appearance:none;padding-right:28px;cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%231f4d26' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");background-repeat:no-repeat;background-position:right 10px center;background-size:10px 7px}
.qws-field input::placeholder{color:#9ca3af}
.qws-field input:focus,.qws-field select:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2.5px rgba(34,166,72,0.14)}

.qws-btn-primary{position:relative;overflow:hidden;height:28px;padding:0 13px;
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;border-radius:999px;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  font-size:11px;font-weight:600;white-space:nowrap;line-height:1;
  box-shadow:0 3px 8px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qws-btn-primary:hover{filter:brightness(1.05)}

.qws-error{margin-top:4px;font-size:11px;font-weight:600;color:#b91c1c}

/* Table with Ash Header & Row Numbers */
.qws-table-wrap{width:100%;overflow-x:auto;background:#ffffff}
.qws-table{width:100%;border-collapse:separate;border-spacing:0;font-size:11px;background:#ffffff}
.qws-table th,.qws-table td{padding:9px 11px;border-bottom:1px solid #e5e7eb;text-align:center;vertical-align:middle;white-space:nowrap;line-height:1.3}
.qws-table td{background:#ffffff}
.qws-table th{background:#e6e5e0;color:#111827;font-weight:600;font-size:11px;border-bottom:1px solid #d4d3ce}
.qws-table thead tr:first-child th:first-child{border-top-left-radius:10px}
.qws-table thead tr:first-child th:last-child{border-top-right-radius:10px}
.qws-table tbody tr{transition:background 0.15s ease}
.qws-table tbody tr:hover td{background:#fafafa}
.qws-row-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;
  border-radius:999px;background:#ffffff;color:#166534;border:1px solid #d1d5db;font-weight:700;font-size:11px}
.qws-empty{text-align:center !important;color:#6b7280;padding:14px 10px !important;font-size:11px !important;background:#ffffff !important}

.qws-cat-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:600;background:#ffffff;border:1px solid #e5e7eb}
.qws-cat-badge.is-nonhaz{color:#166534}
.qws-cat-badge.is-haz{color:#b91c1c}

.qws-btn-remove{border:1px solid #fecaca;background:#ffffff;color:#b91c1c;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;transition:background 0.15s ease}
.qws-btn-remove:hover{background:#fef2f2}

/* Pagination */
.qws-pagination{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px;padding-top:8px;border-top:1px solid #e5e7eb}
.qws-page-info{font-size:11px;color:#4b6b4f;font-weight:500}
.qws-page-controls{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.qws-page-btn{min-width:30px;height:28px;padding:0 9px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;transition:all 0.15s ease}
.qws-page-btn:hover:not(:disabled){background:#f9fafb}
.qws-page-btn:disabled{opacity:0.45;cursor:not-allowed}
.qws-page-btn.is-active{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border-color:rgba(134,239,172,0.52);color:#ffffff}

/* Summary */
.qws-summary-grid{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:12px}
.qws-summary-box{background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:11px 14px;
  display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qws-summary-title{font-size:12px;font-weight:600;color:#112b14}
.qws-kg-inline{display:inline-flex;align-items:center;gap:8px}
.qws-kg-inline input{width:130px;height:32px;padding:0 10px;border:1px solid #d1d5db;border-radius:9px;
  font-size:12px;font-weight:600;color:#133318;background:#ffffff;text-align:right}
.qws-kg-inline input:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2.5px rgba(34,166,72,0.14)}
.qws-kg-unit{font-size:12px;font-weight:700;color:#1f4d26}

/* Modal */
.qws-modal-backdrop{position:fixed;inset:0;z-index:200;background:rgba(15,23,42,0.35);
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}
.qws-modal-card{width:100%;max-width:640px;max-height:90vh;background:#ffffff;
  border:1px solid #e5e7eb;border-radius:18px;
  box-shadow:0 20px 48px rgba(0,0,0,0.16);display:flex;flex-direction:column;overflow:hidden}
.qws-modal-header{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  border-bottom:1px solid rgba(134,239,172,0.45);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.qws-modal-header h2{color:#ffffff;font-size:14.5px;font-weight:600}
.qws-modal-sub{font-size:11px;color:#effbe0;display:inline-block;margin-top:1px}
.qws-modal-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);
  background:rgba(255,255,255,0.2);color:#ffffff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.qws-modal-close:hover{background:rgba(255,255,255,0.34)}
.qws-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:#ffffff}
.qws-modal-footer{display:flex;justify-content:flex-end;gap:8px;padding-top:12px;margin-top:2px;border-top:1px solid #e5e7eb}
.qws-btn-cancel{height:31px;padding:0 14px;border:1px solid #d1d5db;border-radius:999px;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600}
.qws-btn-cancel:hover{background:#f9fafb}
.qws-modal-body .qws-field input:not(:focus),.qws-modal-body .qws-field select:not(:focus){background-color:#ffffff;border-color:#d1d5db}
.qws-modal-body .qws-error{margin:0}

@media (max-width:760px){
  .qws-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qws-shell,.qws-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qws-left-rail{width:100%;height:auto;padding:10px 12px 0}
  .qws-main{height:auto;padding:12px 12px}
  .qws-two-col,.qws-summary-grid{grid-template-columns:1fr}
  .qws-modal-footer{flex-direction:column-reverse}
}
`;