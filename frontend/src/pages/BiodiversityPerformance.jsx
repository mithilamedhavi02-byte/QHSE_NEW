// File: BiodiversityPerformance.jsx
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import EnvironmentTopHeader from '../components/EnvironmentTopHeader';
import { api } from '../api/client';

const PERFORMANCE_SECTIONS = [
  {
    id: 'tree-planting',
    number: '1',
    title: 'Tree Planting Activities',
    question:
      'Have any tree planting or restoration activities been conducted during reporting period?',
    fields: [
      { key: 'projectSiteName', label: 'Project / Site Name', placeholder: 'Enter project or site name' },
      { key: 'plantSpecies', label: 'Name of Plant Species', placeholder: 'Enter plant species name' },
      { key: 'plantsPlanted', label: 'Number of Plant Planted', placeholder: 'Enter number of plants planted' },
      {
        key: 'purposeOfPlanting',
        label: 'Purpose of Planting',
        placeholder: 'Enter purpose of planting',
        tableOnly: false
      }
    ]
  },
  {
    id: 'awareness-programmes',
    number: '2',
    title: 'Environmental Awareness Programmes',
    question:
      'Have any environmental awareness programmes or educational sessions been conducted during the reporting period?',
    fields: [
      { key: 'programmeName', label: 'Project / Name of Programme', placeholder: 'Enter project or programme name' },
      { key: 'awarenessTopic', label: 'Awareness Topic', placeholder: 'Enter awareness topic' },
      { key: 'targetAudience', label: 'Target Audience', placeholder: 'Enter target audience' },
      { key: 'participantsCount', label: 'Number of Participants', placeholder: 'Enter number of participants' },
      { key: 'volunteeringHours', label: 'Employee Volunteering Hours', placeholder: 'Enter employee volunteering hours' }
    ]
  },
  {
    id: 'other-initiatives',
    number: '3',
    title: 'Other Environmental Projects / Initiatives',
    question:
      'Have any other environmental projects or initiatives been implemented during reporting period?',
    fields: [
      { key: 'initiativeName', label: 'Name of Environmental Initiative', placeholder: 'Enter environmental initiative name' },
      { key: 'initiativeDescription', label: 'Description of Initiative', placeholder: 'Enter description of initiative' },
      { key: 'beneficiariesCount', label: 'Number of Beneficiaries (If Applicable)', placeholder: 'Enter number of beneficiaries (if applicable)' }
    ]
  },
  {
    id: 'impact-assessment',
    number: '4',
    title: 'Biodiversity Impact Assessment',
    question:
      'Have site operations resulted in any actual or potential impact on biodiversity or natural habitats during the reporting period?',
    fields: [
      { key: 'projectSiteName', label: 'Name of project site', placeholder: 'Enter name of project site' },
      { key: 'impactDescription', label: 'Description of Biodiversity Impact', placeholder: 'Enter description of biodiversity impact' },
      { key: 'speciesHabitatAffected', label: 'Species / Habitat Affected', placeholder: 'Enter species or habitat affected' },
      { key: 'estimatedAreaAffected', label: 'Estimated Area Affected (If Applicable)', placeholder: 'Enter estimated area affected (if applicable)' },
      { key: 'mitigationMeasures', label: 'Mitigation Measures Implemented', placeholder: 'Enter mitigation measures implemented' }
    ]
  }
];

const PAGE_SIZE_OPTIONS = [5, 10, 20, 'All'];

const MONTH_OPTIONS = [
  { value: 'ALL', label: 'All Months' },
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' }
];

const STATUS_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All Status' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' }
];

const SHORT_MONTHS = {
  '01': 'Jan',
  '02': 'Feb',
  '03': 'Mar',
  '04': 'Apr',
  '05': 'May',
  '06': 'Jun',
  '07': 'Jul',
  '08': 'Aug',
  '09': 'Sep',
  '10': 'Oct',
  '11': 'Nov',
  '12': 'Dec'
};

function getCurrentYearMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getRecordYearMonth(row) {
  if (row?.reportingMonth && /^\d{4}-\d{2}$/.test(row.reportingMonth)) {
    return row.reportingMonth;
  }
  if (row?.details?.reportingMonth && /^\d{4}-\d{2}$/.test(row.details.reportingMonth)) {
    return row.details.reportingMonth;
  }
  if (row?.createdAt) {
    const parsed = new Date(row.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}`;
    }
  }
  return getCurrentYearMonth();
}

function formatYearMonthDisplay(ym) {
  const match = String(ym || '').match(/^(\d{4})[-/](\d{2})$/);
  if (!match) return ym || '—';
  const [, year, mm] = match;
  return `${year}/${SHORT_MONTHS[mm] || mm}`;
}

function normalizeApprovalStatus(row) {
  const raw = String(row?.approvalStatus || row?.status || 'Pending').toLowerCase();
  if (raw === 'approved') return 'Approved';
  if (raw === 'rejected') return 'Rejected';
  return 'Pending';
}

function createEmptyValuesMap() {
  const map = {};
  PERFORMANCE_SECTIONS.forEach((sec) => {
    map[sec.id] = {};
    sec.fields.forEach((f) => {
      map[sec.id][f.key] = '';
    });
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

export default function BiodiversityPerformance() {
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const [navExpanded, setNavExpanded] = useState(false);

  const [selectedSectionId, setSelectedSectionId] = useState(() => {
    const wanted = new URLSearchParams(routeLocation.search).get('type');
    return PERFORMANCE_SECTIONS.some((x) => x.id === wanted) ? wanted : 'tree-planting';
  });

  const [answers, setAnswers] = useState({
    'tree-planting': 'Yes',
    'awareness-programmes': 'Yes',
    'other-initiatives': 'Yes',
    'impact-assessment': 'Yes'
  });

  const [entryMonth, setEntryMonth] = useState(getCurrentYearMonth);
  const [monthFilter, setMonthFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [valuesBySection, setValuesBySection] = useState(createEmptyValuesMap);
  const [records, setRecords] = useState([]);
  const [apiError, setApiError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [savingAnswerKey, setSavingAnswerKey] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [viewingRecord, setViewingRecord] = useState(null);
  const [rejectTargetRecord, setRejectTargetRecord] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [toast, setToast] = useState(null);

  const showToast = (title, message = '', type = 'success') => {
    setToast({ title, message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/biodiversity/records')
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data)
          ? data.map((item) => ({
              ...item,
              approvalStatus: normalizeApprovalStatus(item)
            }))
          : [];
        setRecords(list);
        setApiError('');
      })
      .catch(() => {
        if (!cancelled) {
          setApiError(
            'Could not load data from the server. Please make sure the backend is running (npm start in the backend folder).'
          );
        }
      });

    api
      .get('/biodiversity/answers')
      .then((rows) => {
        if (cancelled || !Array.isArray(rows)) return;
        setAnswers((prev) => {
          const updated = { ...prev };
          rows.forEach((row) => {
            if (row.section_key && (row.answer === 'Yes' || row.answer === 'No')) {
              updated[row.section_key] = row.answer;
            }
          });
          return updated;
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  let user = { name: 'QHSE Admin', role: 'Admin' };
  try {
    const saved = localStorage.getItem('qhse_user') || sessionStorage.getItem('qhse_user');
    if (saved) user = JSON.parse(saved);
  } catch {}
  const isAdmin = String(user?.role || '').toLowerCase().includes('admin');

  const logout = () => {
    localStorage.removeItem('qhse_token');
    sessionStorage.removeItem('qhse_token');
    localStorage.removeItem('qhse_user');
    sessionStorage.removeItem('qhse_user');
    window.dispatchEvent(new Event('qhse-auth-change'));
    navigate('/');
  };

  const activeSection =
    PERFORMANCE_SECTIONS.find((s) => s.id === selectedSectionId) || PERFORMANCE_SECTIONS[0];
  const tableFields = useMemo(
    () => activeSection.fields.filter((field) => field.tableOnly !== false),
    [activeSection]
  );
  const currentAnswer = answers[activeSection.id] || 'No';
  const currentValues = valuesBySection[activeSection.id] || {};

  const openFormModal = () => {
    setErrorMsg('');
    setEditingRecordId(null);
    const nowYm = getCurrentYearMonth();
    if (monthFilter !== 'ALL') {
      const year = nowYm.slice(0, 4);
      setEntryMonth(`${year}-${monthFilter}`);
    } else {
      setEntryMonth(nowYm);
    }
    setIsFormModalOpen(true);
  };

  const openEditModal = (row) => {
    setErrorMsg('');
    setViewingRecord(null);
    setEditingRecordId(row.id);
    setEntryMonth(getRecordYearMonth(row));

    const nextSectionValues = {};
    activeSection.fields.forEach((f) => {
      const val = row.details?.[f.key];
      nextSectionValues[f.key] = val && val !== '—' ? val : '';
    });

    setValuesBySection((prev) => ({
      ...prev,
      [activeSection.id]: nextSectionValues
    }));
    setAnswers((prev) => ({
      ...prev,
      [activeSection.id]: row.answer === 'No' ? 'No' : 'Yes'
    }));
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setErrorMsg('');
    setEditingRecordId(null);
    setIsFormModalOpen(false);
  };

  const handleSelectSection = (secId) => {
    setSelectedSectionId(secId);
    setMonthFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
    setIsFormModalOpen(false);
    setEditingRecordId(null);
    setViewingRecord(null);
    setRejectTargetRecord(null);
    setErrorMsg('');
  };

  const handleAnswerSelect = async (sec, choice) => {
    const prevChoice = answers[sec.id] || 'Yes';
    setAnswers((prev) => ({ ...prev, [sec.id]: choice }));
    if (choice !== 'Yes' && !editingRecordId) {
      setIsFormModalOpen(false);
    }
    setErrorMsg('');
    setSavingAnswerKey(sec.id);

    try {
      await api.post('/biodiversity/answer', {
        section_key: sec.id,
        question: sec.question,
        answer: choice
      });
    } catch {
      setAnswers((prev) => ({ ...prev, [sec.id]: prevChoice }));
      setApiError('Could not save your Yes/No selection to the database.');
      showToast('Could Not Save Selection', 'Your Yes/No selection could not be saved.', 'error');
    } finally {
      setSavingAnswerKey('');
    }
  };

  const handleRecordNoSnapshot = async () => {
    if (isSaving) return;
    const nowYm = getCurrentYearMonth();
    const targetMonth =
      monthFilter !== 'ALL' ? `${nowYm.slice(0, 4)}-${monthFilter}` : nowYm;
    setIsSaving(true);
    try {
      const savedRecord = await api.post('/biodiversity/records', {
        sectionId: activeSection.id,
        sectionTitle: `${activeSection.number}. ${activeSection.title}`,
        question: activeSection.question,
        answer: 'No',
        approvalStatus: 'Pending',
        reportingMonth: targetMonth,
        details: { reportingMonth: targetMonth }
      });
      const normalized = {
        ...savedRecord,
        approvalStatus: normalizeApprovalStatus(savedRecord)
      };
      setRecords((prev) => [normalized, ...prev]);
      setCurrentPage(1);
      showToast(
        'Recorded Successfully',
        `"No" has been saved for ${activeSection.title} (${formatYearMonthDisplay(targetMonth)}).`
      );
    } catch {
      setApiError('Could not record "No" to the database.');
      showToast('Could Not Save', 'Unable to record "No" to the database.', 'error');
    } finally {
      setIsSaving(false);
    }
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const isEditing = editingRecordId !== null;
    const chosenMonth = /^\d{4}-\d{2}$/.test(entryMonth) ? entryMonth : getCurrentYearMonth();

    if (currentAnswer === 'No') {
      const payload = {
        sectionId: activeSection.id,
        sectionTitle: `${activeSection.number}. ${activeSection.title}`,
        question: activeSection.question,
        answer: 'No',
        approvalStatus: 'Pending',
        rejectionReason: '',
        reportingMonth: chosenMonth,
        details: { reportingMonth: chosenMonth }
      };

      setIsSaving(true);
      try {
        const saved = isEditing
          ? await api.put(`/biodiversity/records/${editingRecordId}`, payload)
          : await api.post('/biodiversity/records', payload);
        const normalized = {
          ...saved,
          reportingMonth: getRecordYearMonth(saved) || chosenMonth,
          approvalStatus: normalizeApprovalStatus(saved)
        };
        setRecords((prev) =>
          isEditing
            ? prev.map((item) => (item.id === editingRecordId ? normalized : item))
            : [normalized, ...prev]
        );
        closeFormModal();
        showToast(
          isEditing ? 'Updated Successfully' : 'Recorded Successfully',
          `"No" has been saved for ${activeSection.title} (${formatYearMonthDisplay(chosenMonth)}).`
        );
      } catch {
        setErrorMsg('Could not save changes to the database.');
        showToast('Could Not Save', 'Unable to save changes to the database.', 'error');
      } finally {
        setIsSaving(false);
      }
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

    const entryPayload = {
      sectionId: activeSection.id,
      sectionTitle: `${activeSection.number}. ${activeSection.title}`,
      question: activeSection.question,
      answer: 'Yes',
      approvalStatus: 'Pending',
      rejectionReason: '',
      reportingMonth: chosenMonth,
      details: {
        ...savedFields,
        reportingMonth: chosenMonth
      }
    };

    let savedRecord;
    setIsSaving(true);
    try {
      savedRecord = isEditing
        ? await api.put(`/biodiversity/records/${editingRecordId}`, entryPayload)
        : await api.post('/biodiversity/records', entryPayload);
    } catch {
      setErrorMsg('Could not save to the database. Please check that the backend server is running.');
      showToast('Could Not Save', 'Unable to save the record to the database.', 'error');
      return;
    } finally {
      setIsSaving(false);
    }

    const normalizedRecord = {
      ...savedRecord,
      reportingMonth: getRecordYearMonth(savedRecord) || chosenMonth,
      approvalStatus: normalizeApprovalStatus(savedRecord)
    };

    setRecords((prev) =>
      isEditing
        ? prev.map((item) => (item.id === editingRecordId ? normalizedRecord : item))
        : [normalizedRecord, ...prev]
    );
    if (!isEditing) setCurrentPage(1);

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
    closeFormModal();
    showToast(
      isEditing ? 'Updated Successfully' : 'Added Successfully',
      `Your entry for ${activeSection.title} (${formatYearMonthDisplay(chosenMonth)}) is now Pending approval.`
    );
  };

  const applyReviewDecision = async (record, decision, reason = '') => {
    if (!record || isReviewing) return;
    setIsReviewing(true);
    const payload = {
      approvalStatus: decision,
      rejectionReason: decision === 'Rejected' ? reason.trim() : '',
      reviewedBy: user?.name || 'Admin',
      reviewedAt: new Date().toISOString()
    };

    let updatedRecord = { ...record, ...payload };
    try {
      if (typeof api.patch === 'function') {
        const res = await api.patch(`/biodiversity/records/${record.id}/review`, payload);
        if (res && typeof res === 'object') updatedRecord = { ...updatedRecord, ...res };
      } else if (typeof api.put === 'function') {
        const res = await api.put(`/biodiversity/records/${record.id}/review`, payload);
        if (res && typeof res === 'object') updatedRecord = { ...updatedRecord, ...res };
      }
    } catch {
      // Keep optimistic UI update if review endpoint is still pending backend wiring
    } finally {
      setIsReviewing(false);
    }

    updatedRecord.approvalStatus = normalizeApprovalStatus(updatedRecord);
    setRecords((prev) =>
      prev.map((item) => (item.id === record.id ? updatedRecord : item))
    );
    if (viewingRecord?.id === record.id) {
      setViewingRecord(updatedRecord);
    }
    setRejectTargetRecord(null);
    setRejectReason('');

    showToast(
      decision === 'Approved' ? 'Record Approved' : 'Record Rejected',
      decision === 'Approved'
        ? `${record.sectionTitle || activeSection.title} has been approved.`
        : 'The record has been marked as Rejected with a reviewer note.',
      decision === 'Approved' ? 'success' : 'error'
    );
  };

  const handleRemove = async (id) => {
    try {
      await api.delete(`/biodiversity/records/${id}`);
    } catch (err) {
      if (err?.response?.status !== 404) {
        setApiError('Could not delete the record from the database.');
        showToast('Could Not Remove', 'Unable to delete the record from the database.', 'error');
        return;
      }
    }
    setRecords((prev) => prev.filter((item) => item.id !== id));
    if (viewingRecord?.id === id) setViewingRecord(null);
    if (editingRecordId === id) closeFormModal();
    if (rejectTargetRecord?.id === id) setRejectTargetRecord(null);
    showToast('Removed Successfully', 'The selected record has been removed from the table.');
  };

  const handlePageSizeChange = (e) => {
    const val = e.target.value;
    setRowsPerPage(val === 'All' ? 'All' : Number(val));
    setCurrentPage(1);
  };

  const sectionRecords = useMemo(
    () => records.filter((item) => item.sectionId === activeSection.id),
    [records, activeSection.id]
  );

  const filteredRecords = useMemo(() => {
    return sectionRecords.filter((r) => {
      if (monthFilter !== 'ALL') {
        const ym = getRecordYearMonth(r);
        const match = String(ym).match(/^\d{4}[-/](\d{2})/);
        if (!match || match[1] !== monthFilter) return false;
      }
      if (statusFilter !== 'ALL' && normalizeApprovalStatus(r) !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [sectionRecords, monthFilter, statusFilter]);

  const effectivePageSize =
    rowsPerPage === 'All' ? Math.max(1, filteredRecords.length) : rowsPerPage;
  const totalPages =
    rowsPerPage === 'All' ? 1 : Math.max(1, Math.ceil(filteredRecords.length / effectivePageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * effectivePageSize;
  const paginatedRecords =
    rowsPerPage === 'All'
      ? filteredRecords
      : filteredRecords.slice(startIndex, startIndex + effectivePageSize);

const paginationItems = useMemo(() => {
  if (totalPages <= 1) return totalPages === 1 ? [1] : [];

  const windowSize = 2; // issarahata 2k, pitipassata 2k
  const start = Math.max(1, safePage - windowSize);
  const end = Math.min(totalPages, safePage + windowSize);

  const items = [];
  if (start > 1) {
    items.push('ellipsis-prev');
  }
  for (let p = start; p <= end; p += 1) {
    items.push(p);
  }
  if (end < totalPages) {
    items.push('ellipsis-next');
  }
  return items;
}, [totalPages, safePage]);

  const handleSelectTab = (tabId) => {
    const targetPath = NAV_ROUTES[tabId];
    if (targetPath) navigate(targetPath);
  };

  useEffect(() => {
    const wanted = new URLSearchParams(routeLocation.search).get('type');
    if (PERFORMANCE_SECTIONS.some((x) => x.id === wanted)) {
      setSelectedSectionId(wanted);
      setMonthFilter('ALL');
      setStatusFilter('ALL');
      setCurrentPage(1);
    }
  }, [routeLocation.search]);

  return (
    <div className="qbd-root">
      <style>{css}</style>

      {toast && (
        <div
          className="qbd-status-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qbd-status-title"
          onClick={() => setToast(null)}
        >
          <div
            className={`qbd-status-modal ${toast.type === 'error' ? 'is-error' : 'is-success'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="qbd-status-icon-halo">
              <div className="qbd-status-icon">
                {toast.type === 'error' ? '!' : '✓'}
              </div>
            </div>

            <h3 id="qbd-status-title" className="qbd-status-title">
              {toast.title}
            </h3>

            {toast.message && (
              <p className="qbd-status-message">{toast.message}</p>
            )}

            <button
              type="button"
              className="qbd-status-close-btn"
              onClick={() => setToast(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div className={`qbd-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qbd-left-rail">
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

        <main className="qbd-main">
          <EnvironmentTopHeader activeKey="biodiversity" />

          {apiError && (
            <p className="qbd-error" role="alert">
              {apiError}
            </p>
          )}

          <div className="qbd-head">
            <div>
              <h1>Biodiversity and Environmental Performance</h1>
              <p className="qbd-sub">
                Tree planting, environmental awareness programmes, other initiatives &amp; biodiversity impact assessment
              </p>
            </div>
          </div>

          <nav
            className="qbd-pill-bar"
            aria-label="4 Biodiversity and Environmental Performance categories"
          >
            {PERFORMANCE_SECTIONS.map((sec) => {
              const isSelected = sec.id === selectedSectionId;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelectSection(sec.id)}
                  className={`qbd-pill-tab ${isSelected ? 'is-active' : ''}`}
                  aria-pressed={isSelected}
                >
                  {sec.title}
                </button>
              );
            })}
          </nav>

          <section className="qbd-card qbd-qa-card" aria-label={activeSection.title}>
            <div className="qbd-question-box">
              <p className="qbd-question-text">{activeSection.question}</p>

              <div className="qbd-actions-right">
                <div
                  className="qbd-yesno-group"
                  role="radiogroup"
                  aria-label={activeSection.question}
                >
                  {['Yes', 'No'].map((choice) => {
                    const active = currentAnswer === choice;
                    const disabled = savingAnswerKey === activeSection.id;
                    return (
                      <label
                        key={choice}
                        className={`qbd-yesno-btn ${active ? 'is-active' : ''} ${
                          choice === 'Yes' ? 'is-yes' : 'is-no'
                        } ${disabled ? 'is-disabled' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`answer-${activeSection.id}`}
                          value={choice}
                          checked={active}
                          disabled={disabled}
                          onChange={() => handleAnswerSelect(activeSection, choice)}
                          className="qbd-radio-input"
                        />
                        <span className="qbd-yesno-dot" aria-hidden="true" />
                        <span>{choice}</span>
                      </label>
                    );
                  })}
                </div>

                {currentAnswer === 'Yes' ? (
                  <button type="button" className="qbd-btn-primary" onClick={openFormModal}>
                    + Add Entry
                  </button>
                ) : (
                  <button
                    type="button"
                    className="qbd-btn-cancel"
                    disabled={isSaving}
                    onClick={handleRecordNoSnapshot}
                  >
                    Record &ldquo;No&rdquo;
                  </button>
                )}
              </div>
            </div>

            {currentAnswer === 'No' && (
              <div className="qbd-no-banner">
                No reported for <strong>{activeSection.title}</strong> during the reporting period.
              </div>
            )}
          </section>

          {/* Add / Edit Entry Modal */}
          {isFormModalOpen && (
            <div
              className="qbd-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="bd-modal-title"
              onClick={closeFormModal}
            >
              <div className="qbd-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qbd-modal-header">
                  <div>
                    <h2 id="bd-modal-title">
                      {editingRecordId ? 'Edit Record — ' : ''}
                      {activeSection.number}. {activeSection.title}
                    </h2>
                    <span className="qbd-modal-sub">
                      {editingRecordId
                        ? 'Update month or details (resets approval to Pending)'
                        : 'Select month & fill details to save to the table'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="qbd-modal-close"
                    onClick={closeFormModal}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <form className="qbd-modal-body" onSubmit={handleSubmit}>
                  <div className="qbd-field">
                    <label htmlFor={`${activeSection.id}-month`}>
                      Reporting Month (Year / Month)
                    </label>
                    <input
                      id={`${activeSection.id}-month`}
                      type="month"
                      value={entryMonth}
                      onChange={(e) => setEntryMonth(e.target.value)}
                      required
                    />
                  </div>

                  {currentAnswer === 'Yes' && (
                    <div className="qbd-fields-grid">
                      {activeSection.fields.map((field) => (
                        <div key={field.key} className="qbd-field">
                          <label htmlFor={`${activeSection.id}-${field.key}`}>
                            {field.label}
                          </label>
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
                  )}

                  {errorMsg && <p className="qbd-error">{errorMsg}</p>}

                  <div className="qbd-modal-footer">
                    <button
                      type="button"
                      className="qbd-btn-cancel"
                      onClick={closeFormModal}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="qbd-btn-primary"
                      disabled={isSaving}
                    >
                      {isSaving
                        ? 'Saving...'
                        : editingRecordId
                        ? 'Update Record'
                        : 'Save & Update Table'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* View Record Details Modal */}
          {viewingRecord && (
            <div
              className="qbd-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="bd-view-title"
              onClick={() => setViewingRecord(null)}
            >
              <div className="qbd-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qbd-modal-header">
                  <div>
                    <h2 id="bd-view-title">
                      {viewingRecord.sectionTitle || activeSection.title}
                    </h2>
                    <span className="qbd-modal-sub">Submitted Record Details</span>
                  </div>
                  <button
                    type="button"
                    className="qbd-modal-close"
                    onClick={() => setViewingRecord(null)}
                    aria-label="Close details modal"
                  >
                    ✕
                  </button>
                </div>

                <div className="qbd-modal-body">
                  <div className="qbd-detail-summary">
                    <div className="qbd-detail-meta-grid">
                      <div className="qbd-meta-chip">
                        <span className="qbd-detail-label">Month</span>
                        <span className="qbd-month-pill">
                          {formatYearMonthDisplay(getRecordYearMonth(viewingRecord))}
                        </span>
                      </div>

                      <div className="qbd-meta-chip">
                        <span className="qbd-detail-label">Answer</span>
                        <span
                          className={`qbd-ans-badge ${
                            viewingRecord.answer === 'No' ? 'is-no' : 'is-yes'
                          }`}
                        >
                          {viewingRecord.answer || 'Yes'}
                        </span>
                      </div>

                      <div className="qbd-meta-chip">
                        <span className="qbd-detail-label">Approval</span>
                        <span
                          className={`qbd-status-badge is-${normalizeApprovalStatus(
                            viewingRecord
                          ).toLowerCase()}`}
                        >
                          {normalizeApprovalStatus(viewingRecord)}
                        </span>
                      </div>
                    </div>

                    <div className="qbd-detail-question-card">
                      <span className="qbd-detail-label">Question</span>
                      <p className="qbd-detail-value">
                        {viewingRecord.question || activeSection.question}
                      </p>
                    </div>
                  </div>

                  {viewingRecord.answer === 'No' || !viewingRecord.details ? (
                    <div className="qbd-no-banner">
                      No additional entry details were recorded because the answer was{' '}
                      <strong>No</strong>.
                    </div>
                  ) : (
                    <div className="qbd-fields-grid">
                      {activeSection.fields.map((field) => (
                        <div key={field.key} className="qbd-detail-box">
                          <span className="qbd-detail-label">{field.label}</span>
                          <span className="qbd-detail-value">
                            {viewingRecord.details?.[field.key] || '—'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {viewingRecord.rejectionReason && (
                    <div className="qbd-admin-note-box">
                      <span className="qbd-detail-label">Reviewer Note</span>
                      <span className="qbd-detail-value">{viewingRecord.rejectionReason}</span>
                    </div>
                  )}

                  <div className="qbd-modal-footer">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          className="qbd-btn-approve"
                          disabled={isReviewing}
                          onClick={() => applyReviewDecision(viewingRecord, 'Approved')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="qbd-btn-reject"
                          disabled={isReviewing}
                          onClick={() => {
                            setRejectReason(viewingRecord.rejectionReason || '');
                            setRejectTargetRecord(viewingRecord);
                          }}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="qbd-btn-cancel"
                      onClick={() => openEditModal(viewingRecord)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="qbd-btn-primary"
                      onClick={() => setViewingRecord(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Admin Reject Reason Modal */}
          {rejectTargetRecord && (
            <div
              className="qbd-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="bd-reject-title"
              onClick={() => setRejectTargetRecord(null)}
            >
              <div className="qbd-modal-card qbd-modal-card--sm" onClick={(e) => e.stopPropagation()}>
                <div className="qbd-modal-header">
                  <div>
                    <h2 id="bd-reject-title">Reject Record</h2>
                    <span className="qbd-modal-sub">Add a brief note for the submitter</span>
                  </div>
                  <button
                    type="button"
                    className="qbd-modal-close"
                    onClick={() => setRejectTargetRecord(null)}
                    aria-label="Close reject modal"
                  >
                    ✕
                  </button>
                </div>

                <div className="qbd-modal-body">
                  <div className="qbd-field">
                    <label htmlFor="bd-reject-reason">Rejection Reason (Optional)</label>
                    <input
                      id="bd-reject-reason"
                      type="text"
                      placeholder="e.g., Missing species count or site verification"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                    />
                  </div>
                  <div className="qbd-modal-footer">
                    <button
                      type="button"
                      className="qbd-btn-cancel"
                      onClick={() => setRejectTargetRecord(null)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="qbd-btn-reject"
                      disabled={isReviewing}
                      onClick={() =>
                        applyReviewDecision(rejectTargetRecord, 'Rejected', rejectReason)
                      }
                    >
                      Confirm Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Records Table */}
          <section className="qbd-card" aria-label="Submitted records table">
            <div className="qbd-table-meta-bar">
              <div className="qbd-right-controls">
                <label className="qbd-show-select-wrap">
                  <span>Status</span>
                  <select
                    className="qbd-show-select"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    aria-label="Filter records by approval status"
                  >
                    {STATUS_FILTER_OPTIONS.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="qbd-show-select-wrap">
                  <span>Filter</span>
                  <select
                    className="qbd-show-select"
                    value={monthFilter}
                    onChange={(e) => {
                      setMonthFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    aria-label="Filter records by month"
                  >
                    {MONTH_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="qbd-show-select-wrap">
                  <span>Show</span>
                  <select
                    className="qbd-show-select"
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
            </div>

            <div className="qbd-table-wrap">
              <table className="qbd-table">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Month</th>
                    <th>Answer</th>
                    {tableFields.map((field) => (
                      <th key={field.key}>{field.label}</th>
                    ))}
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRecords.length === 0 ? (
                    <tr>
                      <td colSpan={tableFields.length + 5} className="qbd-empty">
                        No entries found for this selection. Select &ldquo;Yes&rdquo; and click
                        &ldquo;+ Add Entry&rdquo; to add a record.
                      </td>
                    </tr>
                  ) : (
                    paginatedRecords.map((row, index) => {
                      const rowNumber = filteredRecords.length - (startIndex + index);
                      const status = normalizeApprovalStatus(row);
                      return (
                        <tr key={row.id}>
                          <td>
                            <span className="qbd-row-num">{rowNumber}</span>
                          </td>
                          <td>
                            <span className="qbd-month-pill">
                              {formatYearMonthDisplay(getRecordYearMonth(row))}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`qbd-ans-badge ${
                                row.answer === 'No' ? 'is-no' : 'is-yes'
                              }`}
                            >
                              {row.answer || 'Yes'}
                            </span>
                          </td>
                          {tableFields.map((field) => (
                            <td key={field.key} className="qbd-val-cell">
                              {row.answer === 'No' ? '—' : row.details?.[field.key] || '—'}
                            </td>
                          ))}
                          <td>
                            <span className={`qbd-status-badge is-${status.toLowerCase()}`}>
                              {status}
                            </span>
                          </td>
                          <td>
                            <div className="qbd-action-btns">
                              <button
                                type="button"
                                className="qbd-btn-view"
                                onClick={() => setViewingRecord(row)}
                              >
                                View
                              </button>
                              <button
                                type="button"
                                className="qbd-btn-edit"
                                onClick={() => openEditModal(row)}
                              >
                                Edit
                              </button>
                              {isAdmin && status !== 'Approved' && (
                                <button
                                  type="button"
                                  className="qbd-btn-approve"
                                  disabled={isReviewing}
                                  onClick={() => applyReviewDecision(row, 'Approved')}
                                >
                                  Approve
                                </button>
                              )}
                              <button
                                type="button"
                                className="qbd-btn-remove"
                                onClick={() => handleRemove(row.id)}
                              >
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {filteredRecords.length > 0 && (
              <div className="qbd-pagination" aria-label="Table pagination">
                <span className="qbd-page-info">
                  Showing {startIndex + 1}–{startIndex + paginatedRecords.length} of{' '}
                  {filteredRecords.length}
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

                  {paginationItems.map((item) =>
                    typeof item === 'string' ? (
                      <span key={item} className="qbd-page-ellipsis" aria-hidden="true">
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        className={`qbd-page-btn ${safePage === item ? 'is-active' : ''}`}
                        onClick={() => setCurrentPage(item)}
                      >
                        {item}
                      </button>
                    )
                  )}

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
          </section>
        </main>
      </div>
    </div>
  );
}

const css = `
.qbd-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;background:#ffffff;color-scheme:light;
  font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qbd-root *{box-sizing:border-box}
.qbd-root h1,.qbd-root h2,.qbd-root h3,.qbd-root p{margin:0;letter-spacing:0;font-family:inherit}
.qbd-root h1,.qbd-root h2,.qbd-root h3{color:#112b14}
.qbd-root button,.qbd-root input,.qbd-root select{font-family:inherit}
.qbd-root button{cursor:pointer}
.qbd-root button:focus-visible,.qbd-root input:focus-visible,.qbd-root select:focus-visible{outline:2px solid #22a648;outline-offset:2px}

.qbd-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:#ffffff}
.qbd-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qbd-left-rail{position:relative;width:100%;height:100%;padding:14px 0 14px 12px;display:flex;align-items:stretch;min-width:0;background:#ffffff}
.qbd-main{height:100%;width:100%;min-width:0;padding:14px 18px 18px;background:#ffffff;overflow-y:auto;display:flex;flex-direction:column;gap:8px}

.qbd-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qbd-head h1{font-size:19px;font-weight:700;line-height:1.15}
.qbd-sub{font-size:11px;color:#4b6b4f;font-style:italic;margin-top:2px}

.qbd-card{background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 14px;
  box-shadow:0 2px 8px rgba(0,0,0,0.03)}
.qbd-qa-card{display:flex;flex-direction:column;gap:4px;padding:5px 12px;border-radius:11px}
.qbd-table-meta-bar{display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.qbd-right-controls{display:inline-flex;align-items:center;gap:12px;flex-wrap:wrap}
.qbd-show-select-wrap{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500;color:#4b6b4f}
.qbd-show-select{height:28px;padding:0 10px;border:1px solid #d1d5db;border-radius:999px;background:#ffffff;
  color:#133318;font-size:11px;font-weight:600;cursor:pointer}

.qbd-pill-bar{position:relative;z-index:10;display:flex;align-items:center;gap:4px;flex-wrap:wrap;width:100%;
  background:#ffffff;border:1px solid #e5e7eb;border-radius:999px;padding:4px;overflow:visible}

.qbd-pill-tab{border:none;background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;
  padding:6px 11px;border-radius:999px;white-space:nowrap;line-height:1.15;
  transition:background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease}

.qbd-pill-tab:hover{background:#f9fafb;color:#112b14}

.qbd-pill-tab.is-active{position:relative;overflow:hidden;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  color:#ffffff;border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;
  box-shadow:0 4px 10px rgba(13,54,21,0.22), inset 0 1px 1px rgba(255,255,255,0.42)}

.qbd-question-box{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;
  background:transparent;border:none;border-radius:0;padding:1px 0;min-height:28px}
.qbd-question-text{font-size:12px;font-weight:500;color:#112b14;flex:1 1 420px;line-height:1.25}
.qbd-actions-right{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.qbd-yesno-group{display:inline-flex;gap:6px}

.qbd-yesno-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:72px;height:29px;padding:0 12px;
  border-radius:999px;border:1px solid #cbd5e1;background:#ffffff;color:#1f4d26;font-size:11.5px;font-weight:600;line-height:1;
  cursor:pointer;transition:all 0.16s ease;user-select:none}
.qbd-yesno-btn:hover{background:#f8fafc}
.qbd-yesno-btn.is-disabled{opacity:0.65;cursor:not-allowed}
.qbd-radio-input{position:absolute;opacity:0;width:0;height:0;pointer-events:none}
.qbd-yesno-dot{width:11px;height:11px;border-radius:50%;border:1.5px solid #9ca3af;background:#ffffff;flex-shrink:0;transition:all 0.16s ease}
.qbd-yesno-btn.is-active.is-yes{background:#ffffff;border:1.5px solid #1e6c2e;color:#14532d;
  box-shadow:0 2px 6px rgba(20,83,45,0.12)}
.qbd-yesno-btn.is-active.is-yes .qbd-yesno-dot{border-color:#1e6c2e;background:#1e6c2e;box-shadow:inset 0 0 0 2px #ffffff}
.qbd-yesno-btn.is-active.is-no{background:#ffffff;border:1.5px solid #dc2626;color:#991b1b;
  box-shadow:0 2px 6px rgba(220,38,38,0.12)}
.qbd-yesno-btn.is-active.is-no .qbd-yesno-dot{border-color:#dc2626;background:#dc2626;box-shadow:inset 0 0 0 2px #ffffff}

.qbd-no-banner{padding:6px 10px;border-radius:8px;background:#fef2f2;
  color:#991b1b;font-size:11px;font-weight:500;border:1px solid #fecaca}

.qbd-fields-grid{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px 12px}
.qbd-fields-grid > .qbd-field:last-child:nth-child(odd){grid-column:1 / -1}
.qbd-fields-grid > .qbd-detail-box:last-child:nth-child(odd){grid-column:1 / -1}
.qbd-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.qbd-field label{font-size:11px;font-weight:600;color:#1f4d26}
.qbd-field input,.qbd-field select{width:100%;height:34px;padding:0 10px;border:1px solid #d1d5db;border-radius:9px;
  font-size:12px;color:#133318;background-color:#ffffff;transition:border-color 0.16s ease, box-shadow 0.16s ease}
.qbd-field input::placeholder{color:#9ca3af}
.qbd-field input:focus,.qbd-field select:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2.5px rgba(34,166,72,0.14)}

.qbd-error{font-size:11px;font-weight:600;color:#b91c1c}
.qbd-btn-primary{position:relative;overflow:hidden;height:29px;padding:0 13px;
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;border-radius:999px;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  font-size:11px;font-weight:600;white-space:nowrap;line-height:1;
  box-shadow:0 3px 8px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qbd-btn-primary:hover{filter:brightness(1.05)}
.qbd-btn-primary:disabled{opacity:0.65;cursor:not-allowed}

.qbd-table-wrap{width:100%;overflow-x:auto;background:#ffffff}
.qbd-table{width:100%;border-collapse:separate;border-spacing:0 8px;font-size:11px;background:#ffffff}
.qbd-table th,.qbd-table td{padding:10px 12px;text-align:left;vertical-align:middle;line-height:1.3}
.qbd-table thead th{background:#eef1f4;color:#6b7280;font-weight:600;font-size:11.5px;white-space:nowrap;
  border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}
.qbd-table thead th:first-child{border-left:1px solid #e2e8f0;border-top-left-radius:10px;border-bottom-left-radius:10px}
.qbd-table thead th:last-child{border-right:1px solid #e2e8f0;border-top-right-radius:10px;border-bottom-right-radius:10px}
.qbd-table tbody td{background:#ffffff;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb}
.qbd-table tbody td:first-child{border-left:1px solid #e5e7eb;border-top-left-radius:10px;border-bottom-left-radius:10px}
.qbd-table tbody td:last-child{border-right:1px solid #e5e7eb;border-top-right-radius:10px;border-bottom-right-radius:10px}
.qbd-table th:first-child,.qbd-table td:first-child,
.qbd-table th:nth-child(2),.qbd-table td:nth-child(2),
.qbd-table th:nth-child(3),.qbd-table td:nth-child(3),
.qbd-table th:nth-last-child(2),.qbd-table td:nth-last-child(2),
.qbd-table th:last-child,.qbd-table td:last-child{text-align:center;white-space:nowrap}
.qbd-table tbody tr:hover td{background:#fafafa}

.qbd-row-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;
  border-radius:999px;background:#ffffff;color:#166534;border:1px solid #d1d5db;font-weight:700;font-size:11px}

/* Blue Month Pill matching Answer pill style */
.qbd-month-pill{display:inline-flex;align-items:center;justify-content:center;min-width:74px;padding:4px 12px;
  border-radius:999px;background:#dbeafe;color:#1d4ed8;border:1px solid #93c5fd;
  font-size:11px;font-weight:600;white-space:nowrap}

.qbd-ans-badge{display:inline-flex;align-items:center;justify-content:center;min-width:46px;padding:3px 10px;border-radius:999px;font-size:10.5px;font-weight:600}
.qbd-ans-badge.is-yes{background:#dcfce7;color:#166534;border:1px solid #bbf7d0}
.qbd-ans-badge.is-no{background:#fee2e2;color:#991b1b;border:1px solid #fecaca}

.qbd-status-badge{display:inline-flex;align-items:center;justify-content:center;padding:3px 11px;border-radius:999px;font-size:10.5px;font-weight:600;white-space:nowrap}
.qbd-status-badge.is-pending{background:#fef3c7;color:#92400e;border:1px solid #fcd34d}
.qbd-status-badge.is-approved{background:#dcfce7;color:#166534;border:1px solid #86efac}
.qbd-status-badge.is-rejected{background:#fee2e2;color:#991b1b;border:1px solid #fca5a5}

.qbd-val-cell{color:#112b14;font-weight:500;min-width:130px;word-break:break-word}

.qbd-empty{text-align:center !important;color:#6b7280;padding:16px 12px !important;font-size:11.5px !important;background:#ffffff !important}

.qbd-action-btns{display:inline-flex;align-items:center;gap:5px}
.qbd-btn-view{border:1px solid #bbf7d0;background:#f0fdf4;color:#166534;border-radius:999px;
  padding:4px 10px;font-size:10.5px;font-weight:600;white-space:nowrap}
.qbd-btn-view:hover{background:#dcfce7}
.qbd-btn-edit{border:1px solid #cbd5e1;background:#ffffff;color:#1f2937;border-radius:999px;
  padding:4px 10px;font-size:10.5px;font-weight:600;white-space:nowrap}
.qbd-btn-edit:hover{background:#f3f4f6}
.qbd-btn-approve{border:1px solid #86efac;background:#16a34a;color:#ffffff;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;white-space:nowrap}
.qbd-btn-approve:hover{background:#15803d}
.qbd-btn-reject{border:1px solid #fca5a5;background:#dc2626;color:#ffffff;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;white-space:nowrap}
.qbd-btn-reject:hover{background:#b91c1c}
.qbd-btn-remove{border:1px solid #fecaca;background:#ffffff;color:#b91c1c;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;white-space:nowrap;transition:background 0.15s ease}
.qbd-btn-remove:hover{background:#fef2f2}

.qbd-pagination{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px;padding-top:8px;border-top:1px solid #e5e7eb}
.qbd-page-info{font-size:11px;color:#4b6b4f;font-weight:500}
.qbd-page-controls{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.qbd-page-btn{min-width:30px;height:28px;padding:0 9px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;transition:all 0.15s ease}
.qbd-page-btn:hover:not(:disabled){background:#f9fafb}
.qbd-page-btn:disabled{opacity:0.45;cursor:not-allowed}
.qbd-page-btn.is-active{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border-color:rgba(134,239,172,0.52);color:#ffffff}
.qbd-page-ellipsis{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:28px;
  color:#6b7280;font-size:12px;font-weight:600;user-select:none}

.qbd-modal-backdrop{position:fixed;inset:0;z-index:200;background:rgba(15,23,42,0.35);
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}
.qbd-modal-card{width:100%;max-width:640px;max-height:90vh;background:#ffffff;
  border:1px solid #e5e7eb;border-radius:18px;
  box-shadow:0 20px 48px rgba(0,0,0,0.16);display:flex;flex-direction:column;overflow:hidden}
.qbd-modal-card--sm{max-width:440px}
.qbd-modal-header{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  border-bottom:1px solid rgba(134,239,172,0.45);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.qbd-modal-header h2{color:#ffffff;font-size:14.5px;font-weight:600}
.qbd-modal-sub{font-size:11px;color:#effbe0;display:inline-block;margin-top:1px}
.qbd-modal-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);
  background:rgba(255,255,255,0.2);color:#ffffff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.qbd-modal-close:hover{background:rgba(255,255,255,0.34)}
.qbd-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:#ffffff}
.qbd-modal-footer{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding-top:12px;margin-top:2px;border-top:1px solid #e5e7eb}
.qbd-btn-cancel{height:29px;padding:0 12px;border:1px solid #d1d5db;border-radius:999px;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;white-space:nowrap}
.qbd-btn-cancel:hover{background:#f9fafb}
.qbd-modal-body .qbd-field input:not(:focus),.qbd-modal-body .qbd-field select:not(:focus){background-color:#ffffff;border-color:#d1d5db}
.qbd-modal-body .qbd-error{margin:0}

/* Professional View Modal layout */
.qbd-detail-summary{display:flex;flex-direction:column;gap:10px;padding:14px;
  border:1px solid #e2e8f0;border-radius:14px;background:#f8fafc}
.qbd-detail-meta-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.qbd-meta-chip{background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;
  display:flex;flex-direction:column;align-items:flex-start;gap:5px}
.qbd-detail-question-card{background:#ffffff;border:1px solid #e2e8f0;border-left:3.5px solid #1e6c2e;
  border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}
.qbd-detail-box{padding:11px 13px;border:1px solid #e2e8f0;border-left:3px solid #2d8f40;
  border-radius:11px;background:#ffffff;display:flex;flex-direction:column;gap:4px;
  box-shadow:0 1px 3px rgba(15,23,42,0.03)}
.qbd-detail-label{font-size:10.5px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:0.02em}
.qbd-detail-value{font-size:12.5px;font-weight:600;color:#0f172a;word-break:break-word;line-height:1.4}
.qbd-admin-note-box{padding:10px 12px;border-radius:10px;background:#fffbeb;border:1px solid #fde68a;
  display:flex;flex-direction:column;gap:3px}

.qbd-status-backdrop{position:fixed;inset:0;z-index:500;display:flex;align-items:center;justify-content:center;
  padding:16px;background:rgba(15,23,42,0.34);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);
  animation:qbdBackdropFade 0.18s ease}
.qbd-status-modal{width:min(330px,calc(100vw - 32px));background:#ffffff;border-radius:16px;
  padding:22px 20px 18px;text-align:center;display:flex;flex-direction:column;align-items:center;
  box-shadow:0 20px 48px rgba(15,23,42,0.22);animation:qbdStatusPopIn 0.2s cubic-bezier(0.22,1,0.36,1)}
.qbd-status-icon-halo{width:74px;height:74px;border-radius:50%;background:#dcfce7;
  box-shadow:0 0 0 10px rgba(30,108,46,0.08);display:flex;align-items:center;justify-content:center;margin-bottom:14px}
.qbd-status-icon{width:46px;height:46px;border-radius:50%;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 55%, #134b1e 100%);
  color:#ffffff;font-size:22px;font-weight:700;display:flex;align-items:center;justify-content:center;
  box-shadow:0 8px 18px rgba(30,108,46,0.32)}
.qbd-status-modal.is-error .qbd-status-icon-halo{background:#fee2e2;box-shadow:0 0 0 10px rgba(220,38,38,0.08)}
.qbd-status-modal.is-error .qbd-status-icon{background:linear-gradient(180deg, #ef4444 0%, #dc2626 100%);
  box-shadow:0 8px 18px rgba(220,38,38,0.3)}
.qbd-status-title{margin:0 0 6px;font-size:16.5px;font-weight:700;color:#112b14;line-height:1.25}
.qbd-status-message{margin:0 0 16px;font-size:12px;line-height:1.45;color:#4b6b4f;max-width:270px}
.qbd-status-close-btn{width:100%;height:36px;border-radius:8px;border:none;background:#f3f4f6;
  color:#1f4d26;font-size:12.5px;font-weight:600;cursor:pointer;transition:background 0.16s ease, color 0.16s ease}
.qbd-status-close-btn:hover{background:#dcfce7;color:#112b14}

@keyframes qbdBackdropFade{from{opacity:0}to{opacity:1}}
@keyframes qbdStatusPopIn{from{opacity:0;transform:translateY(8px) scale(0.95)}to{opacity:1;transform:translateY(0) scale(1)}}

@media (max-width:760px){
  .qbd-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qbd-shell,.qbd-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qbd-left-rail{width:100%;height:auto;padding:10px 12px 0}
  .qbd-main{height:auto;padding:12px 12px}
  .qbd-pill-bar{border-radius:16px}
  .qbd-fields-grid,.qbd-detail-meta-grid{grid-template-columns:1fr}
  .qbd-modal-footer{flex-direction:column-reverse}
}
`;