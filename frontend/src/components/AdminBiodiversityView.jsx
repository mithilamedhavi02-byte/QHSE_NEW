import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { PERFORMANCE_SECTIONS, getRecordYearMonth } from './biodiversityConfig';

const PAGE_SIZE_OPTIONS = [5, 10, 20, 'All'];

export default function AdminBiodiversityView() {
  const navigate = useNavigate();
  const [selectedSectionId, setSelectedSectionId] = useState('tree-planting');
  const [monthFilter, setMonthFilter] = useState('ALL');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [records, setRecords] = useState([]);
  const [answersMap, setAnswersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [viewingRecord, setViewingRecord] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.all([
      api.get('/biodiversity/records'),
      api.get('/biodiversity/answers').catch(() => [])
    ])
      .then(([recs, ansRows]) => {
        if (cancelled) return;
        setRecords(Array.isArray(recs) ? recs : []);

        const nextAnswers = {};
        if (Array.isArray(ansRows)) {
          ansRows.forEach((r) => {
            if (r.section_key) nextAnswers[r.section_key] = r.answer;
          });
        }
        setAnswersMap(nextAnswers);
        setErrorMsg('');
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('Could not load biodiversity data for Admin view.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const logout = () => {
    localStorage.removeItem('qhse_user');
    sessionStorage.removeItem('qhse_user');
    localStorage.removeItem('qhse_token');
    sessionStorage.removeItem('qhse_token');
    navigate('/login', { replace: true });
  };

  const activeSection =
    PERFORMANCE_SECTIONS.find((s) => s.id === selectedSectionId) || PERFORMANCE_SECTIONS[0];

  const sectionRecords = useMemo(
    () => records.filter((r) => r.sectionId === activeSection.id),
    [records, activeSection.id]
  );

  const availableMonths = useMemo(() => {
    const set = new Set();
    sectionRecords.forEach((r) => set.add(getRecordYearMonth(r)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [sectionRecords]);

  const filteredRecords = useMemo(() => {
    if (monthFilter === 'ALL') return sectionRecords;
    return sectionRecords.filter((r) => getRecordYearMonth(r) === monthFilter);
  }, [sectionRecords, monthFilter]);

  const effectivePageSize = rowsPerPage === 'All' ? Math.max(1, filteredRecords.length) : rowsPerPage;
  const totalPages = rowsPerPage === 'All' ? 1 : Math.max(1, Math.ceil(filteredRecords.length / effectivePageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * effectivePageSize;
  const paginatedRecords =
    rowsPerPage === 'All'
      ? filteredRecords
      : filteredRecords.slice(startIndex, startIndex + effectivePageSize);

  const currentSectionAnswer = answersMap[activeSection.id] || '—';

  return (
    <div className="qbd-admin-page">
      <style>{adminCss}</style>

      <div className="qbd-admin-head">
        <div>
          <h2>Biodiversity &amp; Environmental Performance (Admin Overview)</h2>
          <p className="qbd-admin-sub">Read-only view of all submitted monthly records and radio answers</p>
        </div>

        <div className="qbd-admin-summary">
          <span className="qbd-stat-pill">Total Section Records: {sectionRecords.length}</span>
          <span className="qbd-stat-pill">
            Current Answer:{' '}
            <strong className={currentSectionAnswer === 'No' ? 'txt-no' : 'txt-yes'}>
              {currentSectionAnswer}
            </strong>
          </span>
          <button type="button" className="qbd-btn-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <nav className="qbd-pill-bar" aria-label="Admin biodiversity sections">
        {PERFORMANCE_SECTIONS.map((sec) => {
          const isActive = sec.id === selectedSectionId;
          return (
            <button
              key={sec.id}
              type="button"
              className={`qbd-pill-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedSectionId(sec.id);
                setMonthFilter('ALL');
                setCurrentPage(1);
              }}
            >
              {sec.number}. {sec.title}
            </button>
          );
        })}
      </nav>

      <div className="qbd-question-strip">
        <span><strong>Question:</strong> {activeSection.question}</span>
        <span className={`qbd-ans-badge ${currentSectionAnswer === 'No' ? 'is-no' : 'is-yes'}`}>
          {currentSectionAnswer}
        </span>
      </div>

      {errorMsg && <p className="qbd-error">{errorMsg}</p>}

      <div className="qbd-card">
        <div className="qbd-table-meta-bar">
          <div className="qbd-right-controls">
            <label className="qbd-show-select-wrap">
              <span>Month</span>
              <select
                className="qbd-show-select"
                value={monthFilter}
                onChange={(e) => {
                  setMonthFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="ALL">All Months</option>
                {availableMonths.map((ym) => (
                  <option key={ym} value={ym}>
                    {ym}
                  </option>
                ))}
              </select>
            </label>

            <label className="qbd-show-select-wrap">
              <span>Show</span>
              <select
                className="qbd-show-select"
                value={rowsPerPage}
                onChange={(e) => {
                  const val = e.target.value;
                  setRowsPerPage(val === 'All' ? 'All' : Number(val));
                  setCurrentPage(1);
                }}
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
        </div>

        <div className="qbd-table-wrap">
          <table className="qbd-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Month</th>
                <th>Answer</th>
                {activeSection.fields.map((f) => (
                  <th key={f.key}>{f.label}</th>
                ))}
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={activeSection.fields.length + 4} className="qbd-empty">
                    Loading records...
                  </td>
                </tr>
              ) : paginatedRecords.length === 0 ? (
                <tr>
                  <td colSpan={activeSection.fields.length + 4} className="qbd-empty">
                    No records found for this section/month.
                  </td>
                </tr>
              ) : (
                paginatedRecords.map((row, idx) => {
                  const rowNumber = filteredRecords.length - (startIndex + idx);
                  return (
                    <tr key={row.id}>
                      <td><span className="qbd-row-num">{rowNumber}</span></td>
                      <td><span className="qbd-month-pill">{getRecordYearMonth(row)}</span></td>
                      <td>
                        <span className={`qbd-ans-badge ${row.answer === 'No' ? 'is-no' : 'is-yes'}`}>
                          {row.answer || 'Yes'}
                        </span>
                      </td>
                      {activeSection.fields.map((f) => (
                        <td key={f.key} className="qbd-val-cell">
                          {row.answer === 'No' ? '—' : row.details?.[f.key] || '—'}
                        </td>
                      ))}
                      <td>
                        <button
                          type="button"
                          className="qbd-btn-view"
                          onClick={() => setViewingRecord(row)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {filteredRecords.length > 0 && (
          <div className="qbd-pagination">
            <span className="qbd-page-info">
              Showing {startIndex + 1}–{startIndex + paginatedRecords.length} of {filteredRecords.length}
            </span>
            <div className="qbd-page-controls">
              <button
                type="button"
                className="qbd-page-btn"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`qbd-page-btn ${safePage === n ? 'is-active' : ''}`}
                  onClick={() => setCurrentPage(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className="qbd-page-btn"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {viewingRecord && (
        <div className="qbd-modal-backdrop" onClick={() => setViewingRecord(null)}>
          <div className="qbd-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="qbd-modal-header">
              <div>
                <h3>{viewingRecord.sectionTitle || activeSection.title}</h3>
                <span className="qbd-modal-sub">Admin Record Audit View</span>
              </div>
              <button type="button" className="qbd-modal-close" onClick={() => setViewingRecord(null)}>
                ✕
              </button>
            </div>
            <div className="qbd-modal-body">
              <div className="qbd-detail-summary">
                <div className="qbd-detail-row">
                  <span className="qbd-detail-label">Month</span>
                  <span className="qbd-month-pill">{getRecordYearMonth(viewingRecord)}</span>
                </div>
                <div className="qbd-detail-row">
                  <span className="qbd-detail-label">Question</span>
                  <p className="qbd-detail-value">{viewingRecord.question || activeSection.question}</p>
                </div>
                <div className="qbd-detail-row">
                  <span className="qbd-detail-label">Answer</span>
                  <span className={`qbd-ans-badge ${viewingRecord.answer === 'No' ? 'is-no' : 'is-yes'}`}>
                    {viewingRecord.answer || 'Yes'}
                  </span>
                </div>
              </div>

              {viewingRecord.answer === 'No' || !viewingRecord.details ? (
                <div className="qbd-no-banner">No details recorded for this entry.</div>
              ) : (
                <div className="qbd-fields-grid">
                  {activeSection.fields.map((f) => (
                    <div key={f.key} className="qbd-detail-box">
                      <span className="qbd-detail-label">{f.label}</span>
                      <span className="qbd-detail-value">{viewingRecord.details?.[f.key] || '—'}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="qbd-modal-footer">
                <button type="button" className="qbd-btn-primary" onClick={() => setViewingRecord(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const adminCss = `
.qbd-admin-page{min-height:100vh;padding:20px;display:flex;flex-direction:column;gap:12px;background:#f8fafc;font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#112b14}
.qbd-admin-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qbd-admin-head h2{margin:0;font-size:19px;font-weight:700}
.qbd-admin-sub{margin:2px 0 0;font-size:11px;color:#4b6b4f}
.qbd-admin-summary{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.qbd-stat-pill{padding:6px 12px;border-radius:999px;border:1px solid #d1d5db;background:#ffffff;font-size:11px;font-weight:600}
.qbd-btn-logout{padding:6px 14px;border-radius:999px;border:1px solid #fecaca;background:#ffffff;color:#b91c1c;font-size:11px;font-weight:600;cursor:pointer}
.txt-yes{color:#166534}.txt-no{color:#991b1b}
.qbd-pill-bar{display:flex;gap:5px;flex-wrap:wrap;background:#ffffff;border:1px solid #e5e7eb;border-radius:999px;padding:4px}
.qbd-pill-tab{border:none;background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;padding:6px 12px;border-radius:999px;cursor:pointer}
.qbd-pill-tab.is-active{background:linear-gradient(180deg,#2d8f40 0%,#1e6c2e 52%,#134b1e 100%);color:#ffffff}
.qbd-question-strip{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 14px;border:1px solid #e5e7eb;border-radius:11px;background:#ffffff;font-size:12px}
.qbd-card{background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:12px 14px}
.qbd-table-meta-bar{display:flex;justify-content:flex-end;margin-bottom:8px}
.qbd-right-controls{display:inline-flex;gap:12px;flex-wrap:wrap}
.qbd-show-select-wrap{display:inline-flex;align-items:center;gap:6px;font-size:11px;color:#4b6b4f}
.qbd-show-select{height:28px;padding:0 8px;border:1px solid #d1d5db;border-radius:999px;background:#ffffff;font-size:11px;font-weight:600}
.qbd-table-wrap{width:100%;overflow-x:auto}
.qbd-table{width:100%;border-collapse:separate;border-spacing:0;font-size:11px}
.qbd-table th,.qbd-table td{padding:9px 11px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:middle}
.qbd-table th{background:#e6e5e0;color:#111827;font-weight:600;white-space:nowrap}
.qbd-table th:first-child,.qbd-table td:first-child,.qbd-table th:nth-child(2),.qbd-table td:nth-child(2),.qbd-table th:nth-child(3),.qbd-table td:nth-child(3),.qbd-table th:last-child,.qbd-table td:last-child{text-align:center;white-space:nowrap}
.qbd-row-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;border-radius:999px;border:1px solid #d1d5db;color:#166534;font-weight:700}
.qbd-month-pill{display:inline-flex;padding:3px 9px;border-radius:999px;background:#f1f5f9;border:1px solid #cbd5e1;font-size:10.5px;font-weight:600}
.qbd-ans-badge{display:inline-flex;padding:3px 10px;border-radius:999px;font-size:10.5px;font-weight:600}
.qbd-ans-badge.is-yes{background:#dcfce7;color:#166534;border:1px solid #bbf7d0}
.qbd-ans-badge.is-no{background:#fee2e2;color:#991b1b;border:1px solid #fecaca}
.qbd-val-cell{min-width:130px;word-break:break-word}
.qbd-empty{text-align:center!important;color:#6b7280;padding:14px!important}
.qbd-btn-view{border:1px solid #bbf7d0;background:#f0fdf4;color:#166534;border-radius:999px;padding:4px 10px;font-size:10.5px;font-weight:600;cursor:pointer}
.qbd-pagination{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px;padding-top:8px;border-top:1px solid #e5e7eb}
.qbd-page-info{font-size:11px;color:#4b6b4f}
.qbd-page-controls{display:inline-flex;gap:5px}
.qbd-page-btn{min-width:30px;height:28px;padding:0 9px;border-radius:999px;border:1px solid #d1d5db;background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;cursor:pointer}
.qbd-page-btn.is-active{background:linear-gradient(180deg,#2d8f40 0%,#1e6c2e 52%,#134b1e 100%);color:#ffffff}
.qbd-error{color:#b91c1c;font-size:11px;font-weight:600;margin:0}
.qbd-modal-backdrop{position:fixed;inset:0;z-index:200;background:rgba(15,23,42,0.35);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}
.qbd-modal-card{width:100%;max-width:640px;max-height:90vh;background:#ffffff;border-radius:18px;overflow:hidden;display:flex;flex-direction:column}
.qbd-modal-header{background:linear-gradient(180deg,#2d8f40 0%,#1e6c2e 52%,#134b1e 100%);color:#ffffff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center}
.qbd-modal-header h3{margin:0;font-size:14.5px;color:#ffffff}
.qbd-modal-sub{font-size:11px;color:#effbe0}
.qbd-modal-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);background:rgba(255,255,255,0.2);color:#ffffff;font-weight:700;cursor:pointer}
.qbd-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px}
.qbd-detail-summary{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:1px solid #e5e7eb;border-radius:10px;background:#f9fafb}
.qbd-detail-row{display:flex;justify-content:space-between;gap:12px}
.qbd-fields-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.qbd-detail-box{padding:8px 10px;border:1px solid #e5e7eb;border-radius:9px;display:flex;flex-direction:column;gap:3px}
.qbd-detail-label{font-size:10.5px;font-weight:600;color:#4b6b4f}
.qbd-detail-value{font-size:12px;font-weight:500;color:#112b14;word-break:break-word}
.qbd-no-banner{padding:8px 10px;border-radius:8px;background:#fef2f2;color:#991b1b;font-size:11px;border:1px solid #fecaca}
.qbd-modal-footer{display:flex;justify-content:flex-end;padding-top:10px;border-top:1px solid #e5e7eb}
.qbd-btn-primary{height:29px;padding:0 14px;border-radius:999px;border:none;background:linear-gradient(180deg,#2d8f40 0%,#1e6c2e 52%,#134b1e 100%);color:#ffffff;font-size:11px;font-weight:600;cursor:pointer}
`;