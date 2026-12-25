// File: src/pages/HumanResource.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import HumanResourceTopHeader, { HR_COMPANIES } from '../components/HumanResourceTopHeader';

const NAV_ROUTES = {
  dashboard: '/dashboard',
  environment: '/environment/biodiversity-performance?type=tree-planting',
  hr: '/hr',
  marketing: '/marketing',
  procurement: '/procurement',
  travel: '/travel'
};

const PROVINCES = [
  'Western',
  'Central',
  'Southern',
  'Eastern',
  'Uva',
  'Sabaragamuwa',
  'Northern',
  'North Central',
  'North Western'
];

const EMPLOYEE_TYPES = ['Exit Employee', 'New Employee'];

const DESIGNATION_OPTIONS = [
  'Managerial',
  'Executive and junior executive',
  'All other'
];

const COUNTRY_OPTIONS = ['Local', 'Oversee'];

const EMPLOYMENT_CATEGORIES = [
  'Assistant Manager and Above',
  'Executive And Above',
  'Clerical and Supervisor',
  'Intern'
];

const THIRD_PARTY_GROUPS = [
  'Janitorial teams',
  'Subcontractors',
  'Security personnel'
];

const CUSTOMER_SUB_TABS = [
  { id: 'retention', label: 'Customer Retention' },
  { id: 'satisfaction', label: 'Customer Satisfaction' },
  { id: 'product-labelling', label: 'Product and Service Information & Labelling' },
  { id: 'marketing-compliance', label: 'Marketing Communications Compliance' }
];

const EMPTY_EMP_FORM = {
  province: 'Western',
  permMale: '',
  permFemale: '',
  contMale: '',
  contFemale: ''
};

const EMPTY_EMPLOYMENT_FORM = {
  employeeType: 'New Employee',
  designation: 'Managerial',
  country: 'Local',
  region: 'Western',
  below30Male: '',
  below30Female: '',
  mid30_50Male: '',
  mid30_50Female: '',
  above50Male: '',
  above50Female: ''
};

const EMPTY_OHS_FORM = {
  empFatalities: '',
  empHighConsequence: '',
  empReportableInjuries: '',
  empNearMisses: '',
  empIllHealth: '',
  empHoursWorkedOt: '',
  empFatalityRate: '',
  empHcInjuryRate: '',
  empRecordableRate: '',
  nonEmpFatalities: '',
  nonEmpHighConsequence: '',
  nonEmpReportableInjuries: '',
  nonEmpNearMisses: '',
  nonEmpIllHealth: '',
  nonEmpHoursWorkedOt: '',
  nonEmpFatalityRate: '',
  nonEmpHcInjuryRate: '',
  nonEmpRecordableRate: '',
  fatalityDate: '',
  fatalityLocation: '',
  fatalityDescription: '',
  fatalityCapa: '',
  hcInjuryDate: '',
  hcInjuryLocation: '',
  hcInjuryLostWorkdays: '',
  hcInjuryDescription: '',
  hcInjuryType: '',
  hcInjuryCapa: '',
  repInjuryDate: '',
  repInjuryLocation: '',
  repInjuryLostWorkdays: '',
  repInjuryDescription: '',
  repInjuryType: '',
  repInjuryCapa: '',
  nearMissDate: '',
  nearMissLocation: '',
  nearMissDescription: '',
  nearMissPreventive: ''
};

const EMPTY_TRAINING_FORM = {
  employmentCategory: EMPLOYMENT_CATEGORIES[0],
  trainingType: 'Internal',
  maleCount: '',
  maleHours: '',
  femaleCount: '',
  femaleHours: '',
  investmentLkr: '',
  thirdPartyConducted: 'No',
  providerGroup: THIRD_PARTY_GROUPS[0],
  securityParticipants: '',
  securityHours: ''
};

const EMPTY_COMMUNITY_FORM = {
  csrInvestmentLkr: '',
  beneficiaries: '',
  volunteerHours: '',
  activityName: ''
};

const EMPTY_GRIEVANCE_FORM = {
  grievanceCount: '',
  items: []
};

const EMPTY_GRIEVANCE_ITEM = {
  projectSite: '',
  grievanceDesc: '',
  grievanceAction: ''
};

const MAX_GRIEVANCES_PER_ENTRY = 100;

const EMPTY_COMP_FORM = {
  totalCompensationLkr: '',
  totalRevenueLkr: '',
  compensationPctRevenue: '',
  revenuePerEmployee: '',
  totalProfitLkr: '',
  profitPerEmployee: '',
  employeeCount: ''
};

const EMPTY_PROC_FORM = {
  localNew: '',
  localExisting: '',
  overseasNew: '',
  overseasExisting: ''
};

const SUPPLIER_TITLES = ['Small Scale Suppliers', 'Large Scale Suppliers', 'Sub Contractors', 'B2B suppliers', 'Others'];

const EMPTY_EXP_FORM = {
  type: 'Local',
  title: SUPPLIER_TITLES[0],
  count: '',
  payments: ''
};

const SCREENING_SECTIONS = [
  {
    title: 'Supplier Environmental Assessment',
    gri: 'GRI 308-1, 308-2',
    fields: [
      { key: 'envScreened', label: 'Percentage of new suppliers that were screened using environmental criteria.', type: 'percent' },
      { key: 'envAssessed', label: 'Number of suppliers assessed for environmental impacts', type: 'count' },
      { key: 'envIdentified', label: 'Number of suppliers identified as having significant actual and potential negative environmental impacts', type: 'count' },
      { key: 'envImpacts', label: 'Significant actual and potential negative environmental impacts identified in the supply chain', type: 'text' },
      { key: 'envImproved', label: 'Percentage of suppliers identified as having significant actual and potential negative environmental impacts with which improvements were agreed upon because of the assessment', type: 'percent' },
      { key: 'envTerminated', label: 'Percentage of suppliers identified as having significant actual and potential negative environmental impacts with which relationships were terminated because of assessment', type: 'percent' },
      { key: 'envWhy', label: 'Why were those relationships terminated? (environmental)', type: 'text' }
    ]
  },
  {
    title: 'Supplier Social Assessment',
    gri: 'GRI 414-1, 414-2',
    fields: [
      { key: 'socScreened', label: 'Percentage of new suppliers that were screened using social criteria.', type: 'percent' },
      { key: 'socAssessed', label: 'Number of suppliers assessed for social impacts', type: 'count' },
      { key: 'socIdentified', label: 'Number of suppliers identified as having significant actual and potential negative social impacts', type: 'count' },
      { key: 'socImpacts', label: 'Significant actual and potential negative social impacts identified in the supply chain', type: 'text' },
      { key: 'socImproved', label: 'Percentage of suppliers identified as having significant actual and potential negative social impacts with which improvements were agreed upon because of the assessment', type: 'percent' },
      { key: 'socTerminated', label: 'Percentage of suppliers identified as having significant actual and potential negative social impacts with which relationships were terminated because of assessment', type: 'percent' },
      { key: 'socWhy', label: 'Why were those relationships terminated? (social)', type: 'text' }
    ]
  }
];

const EMPTY_CUSTOMER_FORM = {
  activeCustomersStart: '',
  newCustomersAcquired: '',
  activeCustomersEnd: '',
  avgSatisfactionScorePct: '',
  surveysConducted: '',
  complaintsReceived: '',
  complaintsResolved: '',
  privacyDataBreaches: '',
  productLabelingFines: '',
  productLabelingWarnings: '',
  productLabelingVoluntary: '',
  productLabelingTotal: '',
  marketingFines: '',
  marketingWarnings: '',
  marketingVoluntary: '',
  marketingTotal: ''
};

const createEmptyCompanyStore = () => ({
  empRows: [],
  hireRows: [],
  ohsRows: [],
  trainRows: [],
  discriminationReported: 'No',
  commTab: 'engagement',
  procTab: 'profile',
  screening: {},
  expRows: [],
  commRows: [],
  localEmpFlag: 'No',
  localEmpFemale: '',
  localEmpMale: '',
  grievancesReceivedFlag: 'No',
  grievanceRows: [],
  compRows: [],
  procRows: [],
  custTab: 'retention',
  custRows: []
});

const toNum = (v) => {
  const n = parseFloat(v || '0');
  return Number.isNaN(n) || n < 0 ? 0 : n;
};

const calcRateStr = (count, hours) => {
  if (!hours || hours <= 0) return '0.00';
  return ((count * 200000) / hours).toFixed(2);
};

const calcCompPctStr = (compLkr, revLkr) => {
  if (!revLkr || revLkr <= 0) return '0.00';
  return ((compLkr / revLkr) * 100).toFixed(2);
};

const calcPerEmpStr = (amountLkr, empCount) => {
  if (!empCount || empCount <= 0) return '0.00';
  return (amountLkr / empCount).toFixed(2);
};

export default function HumanResource() {
  const navigate = useNavigate();
  const [navExpanded, setNavExpanded] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(HR_COMPANIES[0]);
  const [activeKey, setActiveKey] = useState('employees');

  const [storeByCompany, setStoreByCompany] = useState({});

  const currentStore = selectedCompany
    ? storeByCompany[selectedCompany] || createEmptyCompanyStore()
    : createEmptyCompanyStore();

  const updateCompanyStore = (updater) => {
    if (!selectedCompany) return;
    setStoreByCompany((prev) => {
      const base = prev[selectedCompany] || createEmptyCompanyStore();
      const next = typeof updater === 'function' ? updater(base) : { ...base, ...updater };
      return {
        ...prev,
        [selectedCompany]: next
      };
    });
  };

  const empRows = currentStore.empRows;
  const hireRows = currentStore.hireRows;
  const ohsRows = currentStore.ohsRows;
  const trainRows = currentStore.trainRows;
  const discriminationReported = currentStore.discriminationReported;
  const commTab = currentStore.commTab || 'engagement';
  const commRows = currentStore.commRows;
  const procTab = currentStore.procTab || 'profile';
  const screening = currentStore.screening || {};
  const expRows = currentStore.expRows || [];
  const sumExp = (field, type) =>
    expRows.filter((r) => !type || r.type === type).reduce((sum, r) => sum + r[field], 0);
  const totalExp = sumExp('payments');
  const localEmpFlag = currentStore.localEmpFlag || 'No';
  const localEmpFemale = currentStore.localEmpFemale || '';
  const localEmpMale = currentStore.localEmpMale || '';
  const grievancesReceivedFlag = currentStore.grievancesReceivedFlag || 'No';
  const grievanceRows = currentStore.grievanceRows || [];
  const compRows = currentStore.compRows;
  const procRows = currentStore.procRows;
  const custTab = currentStore.custTab || 'retention';
  const custRows = currentStore.custRows || [];

  // Modals, forms & View states
  const [empModalOpen, setEmpModalOpen] = useState(false);
  const [empForm, setEmpForm] = useState(EMPTY_EMP_FORM);
  const [empError, setEmpError] = useState('');
  const [viewedEmpRow, setViewedEmpRow] = useState(null);

  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [hireForm, setHireForm] = useState(EMPTY_EMPLOYMENT_FORM);
  const [hireError, setHireError] = useState('');
  const [viewedHireRow, setViewedHireRow] = useState(null);

  const [ohsModalOpen, setOhsModalOpen] = useState(false);
  const [ohsForm, setOhsForm] = useState(EMPTY_OHS_FORM);
  const [ohsError, setOhsError] = useState('');
  const [viewedOhsRow, setViewedOhsRow] = useState(null);

  const [trainModalOpen, setTrainModalOpen] = useState(false);
  const [trainForm, setTrainForm] = useState(EMPTY_TRAINING_FORM);
  const [trainError, setTrainError] = useState('');
  const [viewedTrainRow, setViewedTrainRow] = useState(null);

  const [commModalOpen, setCommModalOpen] = useState(false);
  const [commForm, setCommForm] = useState(EMPTY_COMMUNITY_FORM);
  const [commError, setCommError] = useState('');
  const [viewedCommRow, setViewedCommRow] = useState(null);
  const [viewedGrievanceRow, setViewedGrievanceRow] = useState(null);

  const [grievanceForm, setGrievanceForm] = useState(EMPTY_GRIEVANCE_FORM);
  const [grievanceError, setGrievanceError] = useState('');

  const [compModalOpen, setCompModalOpen] = useState(false);
  const [compForm, setCompForm] = useState(EMPTY_COMP_FORM);
  const [compError, setCompError] = useState('');
  const [viewedCompRowId, setViewedCompRowId] = useState(null);

  const [procModalOpen, setProcModalOpen] = useState(false);
  const [procForm, setProcForm] = useState(EMPTY_PROC_FORM);
  const [procPage, setProcPage] = useState(1);
  const [screenModalOpen, setScreenModalOpen] = useState(false);
  const [screenForm, setScreenForm] = useState({});
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [expForm, setExpForm] = useState(EMPTY_EXP_FORM);
  const [expError, setExpError] = useState('');
  const [procPageSize, setProcPageSize] = useState(5);
  const [procError, setProcError] = useState('');

  const [custModalOpen, setCustModalOpen] = useState(false);
  const [custForm, setCustForm] = useState(EMPTY_CUSTOMER_FORM);
  const [custError, setCustError] = useState('');
  const [viewedCustRow, setViewedCustRow] = useState(null);

  let user = { name: '', role: 'Admin' };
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

  const handleSelectTab = (tabId) => {
    const targetPath = NAV_ROUTES[tabId];
    if (targetPath) navigate(targetPath);
  };

  const handleSelectCompany = (companyName) => {
    setSelectedCompany(companyName);
    setActiveKey('employees');
  };

  // Handlers
  const addEmployeeRow = (e) => {
    e.preventDefault();
    const permM = toNum(empForm.permMale);
    const permF = toNum(empForm.permFemale);
    const contM = toNum(empForm.contMale);
    const contF = toNum(empForm.contFemale);
    const grandTotal = permM + permF + contM + contF;

    if (grandTotal <= 0) {
      setEmpError('Please enter at least one employee count.');
      return;
    }

    const newRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      province: empForm.province,
      permM,
      permF,
      contM,
      contF,
      grandTotal
    };

    updateCompanyStore((s) => ({ ...s, empRows: [newRow, ...s.empRows] }));
    setEmpForm(EMPTY_EMP_FORM);
    setEmpError('');
    setEmpModalOpen(false);
  };

  const handleCountryChange = (nextCountry) => {
    setHireForm((prev) => ({
      ...prev,
      country: nextCountry,
      region: nextCountry === 'Local' ? PROVINCES[0] : 'Oversee'
    }));
  };

  const addEmploymentRow = (e) => {
    e.preventDefault();
    const designation = hireForm.designation;
    if (!designation) {
      setHireError('Please select Designation.');
      return;
    }
    const b30M = toNum(hireForm.below30Male);
    const b30F = toNum(hireForm.below30Female);
    const m50M = toNum(hireForm.mid30_50Male);
    const m50F = toNum(hireForm.mid30_50Female);
    const a50M = toNum(hireForm.above50Male);
    const a50F = toNum(hireForm.above50Female);

    const newRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      employeeType: hireForm.employeeType,
      designation,
      country: hireForm.country,
      region: hireForm.country === 'Local' ? hireForm.region : 'Oversee',
      b30M,
      b30F,
      m50M,
      m50F,
      a50M,
      a50F,
      total: b30M + b30F + m50M + m50F + a50M + a50F
    };

    updateCompanyStore((s) => ({ ...s, hireRows: [newRow, ...s.hireRows] }));
    setHireForm(EMPTY_EMPLOYMENT_FORM);
    setHireError('');
    setHireModalOpen(false);
  };

  const updateOhsIndicator = (field, rawValue) => {
    if (ohsError) setOhsError('');
    setOhsForm((prev) => {
      const next = { ...prev, [field]: rawValue };

      const empHrs = toNum(next.empHoursWorkedOt);
      const empFat = toNum(next.empFatalities);
      const empHc = toNum(next.empHighConsequence);
      const empRep = toNum(next.empReportableInjuries);

      if (field === 'empFatalities' || field === 'empHoursWorkedOt') {
        next.empFatalityRate = empHrs > 0 ? calcRateStr(empFat, empHrs) : '';
      }
      if (field === 'empHighConsequence' || field === 'empHoursWorkedOt') {
        next.empHcInjuryRate = empHrs > 0 ? calcRateStr(empHc, empHrs) : '';
      }
      if (field === 'empReportableInjuries' || field === 'empHoursWorkedOt') {
        next.empRecordableRate = empHrs > 0 ? calcRateStr(empRep, empHrs) : '';
      }

      const nonEmpHrs = toNum(next.nonEmpHoursWorkedOt);
      const nonEmpFat = toNum(next.nonEmpFatalities);
      const nonEmpHc = toNum(next.nonEmpHighConsequence);
      const nonEmpRep = toNum(next.nonEmpReportableInjuries);

      if (field === 'nonEmpFatalities' || field === 'nonEmpHoursWorkedOt') {
        next.nonEmpFatalityRate = nonEmpHrs > 0 ? calcRateStr(nonEmpFat, nonEmpHrs) : '';
      }
      if (field === 'nonEmpHighConsequence' || field === 'nonEmpHoursWorkedOt') {
        next.nonEmpHcInjuryRate = nonEmpHrs > 0 ? calcRateStr(nonEmpHc, nonEmpHrs) : '';
      }
      if (field === 'nonEmpReportableInjuries' || field === 'nonEmpHoursWorkedOt') {
        next.nonEmpRecordableRate = nonEmpHrs > 0 ? calcRateStr(nonEmpRep, nonEmpHrs) : '';
      }

      return next;
    });
  };

  const totalFatalities = toNum(ohsForm.empFatalities) + toNum(ohsForm.nonEmpFatalities);
  const totalHighConsequence = toNum(ohsForm.empHighConsequence) + toNum(ohsForm.nonEmpHighConsequence);
  const totalReportableInjuries = toNum(ohsForm.empReportableInjuries) + toNum(ohsForm.nonEmpReportableInjuries);
  const totalNearMisses = toNum(ohsForm.empNearMisses) + toNum(ohsForm.nonEmpNearMisses);

  const showFatalityDetails = totalFatalities > 0;
  const showHcInjuryDetails = totalHighConsequence > 0;
  const showRepInjuryDetails = totalReportableInjuries > 0;
  const showNearMissDetails = totalNearMisses > 0;

  const addOhsRow = (e) => {
    e.preventDefault();

    const empFat = toNum(ohsForm.empFatalities);
    const empHc = toNum(ohsForm.empHighConsequence);
    const empRep = toNum(ohsForm.empReportableInjuries);
    const empNm = toNum(ohsForm.empNearMisses);
    const empIll = toNum(ohsForm.empIllHealth);
    const empHrs = toNum(ohsForm.empHoursWorkedOt);
    const empFatRate = ohsForm.empFatalityRate !== '' ? ohsForm.empFatalityRate : calcRateStr(empFat, empHrs);
    const empHcRate = ohsForm.empHcInjuryRate !== '' ? ohsForm.empHcInjuryRate : calcRateStr(empHc, empHrs);
    const empRecRate = ohsForm.empRecordableRate !== '' ? ohsForm.empRecordableRate : calcRateStr(empRep, empHrs);

    const nonEmpFat = toNum(ohsForm.nonEmpFatalities);
    const nonEmpHc = toNum(ohsForm.nonEmpHighConsequence);
    const nonEmpRep = toNum(ohsForm.nonEmpReportableInjuries);
    const nonEmpNm = toNum(ohsForm.nonEmpNearMisses);
    const nonEmpIll = toNum(ohsForm.nonEmpIllHealth);
    const nonEmpHrs = toNum(ohsForm.nonEmpHoursWorkedOt);
    const nonEmpFatRate = ohsForm.nonEmpFatalityRate !== '' ? ohsForm.nonEmpFatalityRate : calcRateStr(nonEmpFat, nonEmpHrs);
    const nonEmpHcRate = ohsForm.nonEmpHcInjuryRate !== '' ? ohsForm.nonEmpHcInjuryRate : calcRateStr(nonEmpHc, nonEmpHrs);
    const nonEmpRecRate = ohsForm.nonEmpRecordableRate !== '' ? ohsForm.nonEmpRecordableRate : calcRateStr(nonEmpRep, nonEmpHrs);

    const hasAnyInput =
      empFat + empHc + empRep + empNm + empIll + empHrs +
      nonEmpFat + nonEmpHc + nonEmpRep + nonEmpNm + nonEmpIll + nonEmpHrs > 0;

    if (!hasAnyInput) {
      setOhsError('Please enter at least one OHS indicator value.');
      return;
    }

    const sumFat = empFat + nonEmpFat;
    const sumHc = empHc + nonEmpHc;
    const sumRep = empRep + nonEmpRep;
    const sumNm = empNm + nonEmpNm;
    const sumIll = empIll + nonEmpIll;
    const sumHrs = empHrs + nonEmpHrs;

    const newRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      emp: {
        fatalities: empFat,
        highConsequence: empHc,
        reportableInjuries: empRep,
        nearMisses: empNm,
        illHealth: empIll,
        hoursWorkedOt: empHrs,
        fatalityRate: empFatRate || '0.00',
        hcInjuryRate: empHcRate || '0.00',
        recordableRate: empRecRate || '0.00'
      },
      nonEmp: {
        fatalities: nonEmpFat,
        highConsequence: nonEmpHc,
        reportableInjuries: nonEmpRep,
        nearMisses: nonEmpNm,
        illHealth: nonEmpIll,
        hoursWorkedOt: nonEmpHrs,
        fatalityRate: nonEmpFatRate || '0.00',
        hcInjuryRate: nonEmpHcRate || '0.00',
        recordableRate: nonEmpRecRate || '0.00'
      },
      fatalities: sumFat,
      highConsequenceInjuries: sumHc,
      reportableInjuries: sumRep,
      nearMisses: sumNm,
      illHealth: sumIll,
      hoursWorkedOt: sumHrs,
      fatalityDetails:
        sumFat > 0
          ? {
              date: ohsForm.fatalityDate.trim() || '—',
              location: ohsForm.fatalityLocation.trim() || '—',
              description: ohsForm.fatalityDescription.trim() || '—',
              capa: ohsForm.fatalityCapa.trim() || '—'
            }
          : null,
      hcInjuryDetails:
        sumHc > 0
          ? {
              date: ohsForm.hcInjuryDate.trim() || '—',
              location: ohsForm.hcInjuryLocation.trim() || '—',
              lostWorkdays: ohsForm.hcInjuryLostWorkdays.trim() || '—',
              description: ohsForm.hcInjuryDescription.trim() || '—',
              type: ohsForm.hcInjuryType.trim() || '—',
              capa: ohsForm.hcInjuryCapa.trim() || '—'
            }
          : null,
      repInjuryDetails:
        sumRep > 0
          ? {
              date: ohsForm.repInjuryDate.trim() || '—',
              location: ohsForm.repInjuryLocation.trim() || '—',
              lostWorkdays: ohsForm.repInjuryLostWorkdays.trim() || '—',
              description: ohsForm.repInjuryDescription.trim() || '—',
              type: ohsForm.repInjuryType.trim() || '—',
              capa: ohsForm.repInjuryCapa.trim() || '—'
            }
          : null,
      nearMissDetails:
        sumNm > 0
          ? {
              date: ohsForm.nearMissDate.trim() || '—',
              location: ohsForm.nearMissLocation.trim() || '—',
              description: ohsForm.nearMissDescription.trim() || '—',
              preventive: ohsForm.nearMissPreventive.trim() || '—'
            }
          : null
    };

    updateCompanyStore((s) => ({ ...s, ohsRows: [newRow, ...s.ohsRows] }));
    setOhsForm(EMPTY_OHS_FORM);
    setOhsError('');
    setOhsModalOpen(false);
  };

  const addTrainingRow = (e) => {
    e.preventDefault();
    const employmentCategory = trainForm.employmentCategory;
    if (!employmentCategory) {
      setTrainError('Please select Employment Category.');
      return;
    }
    const maleCount = toNum(trainForm.maleCount);
    const maleHours = toNum(trainForm.maleHours);
    const femaleCount = toNum(trainForm.femaleCount);
    const femaleHours = toNum(trainForm.femaleHours);
    const isThirdPartyYes = trainForm.thirdPartyConducted === 'Yes';

    const newRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      employmentCategory,
      trainingType: trainForm.trainingType,
      maleCount,
      maleHours,
      femaleCount,
      femaleHours,
      totalHours: maleHours + femaleHours,
      investmentLkr: toNum(trainForm.investmentLkr),
      thirdPartyConducted: trainForm.thirdPartyConducted,
      providerGroup: isThirdPartyYes ? trainForm.providerGroup : '—',
      securityParticipants: isThirdPartyYes ? toNum(trainForm.securityParticipants) : '—',
      securityHours: isThirdPartyYes ? toNum(trainForm.securityHours) : '—'
    };

    updateCompanyStore((s) => ({ ...s, trainRows: [newRow, ...s.trainRows] }));
    setTrainForm(EMPTY_TRAINING_FORM);
    setTrainError('');
    setTrainModalOpen(false);
  };

  const addCommunityRow = (e) => {
    e.preventDefault();
    const csrInvestmentLkr = toNum(commForm.csrInvestmentLkr);
    const beneficiaries = toNum(commForm.beneficiaries);
    const volunteerHours = toNum(commForm.volunteerHours);
    const activityName = commForm.activityName.trim();

    if (csrInvestmentLkr <= 0 && beneficiaries <= 0 && volunteerHours <= 0 && !activityName) {
      setCommError('Please fill at least one CSR field.');
      return;
    }

    const newRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      csrInvestmentLkr,
      beneficiaries,
      volunteerHours,
      activityName: activityName || '—'
    };

    updateCompanyStore((s) => ({ ...s, commRows: [newRow, ...s.commRows] }));
    setCommForm(EMPTY_COMMUNITY_FORM);
    setCommError('');
    setCommModalOpen(false);
  };

  const grievanceFormCount = Math.min(
    Math.max(Math.floor(Number(grievanceForm.grievanceCount) || 0), 0),
    MAX_GRIEVANCES_PER_ENTRY
  );

  const updateGrievanceItem = (index, field, value) => {
    setGrievanceForm((p) => {
      const items = [...p.items];
      items[index] = { ...EMPTY_GRIEVANCE_ITEM, ...items[index], [field]: value };
      return { ...p, items };
    });
    if (grievanceError) setGrievanceError('');
  };

  const addGrievanceRow = (e) => {
    e.preventDefault();
    if (grievanceFormCount === 0) {
      setGrievanceError('Please enter the number of grievances.');
      return;
    }

    const newRows = [];
    for (let i = 0; i < grievanceFormCount; i += 1) {
      const item = { ...EMPTY_GRIEVANCE_ITEM, ...grievanceForm.items[i] };
      const projectSite = item.projectSite.trim();
      const grievanceDesc = item.grievanceDesc.trim();
      const grievanceAction = item.grievanceAction.trim();

      if (!projectSite && !grievanceDesc && !grievanceAction) {
        setGrievanceError(`Please enter details for Grievance ${i + 1}.`);
        return;
      }

      newRows.push({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        grievanceCount: 1,
        projectSite: projectSite || '—',
        grievanceDesc: grievanceDesc || '—',
        grievanceAction: grievanceAction || '—'
      });
    }

    updateCompanyStore((s) => ({
      ...s,
      grievanceRows: [...newRows, ...(s.grievanceRows || [])]
    }));
    setGrievanceForm(EMPTY_GRIEVANCE_FORM);
    setGrievanceError('');
  };

  const updateCompField = (field, rawValue) => {
    if (compError) setCompError('');
    setCompForm((prev) => {
      const next = { ...prev, [field]: rawValue };
      const compLkr = toNum(next.totalCompensationLkr);
      const revLkr = toNum(next.totalRevenueLkr);
      const profitLkr = toNum(next.totalProfitLkr);
      const empCnt = toNum(next.employeeCount);

      if (field === 'totalCompensationLkr' || field === 'totalRevenueLkr') {
        next.compensationPctRevenue = revLkr > 0 ? calcCompPctStr(compLkr, revLkr) : '';
      }
      if (field === 'totalRevenueLkr' || field === 'employeeCount') {
        next.revenuePerEmployee = empCnt > 0 ? calcPerEmpStr(revLkr, empCnt) : '';
      }
      if (field === 'totalProfitLkr' || field === 'employeeCount') {
        next.profitPerEmployee = empCnt > 0 ? calcPerEmpStr(profitLkr, empCnt) : '';
      }
      return next;
    });
  };

  const addCompRow = (e) => {
    e.preventDefault();
    const totalCompensationLkr = toNum(compForm.totalCompensationLkr);
    const totalRevenueLkr = toNum(compForm.totalRevenueLkr);
    const totalProfitLkr = toNum(compForm.totalProfitLkr);
    const employeeCount = toNum(compForm.employeeCount);

    const compPctStr =
      compForm.compensationPctRevenue !== ''
        ? compForm.compensationPctRevenue
        : calcCompPctStr(totalCompensationLkr, totalRevenueLkr);
    const revPerEmpStr =
      compForm.revenuePerEmployee !== ''
        ? compForm.revenuePerEmployee
        : calcPerEmpStr(totalRevenueLkr, employeeCount);
    const profitPerEmpStr =
      compForm.profitPerEmployee !== ''
        ? compForm.profitPerEmployee
        : calcPerEmpStr(totalProfitLkr, employeeCount);

    const hasAnyInput =
      totalCompensationLkr +
        totalRevenueLkr +
        totalProfitLkr +
        employeeCount +
        toNum(compPctStr) +
        toNum(revPerEmpStr) +
        toNum(profitPerEmpStr) >
      0;

    if (!hasAnyInput) {
      setCompError('Please enter at least one compensation or financial field.');
      return;
    }

    const newRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      totalCompensationLkr,
      totalRevenueLkr,
      compensationPctRevenue: compPctStr || '0.00',
      revenuePerEmployee: revPerEmpStr || '0.00',
      totalProfitLkr,
      profitPerEmployee: profitPerEmpStr || '0.00',
      employeeCount
    };

    updateCompanyStore((s) => ({ ...s, compRows: [newRow, ...s.compRows] }));
    setCompForm(EMPTY_COMP_FORM);
    setCompError('');
    setCompModalOpen(false);
  };

  const updateSavedCompRow = (rowId, field, rawValue) => {
    updateCompanyStore((s) => ({
      ...s,
      compRows: s.compRows.map((row) => {
        if (row.id !== rowId) return row;
        const nextRow = { ...row, [field]: rawValue };
        if (field === 'totalCompensationLkr' || field === 'totalRevenueLkr') {
          nextRow.totalCompensationLkr = toNum(nextRow.totalCompensationLkr);
          nextRow.totalRevenueLkr = toNum(nextRow.totalRevenueLkr);
          nextRow.compensationPctRevenue = calcCompPctStr(
            nextRow.totalCompensationLkr,
            nextRow.totalRevenueLkr
          );
        }
        if (field === 'totalRevenueLkr' || field === 'employeeCount') {
          nextRow.totalRevenueLkr = toNum(nextRow.totalRevenueLkr);
          nextRow.employeeCount = toNum(nextRow.employeeCount);
          nextRow.revenuePerEmployee = calcPerEmpStr(
            nextRow.totalRevenueLkr,
            nextRow.employeeCount
          );
        }
        if (field === 'totalProfitLkr' || field === 'employeeCount') {
          nextRow.totalProfitLkr = toNum(nextRow.totalProfitLkr);
          nextRow.employeeCount = toNum(nextRow.employeeCount);
          nextRow.profitPerEmployee = calcPerEmpStr(
            nextRow.totalProfitLkr,
            nextRow.employeeCount
          );
        }
        return nextRow;
      })
    }));
  };

  const addProcRow = (e) => {
    e.preventDefault();
    const newRows = [
      ['local', 'Local'],
      ['overseas', 'Overseas']
    ]
      .map(([prefix, supplierType]) => {
        const newCount = toNum(procForm[`${prefix}New`]);
        const existingCount = toNum(procForm[`${prefix}Existing`]);
        return {
          id: `${Date.now()}-${prefix}-${Math.random().toString(36).slice(2, 7)}`,
          supplierType,
          newCount,
          existingCount,
          supplierCount: newCount + existingCount
        };
      })
      .filter((row) => row.supplierCount > 0);

    if (newRows.length === 0) {
      setProcError('Please enter Local or Overseas suppliers.');
      return;
    }

    updateCompanyStore((s) => ({ ...s, procRows: [...newRows, ...s.procRows] }));
    setProcPage(1);
    setProcForm(EMPTY_PROC_FORM);
    setProcError('');
    setProcModalOpen(false);
  };

  const addExpRow = (e) => {
    e.preventDefault();
    const count = toNum(expForm.count);
    const payments = toNum(expForm.payments);
    if (count <= 0 && payments <= 0) {
      setExpError('Please enter Number of Suppliers or Payments (LKR).');
      return;
    }
    const newRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: expForm.type,
      title: expForm.title,
      count,
      payments
    };
    updateCompanyStore((s) => ({ ...s, expRows: [newRow, ...(s.expRows || [])] }));
    setExpForm(EMPTY_EXP_FORM);
    setExpError('');
    setExpModalOpen(false);
  };

  const activeCustTabMeta =
    CUSTOMER_SUB_TABS.find((t) => t.id === custTab) || CUSTOMER_SUB_TABS[0];

  const addCustomerRow = (e) => {
    e.preventDefault();

    let hasValue = false;
    if (custTab === 'retention') {
      hasValue =
        custForm.activeCustomersStart !== '' ||
        custForm.newCustomersAcquired !== '' ||
        custForm.activeCustomersEnd !== '';
    } else if (custTab === 'satisfaction') {
      hasValue =
        custForm.avgSatisfactionScorePct !== '' ||
        custForm.surveysConducted !== '' ||
        custForm.complaintsReceived !== '' ||
        custForm.complaintsResolved !== '' ||
        custForm.privacyDataBreaches !== '';
    } else if (custTab === 'product-labelling') {
      hasValue =
        custForm.productLabelingFines !== '' ||
        custForm.productLabelingWarnings !== '' ||
        custForm.productLabelingVoluntary !== '' ||
        custForm.productLabelingTotal !== '';
    } else if (custTab === 'marketing-compliance') {
      hasValue =
        custForm.marketingFines !== '' ||
        custForm.marketingWarnings !== '' ||
        custForm.marketingVoluntary !== '' ||
        custForm.marketingTotal !== '';
    }

    if (!hasValue) {
      setCustError(`Please enter at least one value under ${activeCustTabMeta.label}.`);
      return;
    }

    const newRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sectionId: custTab,
      sectionLabel: activeCustTabMeta.label,
      activeCustomersStart: toNum(custForm.activeCustomersStart),
      newCustomersAcquired: toNum(custForm.newCustomersAcquired),
      activeCustomersEnd: toNum(custForm.activeCustomersEnd),
      avgSatisfactionScorePct: toNum(custForm.avgSatisfactionScorePct),
      surveysConducted: toNum(custForm.surveysConducted),
      complaintsReceived: toNum(custForm.complaintsReceived),
      complaintsResolved: toNum(custForm.complaintsResolved),
      privacyDataBreaches: toNum(custForm.privacyDataBreaches),
      productLabelingFines: toNum(custForm.productLabelingFines),
      productLabelingWarnings: toNum(custForm.productLabelingWarnings),
      productLabelingVoluntary: toNum(custForm.productLabelingVoluntary),
      productLabelingTotal: toNum(custForm.productLabelingTotal),
      marketingFines: toNum(custForm.marketingFines),
      marketingWarnings: toNum(custForm.marketingWarnings),
      marketingVoluntary: toNum(custForm.marketingVoluntary),
      marketingTotal: toNum(custForm.marketingTotal)
    };

    updateCompanyStore((s) => ({
      ...s,
      custRows: [newRow, ...(s.custRows || [])]
    }));
    setCustForm(EMPTY_CUSTOMER_FORM);
    setCustError('');
    setCustModalOpen(false);
  };

  const visibleCustRows = custRows.filter((r) => r.sectionId === custTab);
  const viewedCompRow = compRows.find((r) => r.id === viewedCompRowId) || null;
  const viewedCompIndex = viewedCompRow
    ? compRows.findIndex((r) => r.id === viewedCompRow.id) + 1
    : 0;

  const totalOhsHours = ohsRows.reduce((s, r) => s + r.hoursWorkedOt, 0);
  const totalSuppliers = procRows.reduce((s, r) => s + r.supplierCount, 0);

  return (
    <div className="qhr-root">
      <style>{css}</style>

      <div className={`qhr-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qhr-left-rail">
          <Navbar
            activeTab="hr"
            onSelectTab={handleSelectTab}
            expanded={navExpanded}
            onSetExpanded={setNavExpanded}
            userName={user.name}
            userRole={user.role}
            onLogout={logout}
          />
        </div>

        <main className="qhr-main">
          <HumanResourceTopHeader
            activeKey={activeKey}
            onSelectKey={setActiveKey}
            selectedCompany={selectedCompany}
            onSelectCompany={handleSelectCompany}
            companies={HR_COMPANIES}
          />

          {/* 1. EMPLOYEES (GRI 2-7) — Main summary in table, Male/Female breakdown in View */}
          {activeKey === 'employees' && (
            <section className="qhr-card" aria-label="Employees">
              <div className="qhr-card-head">
                <div>
                  <h2 className="qhr-section-heading">
                    Employees <span className="qhr-gri-tag">GRI 2-7</span>
                    {selectedCompany && <span className="qhr-company-tag">{selectedCompany}</span>}
                  </h2>
                  <p className="qhr-section-desc">Permanent &amp; contract workforce summary by province (click View for gender split)</p>
                </div>
                <div className="qhr-head-right">
                  <span className="qhr-total-pill">
                    Grand Total: <strong>{empRows.reduce((s, r) => s + r.grandTotal, 0)}</strong>
                  </span>
                  <button
                    type="button"
                    className="qhr-btn-primary"
                    onClick={() => {
                      setEmpError('');
                      setEmpModalOpen(true);
                    }}
                  >
                    + Add Entry
                  </button>
                </div>
              </div>

              <div className="qhr-table-wrap">
                <table className="qhr-table">
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Province</th>
                      <th>Permanent</th>
                      <th>Contract</th>
                      <th>Grand Total</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {empRows.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="qhr-empty">
                          No entries added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                        </td>
                      </tr>
                    ) : (
                      empRows.map((row, i) => {
                        const permTotal = row.permM + row.permF;
                        const contTotal = row.contM + row.contF;
                        return (
                          <tr key={row.id}>
                            <td><span className="qhr-row-num">{i + 1}</span></td>
                            <td><strong>{row.province}</strong></td>
                            <td>{permTotal}</td>
                            <td>{contTotal}</td>
                            <td><strong>{row.grandTotal}</strong></td>
                            <td>
                              <div className="qhr-action-group">
                                <button
                                  type="button"
                                  className="qhr-btn-view"
                                  onClick={() => setViewedEmpRow({ ...row, index: i + 1 })}
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  className="qhr-btn-remove"
                                  onClick={() =>
                                    updateCompanyStore((s) => ({
                                      ...s,
                                      empRows: s.empRows.filter((x) => x.id !== row.id)
                                    }))
                                  }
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
            </section>
          )}

          {/* 2. EMPLOYMENT (GRI 401 / 401-3) — Core summary in table, Age/Gender & Country in View */}
          {activeKey === 'employment' && (
            <section className="qhr-card" aria-label="Employment">
              <div className="qhr-card-head">
                <div>
                  <h2 className="qhr-section-heading">
                    Employment <span className="qhr-gri-tag">GRI 401</span>
                    {selectedCompany && <span className="qhr-company-tag">{selectedCompany}</span>}
                  </h2>
                  <p className="qhr-section-desc">
                    New employee hires &amp; turnover summary (click View for age bracket &amp; gender details)
                  </p>
                </div>
                <div className="qhr-head-right">
                  <span className="qhr-total-pill">
                    Total Headcount: <strong>{hireRows.reduce((s, r) => s + r.total, 0)}</strong>
                  </span>
                  <button
                    type="button"
                    className="qhr-btn-primary"
                    onClick={() => {
                      setHireError('');
                      setHireModalOpen(true);
                    }}
                  >
                    + Add Entry
                  </button>
                </div>
              </div>

              <div className="qhr-table-wrap">
                <table className="qhr-table">
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Employee Type</th>
                      <th>Designation</th>
                      <th>Region</th>
                      <th>Total</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hireRows.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="qhr-empty">
                          No entries added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                        </td>
                      </tr>
                    ) : (
                      hireRows.map((row, i) => (
                        <tr key={row.id}>
                          <td><span className="qhr-row-num">{i + 1}</span></td>
                          <td><span className="qhr-cat-badge">{row.employeeType}</span></td>
                          <td><strong>{row.designation}</strong></td>
                          <td>{row.region}</td>
                          <td><strong>{row.total}</strong></td>
                          <td>
                            <div className="qhr-action-group">
                              <button
                                type="button"
                                className="qhr-btn-view"
                                onClick={() => setViewedHireRow({ ...row, index: i + 1 })}
                              >
                                View
                              </button>
                              <button
                                type="button"
                                className="qhr-btn-remove"
                                onClick={() =>
                                  updateCompanyStore((s) => ({
                                    ...s,
                                    hireRows: s.hireRows.filter((x) => x.id !== row.id)
                                  }))
                                }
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
            </section>
          )}

          {/* 3. OCCUPATIONAL HEALTH AND SAFETY (GRI 403) */}
          {activeKey === 'ohs' && (
            <section className="qhr-card" aria-label="Occupational Health and Safety GRI 403">
              <div className="qhr-card-head">
                <div>
                  <h2 className="qhr-section-heading">
                    Occupational Health and Safety <span className="qhr-gri-tag">GRI 403</span>
                    {selectedCompany && <span className="qhr-company-tag">{selectedCompany}</span>}
                  </h2>
                  <p className="qhr-section-desc">
                    OHS indicators summary (click View for Employees vs Non-Employees breakdown &amp; incident details)
                  </p>
                </div>
                <div className="qhr-head-right">
                  <span className="qhr-total-pill">
                    Total Hours (With OT): <strong>{totalOhsHours.toLocaleString()}</strong>
                  </span>
                  <button
                    type="button"
                    className="qhr-btn-primary"
                    onClick={() => {
                      setOhsError('');
                      setOhsModalOpen(true);
                    }}
                  >
                    + Add Entry
                  </button>
                </div>
              </div>

              <div className="qhr-table-wrap">
                <table className="qhr-table">
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Fatalities</th>
                      <th>High-Consequence Injuries</th>
                      <th>Reportable Injuries</th>
                      <th>Near Misses</th>
                      <th>Ill Health</th>
                      <th>Hours Worked (With OT)</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ohsRows.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="qhr-empty">
                          No entries added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                        </td>
                      </tr>
                    ) : (
                      ohsRows.map((row, i) => (
                        <tr key={row.id}>
                          <td><span className="qhr-row-num">{i + 1}</span></td>
                          <td>{row.fatalities}</td>
                          <td>{row.highConsequenceInjuries}</td>
                          <td>{row.reportableInjuries}</td>
                          <td>{row.nearMisses}</td>
                          <td>{row.illHealth}</td>
                          <td><strong>{row.hoursWorkedOt.toLocaleString()}</strong></td>
                          <td>
                            <div className="qhr-action-group">
                              <button
                                type="button"
                                className="qhr-btn-view"
                                onClick={() => setViewedOhsRow({ ...row, index: i + 1 })}
                              >
                                View
                              </button>
                              <button
                                type="button"
                                className="qhr-btn-remove"
                                onClick={() =>
                                  updateCompanyStore((s) => ({
                                    ...s,
                                    ohsRows: s.ohsRows.filter((x) => x.id !== row.id)
                                  }))
                                }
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
            </section>
          )}

          {/* 4. TRAINING AND EDUCATION */}
          {activeKey === 'training' && (
            <section className="qhr-card" aria-label="Training and Education">
              <div className="qhr-card-head">
                <div>
                  <h2 className="qhr-section-heading">
                    Training and Education <span className="qhr-gri-tag">GRI 406</span>
                    {selectedCompany && <span className="qhr-company-tag">{selectedCompany}</span>}
                  </h2>
                  <p className="qhr-section-desc">
                    Training summary by category &amp; type (click View for gender breakdown &amp; third-party details)
                  </p>
                </div>
                <div className="qhr-head-right">
                  <label className="qhr-inline-select">
                    <span>Discrimination Reported:</span>
                    <select
                      value={discriminationReported}
                      onChange={(e) =>
                        updateCompanyStore((s) => ({
                          ...s,
                          discriminationReported: e.target.value
                        }))
                      }
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </label>
                  <span className="qhr-total-pill">
                    Total Hours: <strong>{trainRows.reduce((s, r) => s + r.totalHours, 0).toFixed(1)} hrs</strong>
                  </span>
                  <button
                    type="button"
                    className="qhr-btn-primary"
                    onClick={() => {
                      setTrainError('');
                      setTrainModalOpen(true);
                    }}
                  >
                    + Add Entry
                  </button>
                </div>
              </div>

              <div className="qhr-table-wrap">
                <table className="qhr-table">
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Employment Category</th>
                      <th>Training Type</th>
                      <th>Total Hours</th>
                      <th>Investment (Rs.)</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trainRows.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="qhr-empty">
                          No entries added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                        </td>
                      </tr>
                    ) : (
                      trainRows.map((row, i) => (
                        <tr key={row.id}>
                          <td><span className="qhr-row-num">{i + 1}</span></td>
                          <td><strong>{row.employmentCategory}</strong></td>
                          <td><span className="qhr-cat-badge">{row.trainingType}</span></td>
                          <td><strong>{row.totalHours.toFixed(1)}</strong></td>
                          <td>{row.investmentLkr.toLocaleString()}</td>
                          <td>
                            <div className="qhr-action-group">
                              <button
                                type="button"
                                className="qhr-btn-view"
                                onClick={() => setViewedTrainRow({ ...row, index: i + 1 })}
                              >
                                View
                              </button>
                              <button
                                type="button"
                                className="qhr-btn-remove"
                                onClick={() =>
                                  updateCompanyStore((s) => ({
                                    ...s,
                                    trainRows: s.trainRows.filter((x) => x.id !== row.id)
                                  }))
                                }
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
            </section>
          )}

          {/* 5. LOCAL COMMUNITIES (GRI 413) */}
          {activeKey === 'communities' && (
            <section className="qhr-card" aria-label="Local Communities GRI 413">
              <div className="qhr-card-head">
                <div>
                  <h2 className="qhr-section-heading">
                    Local Communities <span className="qhr-gri-tag">GRI 413</span>
                    {selectedCompany && <span className="qhr-company-tag">{selectedCompany}</span>}
                  </h2>
                  <p className="qhr-section-desc">
                    Community engagement CSR summary, local employment &amp; grievances (click View for full descriptions &amp; hours)
                  </p>
                </div>
                <div className="qhr-head-right">
                  {commTab === 'engagement' ? (
                    <>
                      <span className="qhr-total-pill">
                        CSR Total: <strong>LKR {commRows.reduce((s, r) => s + r.csrInvestmentLkr, 0).toLocaleString()}</strong>
                      </span>
                      <button
                        type="button"
                        className="qhr-btn-primary"
                        onClick={() => {
                          setCommError('');
                          setCommModalOpen(true);
                        }}
                      >
                        + Add Entry
                      </button>
                    </>
                  ) : commTab === 'employment' ? (
                    <span className="qhr-total-pill">
                      Total Opportunities: <strong>{localEmpFlag === 'Yes' ? Number(localEmpFemale) + Number(localEmpMale) : 0}</strong>
                    </span>
                  ) : (
                    <span className="qhr-total-pill">
                      Grievances Logged: <strong>{grievanceRows.reduce((s, r) => s + r.grievanceCount, 0)}</strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="qhr-subtab-strip" role="tablist" aria-label="Local Communities Sections">
                <button
                  type="button"
                  role="tab"
                  aria-selected={commTab === 'engagement'}
                  className={`qhr-subtab-btn ${commTab === 'engagement' ? 'is-active' : ''}`}
                  onClick={() => updateCompanyStore((s) => ({ ...s, commTab: 'engagement' }))}
                >
                  Community Engagement
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={commTab === 'employment'}
                  className={`qhr-subtab-btn ${commTab === 'employment' ? 'is-active' : ''}`}
                  onClick={() => updateCompanyStore((s) => ({ ...s, commTab: 'employment' }))}
                >
                  Local Employment Opportunities
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={commTab === 'grievances'}
                  className={`qhr-subtab-btn ${commTab === 'grievances' ? 'is-active' : ''}`}
                  onClick={() => updateCompanyStore((s) => ({ ...s, commTab: 'grievances' }))}
                >
                  Local Community Grievances
                </button>
              </div>

              {commTab === 'engagement' ? (
                <div className="qhr-table-wrap">
                  <table className="qhr-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>CSR Activity</th>
                        <th>CSR Investment (Rs.)</th>
                        <th>Beneficiaries</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commRows.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="qhr-empty">
                            No data available in table
                          </td>
                        </tr>
                      ) : (
                        commRows.map((row, i) => (
                          <tr key={row.id}>
                            <td><span className="qhr-row-num">{i + 1}</span></td>
                            <td><strong>{row.activityName}</strong></td>
                            <td><strong>{row.csrInvestmentLkr.toLocaleString()}</strong></td>
                            <td>{row.beneficiaries}</td>
                            <td>
                              <div className="qhr-action-group">
                                <button
                                  type="button"
                                  className="qhr-btn-view"
                                  onClick={() => setViewedCommRow({ ...row, index: i + 1 })}
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  className="qhr-btn-remove"
                                  onClick={() =>
                                    updateCompanyStore((s) => ({
                                      ...s,
                                      commRows: s.commRows.filter((x) => x.id !== row.id)
                                    }))
                                  }
                                >
                                  Remove
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                      <tr className="qhr-summary-row">
                        <td colSpan="2" className="qhr-summary-label">Total Beneficiaries</td>
                        <td />
                        <td><strong>{commRows.reduce((s, r) => s + r.beneficiaries, 0).toLocaleString()}</strong></td>
                        <td />
                      </tr>
                      <tr className="qhr-summary-row">
                        <td colSpan="2" className="qhr-summary-label">Total Investment (Rs.)</td>
                        <td><strong>{commRows.reduce((s, r) => s + r.csrInvestmentLkr, 0).toLocaleString()}</strong></td>
                        <td />
                        <td />
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : commTab === 'employment' ? (
                <div className="qhr-grievance-panel">
                  <div className="qhr-grievance-q-row">
                    <label htmlFor="local-emp-q" className="qhr-grievance-q-label">
                      Have any local employment, livelihood development or income-generating opportunities been provided to members of the local community during the reporting period?
                    </label>
                    <select
                      id="local-emp-q"
                      className="qhr-grievance-select"
                      value={localEmpFlag}
                      onChange={(e) => updateCompanyStore((s) => ({ ...s, localEmpFlag: e.target.value }))}
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>
                  {localEmpFlag === 'Yes' && (
                    <div className="qhr-sub-box">
                      <h3 className="qhr-sub-title">Local Employment and Income-Generating Opportunities</h3>
                      <div className="qhr-two-col">
                        <div className="qhr-field">
                          <label htmlFor="local-emp-female">Female</label>
                          <input
                            id="local-emp-female"
                            type="number"
                            min="0"
                            step="1"
                            placeholder="0"
                            value={localEmpFemale}
                            onChange={(e) => updateCompanyStore((s) => ({ ...s, localEmpFemale: e.target.value }))}
                          />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="local-emp-male">Male</label>
                          <input
                            id="local-emp-male"
                            type="number"
                            min="0"
                            step="1"
                            placeholder="0"
                            value={localEmpMale}
                            onChange={(e) => updateCompanyStore((s) => ({ ...s, localEmpMale: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="qhr-grievance-panel">
                  <div className="qhr-grievance-q-row">
                    <label htmlFor="comm-grievance-q" className="qhr-grievance-q-label">
                      Have any grievances or complaints been received from local communities during the reporting period?
                    </label>
                    <select
                      id="comm-grievance-q"
                      className="qhr-grievance-select"
                      value={grievancesReceivedFlag}
                      onChange={(e) => {
                        setGrievanceError('');
                        updateCompanyStore((s) => ({
                          ...s,
                          grievancesReceivedFlag: e.target.value
                        }));
                      }}
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>

                  {grievancesReceivedFlag === 'Yes' && (
                    <>
                      <form className="qhr-grievance-form" onSubmit={addGrievanceRow}>
                        <div className="qhr-field">
                          <label htmlFor="grv-count">How many grievances were received?</label>
                          <input
                            id="grv-count"
                            type="number"
                            min="0"
                            max={MAX_GRIEVANCES_PER_ENTRY}
                            step="1"
                            placeholder="Enter number of grievances"
                            value={grievanceForm.grievanceCount}
                            onChange={(e) => {
                              setGrievanceForm((p) => ({ ...p, grievanceCount: e.target.value }));
                              if (grievanceError) setGrievanceError('');
                            }}
                          />
                        </div>

                        {Array.from({ length: grievanceFormCount }, (_, index) => (
                          <div className="qhr-sub-box" key={index}>
                            <h3 className="qhr-sub-title">Grievance {index + 1}</h3>
                            <div className="qhr-field">
                              <label htmlFor={`grv-site-${index}`}>Project / Site Name</label>
                              <input
                                id={`grv-site-${index}`}
                                type="text"
                                placeholder="Enter project or site name"
                                value={grievanceForm.items[index]?.projectSite || ''}
                                onChange={(e) => updateGrievanceItem(index, 'projectSite', e.target.value)}
                              />
                            </div>
                            <div className="qhr-field">
                              <label htmlFor={`grv-desc-${index}`}>Description of Grievance</label>
                              <input
                                id={`grv-desc-${index}`}
                                type="text"
                                placeholder="Enter description of grievance"
                                value={grievanceForm.items[index]?.grievanceDesc || ''}
                                onChange={(e) => updateGrievanceItem(index, 'grievanceDesc', e.target.value)}
                              />
                            </div>
                            <div className="qhr-field">
                              <label htmlFor={`grv-action-${index}`}>Actions Taken to Address the Grievance</label>
                              <input
                                id={`grv-action-${index}`}
                                type="text"
                                placeholder="Enter actions taken to address the grievance"
                                value={grievanceForm.items[index]?.grievanceAction || ''}
                                onChange={(e) => updateGrievanceItem(index, 'grievanceAction', e.target.value)}
                              />
                            </div>
                          </div>
                        ))}

                        {grievanceError && <p className="qhr-error">{grievanceError}</p>}

                        <div className="qhr-grievance-submit-row">
                          <button type="submit" className="qhr-btn-primary">
                            {grievanceFormCount > 1 ? `+ Add ${grievanceFormCount} Grievances` : '+ Add Grievance'}
                          </button>
                        </div>
                      </form>

                      {grievanceRows.length > 0 && (
                        <div className="qhr-table-wrap">
                          <table className="qhr-table">
                            <thead>
                              <tr>
                                <th>No.</th>
                                <th>Project / Site Name</th>
                                <th>Description of Grievance</th>
                                <th>Actions Taken</th>
                                <th>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {grievanceRows.map((row, i) => (
                                <tr key={row.id}>
                                  <td><span className="qhr-row-num">{i + 1}</span></td>
                                  <td><strong>{row.projectSite}</strong></td>
                                  <td style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{row.grievanceDesc}</td>
                                  <td style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{row.grievanceAction}</td>
                                  <td>
                                    <div className="qhr-action-group">
                                      <button
                                        type="button"
                                        className="qhr-btn-view"
                                        onClick={() => setViewedGrievanceRow({ ...row, index: i + 1 })}
                                      >
                                        View
                                      </button>
                                      <button
                                        type="button"
                                        className="qhr-btn-remove"
                                        onClick={() =>
                                          updateCompanyStore((s) => ({
                                            ...s,
                                            grievanceRows: (s.grievanceRows || []).filter((x) => x.id !== row.id)
                                          }))
                                        }
                                      >
                                        Remove
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </section>
          )}

          {/* 6. EMPLOYEE COMPENSATION & FINANCIAL PERFORMANCE — Key figures in table, full breakdown in View */}
          {activeKey === 'compensation' && (
            <section className="qhr-card" aria-label="Employee Compensation & Financial Performance">
              <div className="qhr-card-head">
                <div>
                  <h2 className="qhr-section-heading">
                    Employee Compensation &amp; Financial Performance
                    {selectedCompany && <span className="qhr-company-tag">{selectedCompany}</span>}
                  </h2>
                  <p className="qhr-section-desc">
                    Key compensation &amp; revenue figures (click View for per-employee ratios, profit &amp; edits)
                  </p>
                </div>
                <div className="qhr-head-right">
                  <span className="qhr-total-pill">
                    Total Compensation: <strong>LKR {compRows.reduce((s, r) => s + toNum(r.totalCompensationLkr), 0).toLocaleString()}</strong>
                  </span>
                  <button
                    type="button"
                    className="qhr-btn-primary"
                    onClick={() => {
                      setCompError('');
                      setCompModalOpen(true);
                    }}
                  >
                    + Add Entry
                  </button>
                </div>
              </div>

              <div className="qhr-table-wrap">
                <table className="qhr-table">
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Total Compensation (LKR)</th>
                      <th>Total Revenue (LKR)</th>
                      <th>Employees</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compRows.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="qhr-empty">
                          No entries added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                        </td>
                      </tr>
                    ) : (
                      compRows.map((row, i) => (
                        <tr key={row.id}>
                          <td><span className="qhr-row-num">{i + 1}</span></td>
                          <td><strong>{toNum(row.totalCompensationLkr).toLocaleString()}</strong></td>
                          <td>{toNum(row.totalRevenueLkr).toLocaleString()}</td>
                          <td>{toNum(row.employeeCount)}</td>
                          <td>
                            <div className="qhr-action-group">
                              <button
                                type="button"
                                className="qhr-btn-view"
                                onClick={() => setViewedCompRowId(row.id)}
                              >
                                View
                              </button>
                              <button
                                type="button"
                                className="qhr-btn-remove"
                                onClick={() =>
                                  updateCompanyStore((s) => ({
                                    ...s,
                                    compRows: s.compRows.filter((x) => x.id !== row.id)
                                  }))
                                }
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
            </section>
          )}

          {/* 7. PROCUREMENT PRACTICE — Core summary in table, % shares & screening in View */}
          {activeKey === 'procurement' && (
            <section className="qhr-card" aria-label="Procurement Practice">
              <div className="qhr-card-head">
                <div>
                  <h2 className="qhr-section-heading">
                    Procurement Practice
                    {selectedCompany && <span className="qhr-company-tag">{selectedCompany}</span>}
                  </h2>
                  <p className="qhr-section-desc">
                    Supplier profile &amp; local / foreign procurement expenditure, screening &amp; assessment
                  </p>
                </div>
                <div className="qhr-head-right">
                  <span className="qhr-total-pill">
                    {procTab === 'profile' ? (
                      <>Total Number of Suppliers: <strong>{totalSuppliers}</strong></>
                    ) : procTab === 'screening' ? (
                      <>Answered: <strong>{SCREENING_SECTIONS.flatMap((x) => x.fields).filter((f) => screening[f.key]).length}</strong></>
                    ) : (
                      <>Payments: <strong>LKR {totalExp.toLocaleString()}</strong></>
                    )}
                  </span>
                  <button
                    type="button"
                    className="qhr-btn-primary"
                    onClick={() => {
                      if (procTab === 'screening') {
                        setScreenForm(screening);
                        setScreenModalOpen(true);
                        return;
                      }
                      if (procTab === 'expenditure') {
                        setExpError('');
                        setExpModalOpen(true);
                        return;
                      }
                      setProcError('');
                      setProcModalOpen(true);
                    }}
                  >
                    + Add Entry
                  </button>
                </div>
              </div>

              <div className="qhr-subtab-strip" role="tablist" aria-label="Procurement Practice Sections">
                <button
                  type="button"
                  role="tab"
                  aria-selected={procTab === 'profile'}
                  className={`qhr-subtab-btn ${procTab === 'profile' ? 'is-active' : ''}`}
                  onClick={() => updateCompanyStore((s) => ({ ...s, procTab: 'profile' }))}
                >
                  Profile of Suppliers
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={procTab === 'expenditure'}
                  className={`qhr-subtab-btn ${procTab === 'expenditure' ? 'is-active' : ''}`}
                  onClick={() => updateCompanyStore((s) => ({ ...s, procTab: 'expenditure' }))}
                >
                  Local and International Procurement Expenditure
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={procTab === 'screening'}
                  className={`qhr-subtab-btn ${procTab === 'screening' ? 'is-active' : ''}`}
                  onClick={() => updateCompanyStore((s) => ({ ...s, procTab: 'screening' }))}
                >
                  Supplier Screening and Assessment
                </button>
              </div>

              {procTab === 'profile' ? (
                (() => {
                  const pageCount = Math.max(Math.ceil(procRows.length / procPageSize), 1);
                  const page = Math.min(procPage, pageCount);
                  const start = (page - 1) * procPageSize;
                  const pageRows = procRows.slice(start, start + procPageSize);
                  const percent = (value, total) => (total > 0 ? ((value / total) * 100).toFixed(2) : '0.00');
                  return (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
                        <label className="qhr-inline-select">
                          <span>Show</span>
                          <select
                            value={procPageSize}
                            onChange={(e) => {
                              setProcPageSize(Number(e.target.value));
                              setProcPage(1);
                            }}
                          >
                            {[5, 10, 25].map((size) => (
                              <option key={size} value={size}>{size}</option>
                            ))}
                          </select>
                          <span>rows</span>
                        </label>
                      </div>
                      <div className="qhr-table-wrap">
                        <table className="qhr-table">
                          <thead>
                            <tr>
                              <th>No.</th>
                              <th>Local / Overseas</th>
                              <th>New Suppliers</th>
                              <th>Existing Suppliers</th>
                              <th>Number of Suppliers</th>
                              <th>% From Total no of Suppliers</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {procRows.length === 0 ? (
                              <tr>
                                <td colSpan="7" className="qhr-empty">
                                  No entries added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                                </td>
                              </tr>
                            ) : (
                              pageRows.map((row, i) => (
                                <tr key={row.id}>
                                  <td><span className="qhr-row-num">{start + i + 1}</span></td>
                                  <td>{row.supplierType}</td>
                                  <td>{row.newCount}</td>
                                  <td>{row.existingCount}</td>
                                  <td>{row.supplierCount}</td>
                                  <td>{percent(row.supplierCount, totalSuppliers)}</td>
                                  <td>
                                    <button
                                      type="button"
                                      className="qhr-btn-remove"
                                      onClick={() =>
                                        updateCompanyStore((s) => ({
                                          ...s,
                                          procRows: s.procRows.filter((x) => x.id !== row.id)
                                        }))
                                      }
                                    >
                                      Remove
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                            {procRows.length > 0 &&
                              [
                                ['Local', 'Total Local Suppliers'],
                                ['Overseas', 'Total Overseas Suppliers'],
                                ['', 'Total Suppliers']
                              ].map(([type, label]) => {
                                const rows = procRows.filter((r) => !type || r.supplierType === type);
                                const sumOf = (field) => rows.reduce((sum, r) => sum + (r[field] || 0), 0);
                                return (
                                  <tr className="qhr-summary-row" key={label}>
                                    <td colSpan="2" className="qhr-summary-label">{label}</td>
                                    <td>{sumOf('newCount')}</td>
                                    <td>{sumOf('existingCount')}</td>
                                    <td>{sumOf('supplierCount')}</td>
                                    <td>{percent(sumOf('supplierCount'), totalSuppliers)}</td>
                                    <td />
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 12, fontSize: 12 }}>
                        <span>
                          Showing {procRows.length === 0 ? 0 : start + 1}&ndash;{start + pageRows.length} of {procRows.length}
                        </span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="qhr-btn-cancel" disabled={page === 1} onClick={() => setProcPage(page - 1)}>Prev</button>
                          {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                            <button
                              type="button"
                              key={n}
                              className={n === page ? 'qhr-btn-primary' : 'qhr-btn-cancel'}
                              aria-current={n === page ? 'page' : undefined}
                              onClick={() => setProcPage(n)}
                            >
                              {n}
                            </button>
                          ))}
                          <button type="button" className="qhr-btn-cancel" disabled={page === pageCount} onClick={() => setProcPage(page + 1)}>Next</button>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : procTab === 'screening' ? (
                <div className="qhr-table-wrap">
                  <table className="qhr-table">
                    {SCREENING_SECTIONS.map((section) => (
                      <tbody key={section.title}>
                        <tr>
                          <th style={{ textAlign: 'left' }}>{section.title}</th>
                          <th>{section.gri}</th>
                        </tr>
                        {section.fields.map((field) => (
                          <tr key={field.key}>
                            <td style={{ textAlign: 'left', whiteSpace: 'normal' }}>{field.label}</td>
                            <td style={{ width: '30%', whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
                              <strong>{screening[field.key] ? `${screening[field.key]}${field.type === 'percent' ? '%' : ''}` : '—'}</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    ))}
                  </table>
                </div>
              ) : (
                (() => {
                  const money = (value) => value.toLocaleString(undefined, { minimumFractionDigits: 2 });
                  return (
                    <div className="qhr-table-wrap">
                      <table className="qhr-table">
                        <thead>
                          <tr>
                            <th>No.</th>
                            <th>Local / Foreign</th>
                            <th>Supplier Title</th>
                            <th>Number of Suppliers</th>
                            <th>Payments (LKR)</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {expRows.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="qhr-empty">No data available in table</td>
                            </tr>
                          ) : (
                            expRows.map((row, i) => (
                              <tr key={row.id}>
                                <td><span className="qhr-row-num">{i + 1}</span></td>
                                <td>{row.type}</td>
                                <td><strong>{row.title}</strong></td>
                                <td>{row.count}</td>
                                <td>{money(row.payments)}</td>
                                <td>
                                  <button
                                    type="button"
                                    className="qhr-btn-remove"
                                    onClick={() =>
                                      updateCompanyStore((s) => ({ ...s, expRows: s.expRows.filter((x) => x.id !== row.id) }))
                                    }
                                  >
                                    Remove
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                          {[
                            ['Local', 'Total Local Payments'],
                            ['Foreign', 'Total Foreign Payments'],
                            ['', 'Total Payments']
                          ].map(([type, label]) => (
                            <tr className="qhr-summary-row" key={label}>
                              <td colSpan="3" style={{ textAlign: 'right' }}>{label}</td>
                              <td>{sumExp('count', type)}</td>
                              <td>{money(sumExp('payments', type))}</td>
                              <td />
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()
              )}
            </section>
          )}

          {/* 8. CUSTOMER MANAGEMENT — Compact tables per sub-tab, full fields in View */}
          {activeKey === 'customer' && (
            <section className="qhr-card" aria-label="Customer Management">
              <div className="qhr-card-head">
                <div>
                  <h2 className="qhr-section-heading">
                    Customer Management
                    {selectedCompany && <span className="qhr-company-tag">{selectedCompany}</span>}
                  </h2>
                  <p className="qhr-section-desc">
                    Key customer metrics per section (click View for full details)
                  </p>
                </div>
                <div className="qhr-head-right">
                  <span className="qhr-total-pill">
                    Records: <strong>{visibleCustRows.length}</strong>
                  </span>
                  <button
                    type="button"
                    className="qhr-btn-primary"
                    onClick={() => {
                      setCustError('');
                      setCustModalOpen(true);
                    }}
                  >
                    + Add Entry
                  </button>
                </div>
              </div>

              <div className="qhr-cust-subtab-strip" role="tablist" aria-label="Customer Management Sections">
                {CUSTOMER_SUB_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={custTab === tab.id}
                    className={`qhr-cust-subtab-btn ${custTab === tab.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setCustError('');
                      updateCompanyStore((s) => ({ ...s, custTab: tab.id }));
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="qhr-table-wrap">
                {custTab === 'retention' && (
                  <table className="qhr-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Active (Start)</th>
                        <th>New Acquired</th>
                        <th>Active (End)</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleCustRows.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="qhr-empty">
                            No Customer Retention records added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                          </td>
                        </tr>
                      ) : (
                        visibleCustRows.map((row, i) => (
                          <tr key={row.id}>
                            <td><span className="qhr-row-num">{i + 1}</span></td>
                            <td>{row.activeCustomersStart}</td>
                            <td>{row.newCustomersAcquired}</td>
                            <td><strong>{row.activeCustomersEnd}</strong></td>
                            <td>
                              <div className="qhr-action-group">
                                <button
                                  type="button"
                                  className="qhr-btn-view"
                                  onClick={() => setViewedCustRow({ ...row, index: i + 1 })}
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  className="qhr-btn-remove"
                                  onClick={() =>
                                    updateCompanyStore((s) => ({
                                      ...s,
                                      custRows: (s.custRows || []).filter((x) => x.id !== row.id)
                                    }))
                                  }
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
                )}

                {custTab === 'satisfaction' && (
                  <table className="qhr-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Satisfaction (%)</th>
                        <th>Complaints (Rec / Res)</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleCustRows.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="qhr-empty">
                            No Customer Satisfaction records added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                          </td>
                        </tr>
                      ) : (
                        visibleCustRows.map((row, i) => (
                          <tr key={row.id}>
                            <td><span className="qhr-row-num">{i + 1}</span></td>
                            <td><strong>{row.avgSatisfactionScorePct.toFixed(2)}%</strong></td>
                            <td>{row.complaintsReceived} / {row.complaintsResolved}</td>
                            <td>
                              <div className="qhr-action-group">
                                <button
                                  type="button"
                                  className="qhr-btn-view"
                                  onClick={() => setViewedCustRow({ ...row, index: i + 1 })}
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  className="qhr-btn-remove"
                                  onClick={() =>
                                    updateCompanyStore((s) => ({
                                      ...s,
                                      custRows: (s.custRows || []).filter((x) => x.id !== row.id)
                                    }))
                                  }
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
                )}

                {custTab === 'product-labelling' && (
                  <table className="qhr-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Total Incidents</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleCustRows.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="qhr-empty">
                            No Product and Service Information &amp; Labelling records added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                          </td>
                        </tr>
                      ) : (
                        visibleCustRows.map((row, i) => (
                          <tr key={row.id}>
                            <td><span className="qhr-row-num">{i + 1}</span></td>
                            <td><strong>{row.productLabelingTotal}</strong></td>
                            <td>
                              <div className="qhr-action-group">
                                <button
                                  type="button"
                                  className="qhr-btn-view"
                                  onClick={() => setViewedCustRow({ ...row, index: i + 1 })}
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  className="qhr-btn-remove"
                                  onClick={() =>
                                    updateCompanyStore((s) => ({
                                      ...s,
                                      custRows: (s.custRows || []).filter((x) => x.id !== row.id)
                                    }))
                                  }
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
                )}

                {custTab === 'marketing-compliance' && (
                  <table className="qhr-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Total Incidents</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleCustRows.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="qhr-empty">
                            No Marketing Communications Compliance records added yet. Click &ldquo;+ Add Entry&rdquo; to add a record.
                          </td>
                        </tr>
                      ) : (
                        visibleCustRows.map((row, i) => (
                          <tr key={row.id}>
                            <td><span className="qhr-row-num">{i + 1}</span></td>
                            <td><strong>{row.marketingTotal}</strong></td>
                            <td>
                              <div className="qhr-action-group">
                                <button
                                  type="button"
                                  className="qhr-btn-view"
                                  onClick={() => setViewedCustRow({ ...row, index: i + 1 })}
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  className="qhr-btn-remove"
                                  onClick={() =>
                                    updateCompanyStore((s) => ({
                                      ...s,
                                      custRows: (s.custRows || []).filter((x) => x.id !== row.id)
                                    }))
                                  }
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
                )}
              </div>
            </section>
          )}

          {/* ================= VIEW MODALS FOR EXTRA DETAILS ================= */}

          {/* VIEW EMPLOYEES BREAKDOWN */}
          {viewedEmpRow && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewedEmpRow(null)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Employees Details — #{viewedEmpRow.index} ({viewedEmpRow.province})</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • GRI 2-7 Gender &amp; Contract Breakdown</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setViewedEmpRow(null)}>✕</button>
                </div>
                <div className="qhr-modal-body">
                  <div className="qhr-two-col">
                    <div className="qhr-view-item"><span>Permanent Male</span><strong>{viewedEmpRow.permM}</strong></div>
                    <div className="qhr-view-item"><span>Permanent Female</span><strong>{viewedEmpRow.permF}</strong></div>
                  </div>
                  <div className="qhr-two-col">
                    <div className="qhr-view-item"><span>Contract Male</span><strong>{viewedEmpRow.contM}</strong></div>
                    <div className="qhr-view-item"><span>Contract Female</span><strong>{viewedEmpRow.contF}</strong></div>
                  </div>
                  <div className="qhr-view-item"><span>Grand Total</span><strong>{viewedEmpRow.grandTotal}</strong></div>
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-primary" onClick={() => setViewedEmpRow(null)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW EMPLOYMENT BREAKDOWN */}
          {viewedHireRow && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewedHireRow(null)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Employment Details — #{viewedHireRow.index}</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • {viewedHireRow.employeeType} • {viewedHireRow.designation}</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setViewedHireRow(null)}>✕</button>
                </div>
                <div className="qhr-modal-body">
                  <div className="qhr-two-col">
                    <div className="qhr-view-item"><span>Country</span><strong>{viewedHireRow.country}</strong></div>
                    <div className="qhr-view-item"><span>Region</span><strong>{viewedHireRow.region}</strong></div>
                  </div>
                  <div className="qhr-three-col">
                    <div className="qhr-view-item"><span>Below 30 Male</span><strong>{viewedHireRow.b30M}</strong></div>
                    <div className="qhr-view-item"><span>30–50 Years Male</span><strong>{viewedHireRow.m50M}</strong></div>
                    <div className="qhr-view-item"><span>Above 50 Male</span><strong>{viewedHireRow.a50M}</strong></div>
                  </div>
                  <div className="qhr-three-col">
                    <div className="qhr-view-item"><span>Below 30 Female</span><strong>{viewedHireRow.b30F}</strong></div>
                    <div className="qhr-view-item"><span>30–50 Years Female</span><strong>{viewedHireRow.m50F}</strong></div>
                    <div className="qhr-view-item"><span>Above 50 Female</span><strong>{viewedHireRow.a50F}</strong></div>
                  </div>
                  <div className="qhr-view-item"><span>Total</span><strong>{viewedHireRow.total}</strong></div>
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-primary" onClick={() => setViewedHireRow(null)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW COMMUNITY ENGAGEMENT ROW */}
          {viewedCommRow && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewedCommRow(null)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>CSR Activity Details — #{viewedCommRow.index}</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • GRI 413 Community Engagement</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setViewedCommRow(null)}>✕</button>
                </div>
                <div className="qhr-modal-body">
                  <div className="qhr-view-item"><span>Name/Description of the CSR Activity</span><strong>{viewedCommRow.activityName}</strong></div>
                  <div className="qhr-three-col">
                    <div className="qhr-view-item"><span>CSR Investment (LKR)</span><strong>{viewedCommRow.csrInvestmentLkr.toLocaleString()}</strong></div>
                    <div className="qhr-view-item"><span>Beneficiaries</span><strong>{viewedCommRow.beneficiaries}</strong></div>
                    <div className="qhr-view-item"><span>Volunteer Hours</span><strong>{viewedCommRow.volunteerHours.toFixed(1)}</strong></div>
                  </div>
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-primary" onClick={() => setViewedCommRow(null)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW GRIEVANCE ROW */}
          {viewedGrievanceRow && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewedGrievanceRow(null)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Grievance Details — #{viewedGrievanceRow.index}</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Local Community Grievance</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setViewedGrievanceRow(null)}>✕</button>
                </div>
                <div className="qhr-modal-body">
                  <div className="qhr-two-col">
                    <div className="qhr-view-item"><span>Project / Site Name</span><strong>{viewedGrievanceRow.projectSite}</strong></div>
                    <div className="qhr-view-item"><span>Grievances Received</span><strong>{viewedGrievanceRow.grievanceCount}</strong></div>
                  </div>
                  <div className="qhr-view-item"><span>Description of Grievance</span><strong>{viewedGrievanceRow.grievanceDesc}</strong></div>
                  <div className="qhr-view-item"><span>Actions Taken to Address the Grievance</span><strong>{viewedGrievanceRow.grievanceAction}</strong></div>
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-primary" onClick={() => setViewedGrievanceRow(null)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW COMPENSATION & FINANCIAL BREAKDOWN (WITH LIVE EDITING) */}
          {viewedCompRow && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewedCompRowId(null)}>
              <div className="qhr-modal-card qhr-modal-wide" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Compensation &amp; Financial Details — #{viewedCompIndex}</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Full Metrics &amp; Ratios</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setViewedCompRowId(null)}>✕</button>
                </div>
                <div className="qhr-modal-body">
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label>Total Employee Compensation LKR</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={viewedCompRow.totalCompensationLkr}
                        onChange={(e) => updateSavedCompRow(viewedCompRow.id, 'totalCompensationLkr', e.target.value)}
                      />
                    </div>
                    <div className="qhr-field">
                      <label>Total Revenue LKR</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={viewedCompRow.totalRevenueLkr}
                        onChange={(e) => updateSavedCompRow(viewedCompRow.id, 'totalRevenueLkr', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label>Employee Compensation as a % of Revenue</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={viewedCompRow.compensationPctRevenue}
                        onChange={(e) => updateSavedCompRow(viewedCompRow.id, 'compensationPctRevenue', e.target.value)}
                      />
                    </div>
                    <div className="qhr-field">
                      <label>Revenue per Employee (LKR / Employee)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={viewedCompRow.revenuePerEmployee}
                        onChange={(e) => updateSavedCompRow(viewedCompRow.id, 'revenuePerEmployee', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="qhr-three-col">
                    <div className="qhr-field">
                      <label>Total Profit LKR</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={viewedCompRow.totalProfitLkr}
                        onChange={(e) => updateSavedCompRow(viewedCompRow.id, 'totalProfitLkr', e.target.value)}
                      />
                    </div>
                    <div className="qhr-field">
                      <label>Profit per Employee</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={viewedCompRow.profitPerEmployee}
                        onChange={(e) => updateSavedCompRow(viewedCompRow.id, 'profitPerEmployee', e.target.value)}
                      />
                    </div>
                    <div className="qhr-field">
                      <label>Number of Employees</label>
                      <input
                        type="number"
                        min="0"
                        value={viewedCompRow.employeeCount}
                        onChange={(e) => updateSavedCompRow(viewedCompRow.id, 'employeeCount', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-primary" onClick={() => setViewedCompRowId(null)}>Done</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW CUSTOMER MANAGEMENT ROW */}
          {viewedCustRow && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewedCustRow(null)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>{viewedCustRow.sectionLabel} — #{viewedCustRow.index}</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Customer Management Details</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setViewedCustRow(null)}>✕</button>
                </div>
                <div className="qhr-modal-body">
                  {viewedCustRow.sectionId === 'retention' && (
                    <div className="qhr-three-col">
                      <div className="qhr-view-item"><span>Active Customers (Beginning)</span><strong>{viewedCustRow.activeCustomersStart}</strong></div>
                      <div className="qhr-view-item"><span>New Customers Acquired</span><strong>{viewedCustRow.newCustomersAcquired}</strong></div>
                      <div className="qhr-view-item"><span>Active Customers (End)</span><strong>{viewedCustRow.activeCustomersEnd}</strong></div>
                    </div>
                  )}
                  {viewedCustRow.sectionId === 'satisfaction' && (
                    <>
                      <div className="qhr-two-col">
                        <div className="qhr-view-item"><span>Avg Satisfaction Score (%)</span><strong>{viewedCustRow.avgSatisfactionScorePct.toFixed(2)}%</strong></div>
                        <div className="qhr-view-item"><span>Surveys Conducted</span><strong>{viewedCustRow.surveysConducted}</strong></div>
                      </div>
                      <div className="qhr-three-col">
                        <div className="qhr-view-item"><span>Complaints Received</span><strong>{viewedCustRow.complaintsReceived}</strong></div>
                        <div className="qhr-view-item"><span>Complaints Resolved</span><strong>{viewedCustRow.complaintsResolved}</strong></div>
                        <div className="qhr-view-item"><span>Privacy / Data Breaches</span><strong>{viewedCustRow.privacyDataBreaches}</strong></div>
                      </div>
                    </>
                  )}
                  {viewedCustRow.sectionId === 'product-labelling' && (
                    <div className="qhr-two-col">
                      <div className="qhr-view-item"><span>Fine or Penalty</span><strong>{viewedCustRow.productLabelingFines}</strong></div>
                      <div className="qhr-view-item"><span>Warning</span><strong>{viewedCustRow.productLabelingWarnings}</strong></div>
                      <div className="qhr-view-item"><span>Voluntary Codes</span><strong>{viewedCustRow.productLabelingVoluntary}</strong></div>
                      <div className="qhr-view-item"><span>Total Incidents</span><strong>{viewedCustRow.productLabelingTotal}</strong></div>
                    </div>
                  )}
                  {viewedCustRow.sectionId === 'marketing-compliance' && (
                    <div className="qhr-two-col">
                      <div className="qhr-view-item"><span>Fine or Penalty</span><strong>{viewedCustRow.marketingFines}</strong></div>
                      <div className="qhr-view-item"><span>Warning</span><strong>{viewedCustRow.marketingWarnings}</strong></div>
                      <div className="qhr-view-item"><span>Voluntary Codes</span><strong>{viewedCustRow.marketingVoluntary}</strong></div>
                      <div className="qhr-view-item"><span>Total Incidents</span><strong>{viewedCustRow.marketingTotal}</strong></div>
                    </div>
                  )}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-primary" onClick={() => setViewedCustRow(null)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= ENTRY MODALS ================= */}

          {/* CUSTOMER MANAGEMENT FORM MODAL */}
          {custModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setCustModalOpen(false)}>
              <div className="qhr-modal-card qhr-modal-wide" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>{activeCustTabMeta.label}</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Customer Management</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setCustModalOpen(false)}>✕</button>
                </div>

                <form className="qhr-modal-body" onSubmit={addCustomerRow}>
                  {custTab === 'retention' && (
                    <div className="qhr-cust-q-list">
                      <div className="qhr-cust-q-row">
                        <label htmlFor="cust-active-start" className="qhr-cust-q-label">
                          How many active customers did the company have at the beginning of the reporting period?
                        </label>
                        <input
                          id="cust-active-start"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.activeCustomersStart}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, activeCustomersStart: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="cust-new-acquired" className="qhr-cust-q-label">
                          How many new customers were acquired during the reporting period?
                        </label>
                        <input
                          id="cust-new-acquired"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.newCustomersAcquired}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, newCustomersAcquired: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="cust-active-end" className="qhr-cust-q-label">
                          How many active customers did the company have at the end of the reporting period?
                        </label>
                        <input
                          id="cust-active-end"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.activeCustomersEnd}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, activeCustomersEnd: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {custTab === 'satisfaction' && (
                    <div className="qhr-cust-q-list">
                      <div className="qhr-cust-q-row">
                        <label htmlFor="cust-sat-score" className="qhr-cust-q-label">
                          What was the average customer satisfaction score based on all customer satisfaction surveys conducted during the reporting period? %
                        </label>
                        <input
                          id="cust-sat-score"
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          placeholder="0.00"
                          className="qhr-cust-q-input"
                          value={custForm.avgSatisfactionScorePct}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, avgSatisfactionScorePct: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="cust-surveys" className="qhr-cust-q-label">
                          How many customer satisfaction surveys were conducted during the reporting period?
                        </label>
                        <input
                          id="cust-surveys"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.surveysConducted}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, surveysConducted: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="cust-complaints-rec" className="qhr-cust-q-label">
                          How many customer complaints were received during the reporting period?
                        </label>
                        <input
                          id="cust-complaints-rec"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.complaintsReceived}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, complaintsReceived: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="cust-complaints-res" className="qhr-cust-q-label">
                          How many customer complaints were resolved during the reporting period?
                        </label>
                        <input
                          id="cust-complaints-res"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.complaintsResolved}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, complaintsResolved: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="cust-privacy-breaches" className="qhr-cust-q-label">
                          Total number of substantiated complaints regarding breaches of customer privacy and losses of customer data received during the period
                        </label>
                        <input
                          id="cust-privacy-breaches"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.privacyDataBreaches}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, privacyDataBreaches: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {custTab === 'product-labelling' && (
                    <div className="qhr-cust-q-list">
                      <div className="qhr-cust-q-row">
                        <label htmlFor="prod-fine" className="qhr-cust-q-label">
                          How many incidents of non-compliance with regulations concerning product and service information and labelling resulted in a fine or penalty during the reporting period?
                        </label>
                        <input
                          id="prod-fine"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.productLabelingFines}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, productLabelingFines: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="prod-warn" className="qhr-cust-q-label">
                          How many incidents of non-compliance with regulations concerning product and service information and labelling resulted in a warning during the reporting period?
                        </label>
                        <input
                          id="prod-warn"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.productLabelingWarnings}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, productLabelingWarnings: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="prod-vol" className="qhr-cust-q-label">
                          How many incidents of non-compliance with voluntary codes concerning product and service information and labelling occurred during the reporting period?
                        </label>
                        <input
                          id="prod-vol"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.productLabelingVoluntary}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, productLabelingVoluntary: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="prod-total" className="qhr-cust-q-label">
                          What was the total number of incidents of non-compliance concerning product and service information and labelling during the reporting period?
                        </label>
                        <input
                          id="prod-total"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.productLabelingTotal}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, productLabelingTotal: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {custTab === 'marketing-compliance' && (
                    <div className="qhr-cust-q-list">
                      <div className="qhr-cust-q-row">
                        <label htmlFor="mkt-fine" className="qhr-cust-q-label">
                          How many incidents of non-compliance with regulations concerning marketing communications, including advertising, promotion and sponsorship, resulted in a fine or penalty during the reporting period?
                        </label>
                        <input
                          id="mkt-fine"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.marketingFines}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, marketingFines: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="mkt-warn" className="qhr-cust-q-label">
                          How many incidents of non-compliance with regulations concerning marketing communications, including advertising, promotion and sponsorship, resulted in a warning during the reporting period?
                        </label>
                        <input
                          id="mkt-warn"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.marketingWarnings}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, marketingWarnings: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="mkt-vol" className="qhr-cust-q-label">
                          How many incidents of non-compliance with voluntary codes concerning marketing communications, including advertising, promotion and sponsorship, occurred during the reporting period?
                        </label>
                        <input
                          id="mkt-vol"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.marketingVoluntary}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, marketingVoluntary: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>

                      <div className="qhr-cust-q-row">
                        <label htmlFor="mkt-total" className="qhr-cust-q-label">
                          What was the total number of non-compliance incidents concerning marketing communications during the reporting period?
                        </label>
                        <input
                          id="mkt-total"
                          type="number"
                          min="0"
                          placeholder="0"
                          className="qhr-cust-q-input"
                          value={custForm.marketingTotal}
                          onChange={(e) => {
                            setCustForm((p) => ({ ...p, marketingTotal: e.target.value }));
                            if (custError) setCustError('');
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {custError && <p className="qhr-error">{custError}</p>}

                  <div className="qhr-modal-footer">
                    <button
                      type="button"
                      className="qhr-btn-cancel"
                      onClick={() => {
                        setCustForm(EMPTY_CUSTOMER_FORM);
                        setCustError('');
                      }}
                    >
                      Clear
                    </button>
                    <button type="button" className="qhr-btn-cancel" onClick={() => setCustModalOpen(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="qhr-btn-primary">
                      Save &amp; Update Table
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* EMP MODAL */}
          {empModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setEmpModalOpen(false)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Add Employees Record (GRI 2-7)</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Province, permanent &amp; contract counts</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setEmpModalOpen(false)}>✕</button>
                </div>
                <form className="qhr-modal-body" onSubmit={addEmployeeRow}>
                  <div className="qhr-field">
                    <label htmlFor="hr-prov">Province</label>
                    <select
                      id="hr-prov"
                      value={empForm.province}
                      onChange={(e) => setEmpForm((p) => ({ ...p, province: e.target.value }))}
                    >
                      {PROVINCES.map((prov) => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label>Permanent Male</label>
                      <input type="number" min="0" placeholder="0" value={empForm.permMale} onChange={(e) => setEmpForm((p) => ({ ...p, permMale: e.target.value }))} />
                    </div>
                    <div className="qhr-field">
                      <label>Permanent Female</label>
                      <input type="number" min="0" placeholder="0" value={empForm.permFemale} onChange={(e) => setEmpForm((p) => ({ ...p, permFemale: e.target.value }))} />
                    </div>
                  </div>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label>Contract Male</label>
                      <input type="number" min="0" placeholder="0" value={empForm.contMale} onChange={(e) => setEmpForm((p) => ({ ...p, contMale: e.target.value }))} />
                    </div>
                    <div className="qhr-field">
                      <label>Contract Female</label>
                      <input type="number" min="0" placeholder="0" value={empForm.contFemale} onChange={(e) => setEmpForm((p) => ({ ...p, contFemale: e.target.value }))} />
                    </div>
                  </div>
                  {empError && <p className="qhr-error">{empError}</p>}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-cancel" onClick={() => setEmpModalOpen(false)}>Cancel</button>
                    <button type="submit" className="qhr-btn-primary">Save &amp; Update Table</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* EMPLOYMENT (GRI 401) FORM MODAL */}
          {hireModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setHireModalOpen(false)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Add Employment Record (GRI 401)</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Employee type, designation &amp; age brackets</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setHireModalOpen(false)}>✕</button>
                </div>
                <form className="qhr-modal-body" onSubmit={addEmploymentRow}>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label htmlFor="hire-emp-type">Employee Type</label>
                      <select
                        id="hire-emp-type"
                        value={hireForm.employeeType}
                        onChange={(e) => setHireForm((p) => ({ ...p, employeeType: e.target.value }))}
                      >
                        {EMPLOYEE_TYPES.map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div className="qhr-field">
                      <label htmlFor="hire-designation">Designation</label>
                      <select
                        id="hire-designation"
                        value={hireForm.designation}
                        onChange={(e) => {
                          setHireForm((p) => ({ ...p, designation: e.target.value }));
                          if (hireError) setHireError('');
                        }}
                      >
                        {DESIGNATION_OPTIONS.map((des) => (
                          <option key={des} value={des}>{des}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label htmlFor="hire-country">Country</label>
                      <select
                        id="hire-country"
                        value={hireForm.country}
                        onChange={(e) => handleCountryChange(e.target.value)}
                      >
                        {COUNTRY_OPTIONS.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="qhr-field">
                      <label htmlFor="hire-region">Region</label>
                      {hireForm.country === 'Local' ? (
                        <select
                          id="hire-region"
                          value={hireForm.region}
                          onChange={(e) => setHireForm((p) => ({ ...p, region: e.target.value }))}
                        >
                          {PROVINCES.map((prov) => (
                            <option key={prov} value={prov}>{prov}</option>
                          ))}
                        </select>
                      ) : (
                        <select
                          id="hire-region"
                          value="Oversee"
                          disabled
                        >
                          <option value="Oversee">Oversee</option>
                        </select>
                      )}
                    </div>
                  </div>
                  <div className="qhr-three-col">
                    <div className="qhr-field">
                      <label>Below 30 Male</label>
                      <input type="number" min="0" placeholder="0" value={hireForm.below30Male} onChange={(e) => setHireForm((p) => ({ ...p, below30Male: e.target.value }))} />
                    </div>
                    <div className="qhr-field">
                      <label>30–50 Years Male</label>
                      <input type="number" min="0" placeholder="0" value={hireForm.mid30_50Male} onChange={(e) => setHireForm((p) => ({ ...p, mid30_50Male: e.target.value }))} />
                    </div>
                    <div className="qhr-field">
                      <label>Above 50 Male</label>
                      <input type="number" min="0" placeholder="0" value={hireForm.above50Male} onChange={(e) => setHireForm((p) => ({ ...p, above50Male: e.target.value }))} />
                    </div>
                  </div>
                  <div className="qhr-three-col">
                    <div className="qhr-field">
                      <label>Below 30 Female</label>
                      <input type="number" min="0" placeholder="0" value={hireForm.below30Female} onChange={(e) => setHireForm((p) => ({ ...p, below30Female: e.target.value }))} />
                    </div>
                    <div className="qhr-field">
                      <label>30–50 Years Female</label>
                      <input type="number" min="0" placeholder="0" value={hireForm.mid30_50Female} onChange={(e) => setHireForm((p) => ({ ...p, mid30_50Female: e.target.value }))} />
                    </div>
                    <div className="qhr-field">
                      <label>Above 50 Female</label>
                      <input type="number" min="0" placeholder="0" value={hireForm.above50Female} onChange={(e) => setHireForm((p) => ({ ...p, above50Female: e.target.value }))} />
                    </div>
                  </div>
                  {hireError && <p className="qhr-error">{hireError}</p>}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-cancel" onClick={() => setHireModalOpen(false)}>Cancel</button>
                    <button type="submit" className="qhr-btn-primary">Save &amp; Update Table</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* OHS (GRI 403) FORM MODAL */}
          {ohsModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setOhsModalOpen(false)}>
              <div className="qhr-modal-card qhr-modal-wide" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Add Occupational Health &amp; Safety Record (GRI 403)</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Type indicator values for Employees &amp; Workers who are not employees</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setOhsModalOpen(false)}>✕</button>
                </div>
                <form className="qhr-modal-body" onSubmit={addOhsRow}>
                  <div className="qhr-ohs-grid-wrap">
                    <table className="qhr-ohs-form-table">
                      <thead>
                        <tr>
                          <th>Indicator</th>
                          <th>Employees</th>
                          <th>Workers who are not employees</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Number of fatalities</td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.empFatalities} onChange={(e) => updateOhsIndicator('empFatalities', e.target.value)} /></td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.nonEmpFatalities} onChange={(e) => updateOhsIndicator('nonEmpFatalities', e.target.value)} /></td>
                        </tr>
                        <tr>
                          <td>Number of high consequences of work-related injuries (excluding fatalities)</td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.empHighConsequence} onChange={(e) => updateOhsIndicator('empHighConsequence', e.target.value)} /></td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.nonEmpHighConsequence} onChange={(e) => updateOhsIndicator('nonEmpHighConsequence', e.target.value)} /></td>
                        </tr>
                        <tr>
                          <td>Number of reportable work-related injuries</td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.empReportableInjuries} onChange={(e) => updateOhsIndicator('empReportableInjuries', e.target.value)} /></td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.nonEmpReportableInjuries} onChange={(e) => updateOhsIndicator('nonEmpReportableInjuries', e.target.value)} /></td>
                        </tr>
                        <tr>
                          <td>Number of Near Misses (if recorded)</td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.empNearMisses} onChange={(e) => updateOhsIndicator('empNearMisses', e.target.value)} /></td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.nonEmpNearMisses} onChange={(e) => updateOhsIndicator('nonEmpNearMisses', e.target.value)} /></td>
                        </tr>
                        <tr>
                          <td>Number of reportable work-related ill health</td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.empIllHealth} onChange={(e) => updateOhsIndicator('empIllHealth', e.target.value)} /></td>
                          <td><input type="number" min="0" placeholder="0" value={ohsForm.nonEmpIllHealth} onChange={(e) => updateOhsIndicator('nonEmpIllHealth', e.target.value)} /></td>
                        </tr>
                        <tr>
                          <td>The number of hours worked (With OT)</td>
                          <td><input type="number" step="0.5" min="0" placeholder="0" value={ohsForm.empHoursWorkedOt} onChange={(e) => updateOhsIndicator('empHoursWorkedOt', e.target.value)} /></td>
                          <td><input type="number" step="0.5" min="0" placeholder="0" value={ohsForm.nonEmpHoursWorkedOt} onChange={(e) => updateOhsIndicator('nonEmpHoursWorkedOt', e.target.value)} /></td>
                        </tr>
                        <tr className="qhr-ohs-rate-row">
                          <td>Fatality rate</td>
                          <td><input type="number" step="0.01" min="0" placeholder="0.00" value={ohsForm.empFatalityRate} onChange={(e) => updateOhsIndicator('empFatalityRate', e.target.value)} /></td>
                          <td><input type="number" step="0.01" min="0" placeholder="0.00" value={ohsForm.nonEmpFatalityRate} onChange={(e) => updateOhsIndicator('nonEmpFatalityRate', e.target.value)} /></td>
                        </tr>
                        <tr className="qhr-ohs-rate-row">
                          <td>High-consequence injury rate (excluding fatalities)</td>
                          <td><input type="number" step="0.01" min="0" placeholder="0.00" value={ohsForm.empHcInjuryRate} onChange={(e) => updateOhsIndicator('empHcInjuryRate', e.target.value)} /></td>
                          <td><input type="number" step="0.01" min="0" placeholder="0.00" value={ohsForm.nonEmpHcInjuryRate} onChange={(e) => updateOhsIndicator('nonEmpHcInjuryRate', e.target.value)} /></td>
                        </tr>
                        <tr className="qhr-ohs-rate-row">
                          <td>Rate of recordable work-related injuries</td>
                          <td><input type="number" step="0.01" min="0" placeholder="0.00" value={ohsForm.empRecordableRate} onChange={(e) => updateOhsIndicator('empRecordableRate', e.target.value)} /></td>
                          <td><input type="number" step="0.01" min="0" placeholder="0.00" value={ohsForm.nonEmpRecordableRate} onChange={(e) => updateOhsIndicator('nonEmpRecordableRate', e.target.value)} /></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {showFatalityDetails && (
                    <div className="qhr-sub-box">
                      <h3 className="qhr-sub-title">Fatalities</h3>
                      <div className="qhr-two-col">
                        <div className="qhr-field">
                          <label htmlFor="fat-date">Date of Incident</label>
                          <input id="fat-date" type="text" placeholder="Enter date of incident" value={ohsForm.fatalityDate} onChange={(e) => setOhsForm((p) => ({ ...p, fatalityDate: e.target.value }))} />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="fat-loc">Location of Incident</label>
                          <input id="fat-loc" type="text" placeholder="Enter location of incident" value={ohsForm.fatalityLocation} onChange={(e) => setOhsForm((p) => ({ ...p, fatalityLocation: e.target.value }))} />
                        </div>
                      </div>
                      <div className="qhr-field">
                        <label htmlFor="fat-desc">Description of Incident</label>
                        <input id="fat-desc" type="text" placeholder="Enter description of incident" value={ohsForm.fatalityDescription} onChange={(e) => setOhsForm((p) => ({ ...p, fatalityDescription: e.target.value }))} />
                      </div>
                      <div className="qhr-field">
                        <label htmlFor="fat-capa">Corrective and Preventive Actions</label>
                        <input id="fat-capa" type="text" placeholder="Enter corrective and preventive actions" value={ohsForm.fatalityCapa} onChange={(e) => setOhsForm((p) => ({ ...p, fatalityCapa: e.target.value }))} />
                      </div>
                    </div>
                  )}

                  {showHcInjuryDetails && (
                    <div className="qhr-sub-box">
                      <h3 className="qhr-sub-title">Consequences of work-related injuries</h3>
                      <div className="qhr-three-col">
                        <div className="qhr-field">
                          <label htmlFor="hc-date">Date of Injury</label>
                          <input id="hc-date" type="text" placeholder="Enter date of injury" value={ohsForm.hcInjuryDate} onChange={(e) => setOhsForm((p) => ({ ...p, hcInjuryDate: e.target.value }))} />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="hc-loc">Location of Incident</label>
                          <input id="hc-loc" type="text" placeholder="Enter location of incident" value={ohsForm.hcInjuryLocation} onChange={(e) => setOhsForm((p) => ({ ...p, hcInjuryLocation: e.target.value }))} />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="hc-days">Lost Workdays (if applicable)</label>
                          <input id="hc-days" type="text" placeholder="Enter lost workdays" value={ohsForm.hcInjuryLostWorkdays} onChange={(e) => setOhsForm((p) => ({ ...p, hcInjuryLostWorkdays: e.target.value }))} />
                        </div>
                      </div>
                      <div className="qhr-two-col">
                        <div className="qhr-field">
                          <label htmlFor="hc-desc">Description of Injury</label>
                          <input id="hc-desc" type="text" placeholder="Enter description of injury" value={ohsForm.hcInjuryDescription} onChange={(e) => setOhsForm((p) => ({ ...p, hcInjuryDescription: e.target.value }))} />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="hc-type">Type of Injury</label>
                          <input id="hc-type" type="text" placeholder="Enter type of injury" value={ohsForm.hcInjuryType} onChange={(e) => setOhsForm((p) => ({ ...p, hcInjuryType: e.target.value }))} />
                        </div>
                      </div>
                      <div className="qhr-field">
                        <label htmlFor="hc-capa">Corrective and Preventive Actions</label>
                        <input id="hc-capa" type="text" placeholder="Enter corrective and preventive actions" value={ohsForm.hcInjuryCapa} onChange={(e) => setOhsForm((p) => ({ ...p, hcInjuryCapa: e.target.value }))} />
                      </div>
                    </div>
                  )}

                  {showRepInjuryDetails && (
                    <div className="qhr-sub-box">
                      <h3 className="qhr-sub-title">Reportable work-related injuries</h3>
                      <div className="qhr-three-col">
                        <div className="qhr-field">
                          <label htmlFor="rep-date">Date of Injury</label>
                          <input id="rep-date" type="text" placeholder="Enter date of injury" value={ohsForm.repInjuryDate} onChange={(e) => setOhsForm((p) => ({ ...p, repInjuryDate: e.target.value }))} />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="rep-loc">Location of Incident</label>
                          <input id="rep-loc" type="text" placeholder="Enter location of incident" value={ohsForm.repInjuryLocation} onChange={(e) => setOhsForm((p) => ({ ...p, repInjuryLocation: e.target.value }))} />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="rep-days">Lost Workdays (if applicable)</label>
                          <input id="rep-days" type="text" placeholder="Enter lost workdays" value={ohsForm.repInjuryLostWorkdays} onChange={(e) => setOhsForm((p) => ({ ...p, repInjuryLostWorkdays: e.target.value }))} />
                        </div>
                      </div>
                      <div className="qhr-two-col">
                        <div className="qhr-field">
                          <label htmlFor="rep-desc">Description of Injury</label>
                          <input id="rep-desc" type="text" placeholder="Enter description of injury" value={ohsForm.repInjuryDescription} onChange={(e) => setOhsForm((p) => ({ ...p, repInjuryDescription: e.target.value }))} />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="rep-type">Type of Injury</label>
                          <input id="rep-type" type="text" placeholder="Enter type of injury" value={ohsForm.repInjuryType} onChange={(e) => setOhsForm((p) => ({ ...p, repInjuryType: e.target.value }))} />
                        </div>
                      </div>
                      <div className="qhr-field">
                        <label htmlFor="rep-capa">Corrective and Preventive Actions</label>
                        <input id="rep-capa" type="text" placeholder="Enter corrective and preventive actions" value={ohsForm.repInjuryCapa} onChange={(e) => setOhsForm((p) => ({ ...p, repInjuryCapa: e.target.value }))} />
                      </div>
                    </div>
                  )}

                  {showNearMissDetails && (
                    <div className="qhr-sub-box">
                      <h3 className="qhr-sub-title">Near Miss</h3>
                      <div className="qhr-two-col">
                        <div className="qhr-field">
                          <label htmlFor="nm-date">Date of Near Miss</label>
                          <input id="nm-date" type="text" placeholder="Enter date of near miss" value={ohsForm.nearMissDate} onChange={(e) => setOhsForm((p) => ({ ...p, nearMissDate: e.target.value }))} />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="nm-loc">Location</label>
                          <input id="nm-loc" type="text" placeholder="Enter location" value={ohsForm.nearMissLocation} onChange={(e) => setOhsForm((p) => ({ ...p, nearMissLocation: e.target.value }))} />
                        </div>
                      </div>
                      <div className="qhr-field">
                        <label htmlFor="nm-desc">Description of Near Miss</label>
                        <input id="nm-desc" type="text" placeholder="Enter description of near miss" value={ohsForm.nearMissDescription} onChange={(e) => setOhsForm((p) => ({ ...p, nearMissDescription: e.target.value }))} />
                      </div>
                      <div className="qhr-field">
                        <label htmlFor="nm-prev">Preventive Measures Implemented</label>
                        <input id="nm-prev" type="text" placeholder="Enter preventive measures implemented" value={ohsForm.nearMissPreventive} onChange={(e) => setOhsForm((p) => ({ ...p, nearMissPreventive: e.target.value }))} />
                      </div>
                    </div>
                  )}

                  {ohsError && <p className="qhr-error">{ohsError}</p>}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-cancel" onClick={() => setOhsModalOpen(false)}>Cancel</button>
                    <button type="submit" className="qhr-btn-primary">Save &amp; Update Table</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* VIEW OHS RECORD MODAL */}
          {viewedOhsRow && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewedOhsRow(null)}>
              <div className="qhr-modal-card qhr-modal-wide" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>OHS Record Details — #{viewedOhsRow.index}</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • GRI 403 Indicators &amp; Incident Records</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setViewedOhsRow(null)}>✕</button>
                </div>
                <div className="qhr-modal-body">
                  <div className="qhr-ohs-grid-wrap">
                    <table className="qhr-ohs-form-table qhr-ohs-view-table">
                      <thead>
                        <tr>
                          <th>Indicator</th>
                          <th>Employees</th>
                          <th>Workers who are not employees</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td>Number of fatalities</td><td>{viewedOhsRow.emp.fatalities}</td><td>{viewedOhsRow.nonEmp.fatalities}</td></tr>
                        <tr><td>Number of high consequences of work-related injuries (excluding fatalities)</td><td>{viewedOhsRow.emp.highConsequence}</td><td>{viewedOhsRow.nonEmp.highConsequence}</td></tr>
                        <tr><td>Number of reportable work-related injuries</td><td>{viewedOhsRow.emp.reportableInjuries}</td><td>{viewedOhsRow.nonEmp.reportableInjuries}</td></tr>
                        <tr><td>Number of Near Misses (if recorded)</td><td>{viewedOhsRow.emp.nearMisses}</td><td>{viewedOhsRow.nonEmp.nearMisses}</td></tr>
                        <tr><td>Number of reportable work-related ill health</td><td>{viewedOhsRow.emp.illHealth}</td><td>{viewedOhsRow.nonEmp.illHealth}</td></tr>
                        <tr><td>The number of hours worked (With OT)</td><td>{viewedOhsRow.emp.hoursWorkedOt.toLocaleString()}</td><td>{viewedOhsRow.nonEmp.hoursWorkedOt.toLocaleString()}</td></tr>
                        <tr className="qhr-ohs-rate-row"><td>Fatality rate</td><td>{viewedOhsRow.emp.fatalityRate}</td><td>{viewedOhsRow.nonEmp.fatalityRate}</td></tr>
                        <tr className="qhr-ohs-rate-row"><td>High-consequence injury rate (excluding fatalities)</td><td>{viewedOhsRow.emp.hcInjuryRate}</td><td>{viewedOhsRow.nonEmp.hcInjuryRate}</td></tr>
                        <tr className="qhr-ohs-rate-row"><td>Rate of recordable work-related injuries</td><td>{viewedOhsRow.emp.recordableRate}</td><td>{viewedOhsRow.nonEmp.recordableRate}</td></tr>
                      </tbody>
                    </table>
                  </div>

                  {viewedOhsRow.fatalityDetails && (
                    <div className="qhr-sub-box">
                      <h3 className="qhr-sub-title">Fatalities Details</h3>
                      <div className="qhr-two-col">
                        <div className="qhr-view-item"><span>Date of Incident</span><strong>{viewedOhsRow.fatalityDetails.date}</strong></div>
                        <div className="qhr-view-item"><span>Location of Incident</span><strong>{viewedOhsRow.fatalityDetails.location}</strong></div>
                      </div>
                      <div className="qhr-view-item"><span>Description of Incident</span><strong>{viewedOhsRow.fatalityDetails.description}</strong></div>
                      <div className="qhr-view-item"><span>Corrective and Preventive Actions</span><strong>{viewedOhsRow.fatalityDetails.capa}</strong></div>
                    </div>
                  )}

                  {viewedOhsRow.hcInjuryDetails && (
                    <div className="qhr-sub-box">
                      <h3 className="qhr-sub-title">Consequences of work-related injuries Details</h3>
                      <div className="qhr-three-col">
                        <div className="qhr-view-item"><span>Date of Injury</span><strong>{viewedOhsRow.hcInjuryDetails.date}</strong></div>
                        <div className="qhr-view-item"><span>Location of Incident</span><strong>{viewedOhsRow.hcInjuryDetails.location}</strong></div>
                        <div className="qhr-view-item"><span>Lost Workdays (if applicable)</span><strong>{viewedOhsRow.hcInjuryDetails.lostWorkdays}</strong></div>
                      </div>
                      <div className="qhr-two-col">
                        <div className="qhr-view-item"><span>Description of Injury</span><strong>{viewedOhsRow.hcInjuryDetails.description}</strong></div>
                        <div className="qhr-view-item"><span>Type of Injury</span><strong>{viewedOhsRow.hcInjuryDetails.type}</strong></div>
                      </div>
                      <div className="qhr-view-item"><span>Corrective and Preventive Actions</span><strong>{viewedOhsRow.hcInjuryDetails.capa}</strong></div>
                    </div>
                  )}

                  {viewedOhsRow.repInjuryDetails && (
                    <div className="qhr-sub-box">
                      <h3 className="qhr-sub-title">Reportable work-related injuries Details</h3>
                      <div className="qhr-three-col">
                        <div className="qhr-view-item"><span>Date of Injury</span><strong>{viewedOhsRow.repInjuryDetails.date}</strong></div>
                        <div className="qhr-view-item"><span>Location of Incident</span><strong>{viewedOhsRow.repInjuryDetails.location}</strong></div>
                        <div className="qhr-view-item"><span>Lost Workdays (if applicable)</span><strong>{viewedOhsRow.repInjuryDetails.lostWorkdays}</strong></div>
                      </div>
                      <div className="qhr-two-col">
                        <div className="qhr-view-item"><span>Description of Injury</span><strong>{viewedOhsRow.repInjuryDetails.description}</strong></div>
                        <div className="qhr-view-item"><span>Type of Injury</span><strong>{viewedOhsRow.repInjuryDetails.type}</strong></div>
                      </div>
                      <div className="qhr-view-item"><span>Corrective and Preventive Actions</span><strong>{viewedOhsRow.repInjuryDetails.capa}</strong></div>
                    </div>
                  )}

                  {viewedOhsRow.nearMissDetails && (
                    <div className="qhr-sub-box">
                      <h3 className="qhr-sub-title">Near Miss Details</h3>
                      <div className="qhr-two-col">
                        <div className="qhr-view-item"><span>Date of Near Miss</span><strong>{viewedOhsRow.nearMissDetails.date}</strong></div>
                        <div className="qhr-view-item"><span>Location</span><strong>{viewedOhsRow.nearMissDetails.location}</strong></div>
                      </div>
                      <div className="qhr-view-item"><span>Description of Near Miss</span><strong>{viewedOhsRow.nearMissDetails.description}</strong></div>
                      <div className="qhr-view-item"><span>Preventive Measures Implemented</span><strong>{viewedOhsRow.nearMissDetails.preventive}</strong></div>
                    </div>
                  )}

                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-primary" onClick={() => setViewedOhsRow(null)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW TRAINING RECORD MODAL */}
          {viewedTrainRow && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setViewedTrainRow(null)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Training &amp; Education Details — #{viewedTrainRow.index}</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Full Training Breakdown</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setViewedTrainRow(null)}>✕</button>
                </div>
                <div className="qhr-modal-body">
                  <div className="qhr-two-col">
                    <div className="qhr-view-item"><span>Employment Category</span><strong>{viewedTrainRow.employmentCategory}</strong></div>
                    <div className="qhr-view-item"><span>Training Type</span><strong>{viewedTrainRow.trainingType}</strong></div>
                  </div>
                  <div className="qhr-two-col">
                    <div className="qhr-view-item"><span>Male Count</span><strong>{viewedTrainRow.maleCount}</strong></div>
                    <div className="qhr-view-item"><span>Male Hours</span><strong>{viewedTrainRow.maleHours.toFixed(1)}</strong></div>
                  </div>
                  <div className="qhr-three-col">
                    <div className="qhr-view-item"><span>Female Count</span><strong>{viewedTrainRow.femaleCount}</strong></div>
                    <div className="qhr-view-item"><span>Female Hours</span><strong>{viewedTrainRow.femaleHours.toFixed(1)}</strong></div>
                    <div className="qhr-view-item"><span>Investment (Rs.)</span><strong>{viewedTrainRow.investmentLkr.toLocaleString()}</strong></div>
                  </div>
                  <div className="qhr-view-item"><span>Total Hours</span><strong>{viewedTrainRow.totalHours.toFixed(1)}</strong></div>

                  <div className="qhr-sub-box">
                    <h3 className="qhr-sub-title">Third-Party Service Provider Training &amp; Development</h3>
                    <div className="qhr-two-col">
                      <div className="qhr-view-item"><span>Third-Party Conducted</span><strong>{viewedTrainRow.thirdPartyConducted}</strong></div>
                      <div className="qhr-view-item"><span>Third-Party Group</span><strong>{viewedTrainRow.providerGroup}</strong></div>
                    </div>
                    <div className="qhr-two-col">
                      <div className="qhr-view-item"><span>1. Number of Training Participants</span><strong>{viewedTrainRow.securityParticipants}</strong></div>
                      <div className="qhr-view-item"><span>2. Total Training Hours</span><strong>{typeof viewedTrainRow.securityHours === 'number' ? viewedTrainRow.securityHours.toFixed(1) : viewedTrainRow.securityHours}</strong></div>
                    </div>
                  </div>

                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-primary" onClick={() => setViewedTrainRow(null)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TRAINING AND EDUCATION FORM MODAL */}
          {trainModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setTrainModalOpen(false)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Add Training &amp; Education Record</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Employment category, training type, hours &amp; third-party</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setTrainModalOpen(false)}>✕</button>
                </div>
                <form className="qhr-modal-body" onSubmit={addTrainingRow}>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label htmlFor="train-emp-cat">Employment Category</label>
                      <select
                        id="train-emp-cat"
                        value={trainForm.employmentCategory}
                        onChange={(e) => {
                          setTrainForm((p) => ({ ...p, employmentCategory: e.target.value }));
                          if (trainError) setTrainError('');
                        }}
                      >
                        {EMPLOYMENT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div className="qhr-field">
                      <label htmlFor="train-type">Training Type</label>
                      <select
                        id="train-type"
                        value={trainForm.trainingType}
                        onChange={(e) => setTrainForm((p) => ({ ...p, trainingType: e.target.value }))}
                      >
                        <option value="Internal">Internal</option>
                        <option value="External">External</option>
                      </select>
                    </div>
                  </div>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label>Male Count</label>
                      <input type="number" min="0" placeholder="0" value={trainForm.maleCount} onChange={(e) => setTrainForm((p) => ({ ...p, maleCount: e.target.value }))} />
                    </div>
                    <div className="qhr-field">
                      <label>Male Hours</label>
                      <input type="number" step="0.5" min="0" placeholder="0" value={trainForm.maleHours} onChange={(e) => setTrainForm((p) => ({ ...p, maleHours: e.target.value }))} />
                    </div>
                  </div>
                  <div className="qhr-three-col">
                    <div className="qhr-field">
                      <label>Female Count</label>
                      <input type="number" min="0" placeholder="0" value={trainForm.femaleCount} onChange={(e) => setTrainForm((p) => ({ ...p, femaleCount: e.target.value }))} />
                    </div>
                    <div className="qhr-field">
                      <label>Female Hours</label>
                      <input type="number" step="0.5" min="0" placeholder="0" value={trainForm.femaleHours} onChange={(e) => setTrainForm((p) => ({ ...p, femaleHours: e.target.value }))} />
                    </div>
                    <div className="qhr-field">
                      <label>Investment (Rs.)</label>
                      <input type="number" min="0" placeholder="0" value={trainForm.investmentLkr} onChange={(e) => setTrainForm((p) => ({ ...p, investmentLkr: e.target.value }))} />
                    </div>
                  </div>

                  <div className="qhr-sub-box">
                    <h3 className="qhr-sub-title">Third-Party Service Provider Training &amp; Development</h3>
                    <div className="qhr-field">
                      <label htmlFor="train-3p-q">
                        Have any training or awareness programmes been conducted for third-party service providers during the reporting period?
                      </label>
                      <select
                        id="train-3p-q"
                        value={trainForm.thirdPartyConducted}
                        onChange={(e) =>
                          setTrainForm((p) => ({
                            ...p,
                            thirdPartyConducted: e.target.value,
                            providerGroup: e.target.value === 'Yes' ? p.providerGroup || THIRD_PARTY_GROUPS[0] : THIRD_PARTY_GROUPS[0]
                          }))
                        }
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>
                    {trainForm.thirdPartyConducted === 'Yes' && (
                      <div className="qhr-field">
                        <label htmlFor="train-3p-group">Third-Party Service Provider</label>
                        <select
                          id="train-3p-group"
                          value={trainForm.providerGroup}
                          onChange={(e) => setTrainForm((p) => ({ ...p, providerGroup: e.target.value }))}
                        >
                          {THIRD_PARTY_GROUPS.map((grp) => (
                            <option key={grp} value={grp}>{grp}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    {trainForm.thirdPartyConducted === 'Yes' && (
                      <div className="qhr-two-col">
                        <div className="qhr-field">
                          <label htmlFor="sec-participants">1. Number of Training Participants</label>
                          <input id="sec-participants" type="number" min="0" placeholder="0" value={trainForm.securityParticipants} onChange={(e) => setTrainForm((p) => ({ ...p, securityParticipants: e.target.value }))} />
                        </div>
                        <div className="qhr-field">
                          <label htmlFor="sec-hours">2. Total Training Hours</label>
                          <input id="sec-hours" type="number" step="0.5" min="0" placeholder="0" value={trainForm.securityHours} onChange={(e) => setTrainForm((p) => ({ ...p, securityHours: e.target.value }))} />
                        </div>
                      </div>
                    )}
                  </div>

                  {trainError && <p className="qhr-error">{trainError}</p>}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-cancel" onClick={() => setTrainModalOpen(false)}>Cancel</button>
                    <button type="submit" className="qhr-btn-primary">Save &amp; Update Table</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {commModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setCommModalOpen(false)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Add Community Engagement Record (GRI 413)</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • CSR investment, beneficiaries, volunteer hours &amp; activity</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setCommModalOpen(false)}>✕</button>
                </div>
                <form className="qhr-modal-body" onSubmit={addCommunityRow}>
                  <div className="qhr-three-col">
                    <div className="qhr-field">
                      <label htmlFor="comm-inv">Total investment in CSR during the period</label>
                      <input id="comm-inv" type="number" min="0" placeholder="0" value={commForm.csrInvestmentLkr} onChange={(e) => { setCommForm((p) => ({ ...p, csrInvestmentLkr: e.target.value })); if (commError) setCommError(''); }} />
                    </div>
                    <div className="qhr-field">
                      <label htmlFor="comm-ben">Number of beneficiaries</label>
                      <input id="comm-ben" type="number" min="0" placeholder="0" value={commForm.beneficiaries} onChange={(e) => { setCommForm((p) => ({ ...p, beneficiaries: e.target.value })); if (commError) setCommError(''); }} />
                    </div>
                    <div className="qhr-field">
                      <label htmlFor="comm-hrs">Staff volunteer hours in CSR activities</label>
                      <input id="comm-hrs" type="number" step="0.5" min="0" placeholder="0" value={commForm.volunteerHours} onChange={(e) => { setCommForm((p) => ({ ...p, volunteerHours: e.target.value })); if (commError) setCommError(''); }} />
                    </div>
                  </div>
                  <div className="qhr-field">
                    <label htmlFor="comm-act">Name/Description of the CSR Activity</label>
                    <input id="comm-act" type="text" placeholder="Enter name or description of the CSR activity" value={commForm.activityName} onChange={(e) => { setCommForm((p) => ({ ...p, activityName: e.target.value })); if (commError) setCommError(''); }} />
                  </div>
                  {commError && <p className="qhr-error">{commError}</p>}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-cancel" onClick={() => setCommModalOpen(false)}>Cancel</button>
                    <button type="submit" className="qhr-btn-primary">Save &amp; Update Table</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {compModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setCompModalOpen(false)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Employee Compensation &amp; Financial Performance</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Enter or manually edit all financial &amp; employee figures</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setCompModalOpen(false)}>✕</button>
                </div>
                <form className="qhr-modal-body" onSubmit={addCompRow}>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label htmlFor="comp-total-lkr">Total Employee Compensation LKR</label>
                      <input id="comp-total-lkr" type="number" step="0.01" min="0" placeholder="0.00" value={compForm.totalCompensationLkr} onChange={(e) => updateCompField('totalCompensationLkr', e.target.value)} />
                    </div>
                    <div className="qhr-field">
                      <label htmlFor="comp-rev-lkr">Total Revenue LKR</label>
                      <input id="comp-rev-lkr" type="number" step="0.01" min="0" placeholder="0.00" value={compForm.totalRevenueLkr} onChange={(e) => updateCompField('totalRevenueLkr', e.target.value)} />
                    </div>
                  </div>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label htmlFor="comp-pct-rev">Employee Compensation as a Percentage of Revenue</label>
                      <input id="comp-pct-rev" type="number" step="0.01" min="0" placeholder="0.00" value={compForm.compensationPctRevenue} onChange={(e) => updateCompField('compensationPctRevenue', e.target.value)} />
                    </div>
                    <div className="qhr-field">
                      <label htmlFor="comp-rev-emp">Revenue per Employee (LKR / Employee)</label>
                      <input id="comp-rev-emp" type="number" step="0.01" min="0" placeholder="LKR / Employee" value={compForm.revenuePerEmployee} onChange={(e) => updateCompField('revenuePerEmployee', e.target.value)} />
                    </div>
                  </div>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label htmlFor="comp-profit-lkr">Total Profit LKR</label>
                      <input id="comp-profit-lkr" type="number" step="0.01" min="0" placeholder="0.00" value={compForm.totalProfitLkr} onChange={(e) => updateCompField('totalProfitLkr', e.target.value)} />
                    </div>
                    <div className="qhr-field">
                      <label htmlFor="comp-profit-emp">Profit per Employee (Profit / Employee)</label>
                      <input id="comp-profit-emp" type="number" step="0.01" min="0" placeholder="Profit / Employee" value={compForm.profitPerEmployee} onChange={(e) => updateCompField('profitPerEmployee', e.target.value)} />
                    </div>
                  </div>
                  <div className="qhr-field">
                    <label htmlFor="comp-emp-count">Number of Employees</label>
                    <input id="comp-emp-count" type="number" min="0" placeholder="0" value={compForm.employeeCount} onChange={(e) => updateCompField('employeeCount', e.target.value)} />
                  </div>
                  {compError && <p className="qhr-error">{compError}</p>}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-cancel" onClick={() => setCompModalOpen(false)}>Cancel</button>
                    <button type="submit" className="qhr-btn-primary">Save &amp; Update Table</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {procModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setProcModalOpen(false)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Add Supplier Profile</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Local &amp; Overseas suppliers</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setProcModalOpen(false)}>✕</button>
                </div>
                <form className="qhr-modal-body" onSubmit={addProcRow}>
                  <div className="qhr-sub-box">
                    <h3 className="qhr-sub-title">Local Suppliers</h3>
                    <div className="qhr-two-col">
                      <div className="qhr-field">
                        <label htmlFor="procForm-localNew">New Suppliers (engaged for the first time during the quarter)</label>
                        <input id="procForm-localNew" type="number" min="0" step="1" placeholder="0" value={procForm.localNew} onChange={(e) => { setProcForm((p) => ({ ...p, localNew: e.target.value })); if (procError) setProcError(''); }} />
                      </div>
                      <div className="qhr-field">
                        <label htmlFor="procForm-localExisting">Existing Suppliers (engaged in previous quarters and also during the current quarter)</label>
                        <input id="procForm-localExisting" type="number" min="0" step="1" placeholder="0" value={procForm.localExisting} onChange={(e) => { setProcForm((p) => ({ ...p, localExisting: e.target.value })); if (procError) setProcError(''); }} />
                      </div>
                    </div>
                  </div>
                  <div className="qhr-sub-box">
                    <h3 className="qhr-sub-title">Overseas Suppliers</h3>
                    <div className="qhr-two-col">
                      <div className="qhr-field">
                        <label htmlFor="procForm-overseasNew">New Suppliers (engaged for the first time during the quarter)</label>
                        <input id="procForm-overseasNew" type="number" min="0" step="1" placeholder="0" value={procForm.overseasNew} onChange={(e) => { setProcForm((p) => ({ ...p, overseasNew: e.target.value })); if (procError) setProcError(''); }} />
                      </div>
                      <div className="qhr-field">
                        <label htmlFor="procForm-overseasExisting">Existing Suppliers (engaged in previous quarters and also during the current quarter)</label>
                        <input id="procForm-overseasExisting" type="number" min="0" step="1" placeholder="0" value={procForm.overseasExisting} onChange={(e) => { setProcForm((p) => ({ ...p, overseasExisting: e.target.value })); if (procError) setProcError(''); }} />
                      </div>
                    </div>
                  </div>
                  {procError && <p className="qhr-error">{procError}</p>}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-cancel" onClick={() => setProcModalOpen(false)}>Cancel</button>
                    <button type="submit" className="qhr-btn-primary">Save &amp; Update Table</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {expModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setExpModalOpen(false)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Add Procurement Expenditure</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Local / Foreign supplier payments</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setExpModalOpen(false)}>✕</button>
                </div>
                <form className="qhr-modal-body" onSubmit={addExpRow}>
                  <div className="qhr-two-col">
                    <div className="qhr-field">
                      <label htmlFor="exp-type">Local or Foreign</label>
                      <select id="exp-type" value={expForm.type} onChange={(e) => setExpForm((p) => ({ ...p, type: e.target.value }))}>
                        <option value="Local">Local</option>
                        <option value="Foreign">Foreign</option>
                      </select>
                    </div>
                    <div className="qhr-field">
                      <label htmlFor="exp-title">Supplier Title</label>
                      <select id="exp-title" value={expForm.title} onChange={(e) => setExpForm((p) => ({ ...p, title: e.target.value }))}>
                        {SUPPLIER_TITLES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="qhr-two-col">
                      <div className="qhr-field">
                        <label htmlFor="expForm-count">Number of Suppliers</label>
                        <input id="expForm-count" type="number" min="0" step="1" placeholder="0" value={expForm.count} onChange={(e) => { setExpForm((p) => ({ ...p, count: e.target.value })); if (expError) setExpError(''); }} />
                      </div>
                      <div className="qhr-field">
                        <label htmlFor="expForm-payments">Payments (LKR)</label>
                        <input id="expForm-payments" type="number" min="0" step="0.01" placeholder="0" value={expForm.payments} onChange={(e) => { setExpForm((p) => ({ ...p, payments: e.target.value })); if (expError) setExpError(''); }} />
                      </div>
                  </div>
                  {expError && <p className="qhr-error">{expError}</p>}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-cancel" onClick={() => setExpModalOpen(false)}>Cancel</button>
                    <button type="submit" className="qhr-btn-primary">Save &amp; Update Table</button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {screenModalOpen && (
            <div className="qhr-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setScreenModalOpen(false)}>
              <div className="qhr-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qhr-modal-header">
                  <div>
                    <h2>Supplier Screening and Assessment</h2>
                    <span className="qhr-modal-sub">{selectedCompany} • Environmental &amp; social assessment</span>
                  </div>
                  <button type="button" className="qhr-modal-close" onClick={() => setScreenModalOpen(false)}>✕</button>
                </div>
                <form
                  className="qhr-modal-body"
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateCompanyStore((s) => ({ ...s, screening: screenForm }));
                    setScreenModalOpen(false);
                  }}
                >
                  {SCREENING_SECTIONS.map((section) => (
                    <div className="qhr-sub-box" key={section.title}>
                      <h3 className="qhr-sub-title">{section.title} ({section.gri})</h3>
                      {section.fields.map((field) => (
                        <div className="qhr-field" key={field.key}>
                          <label htmlFor={`scr-${field.key}`}>{field.label}</label>
                          <input
                            id={`scr-${field.key}`}
                            type={field.type === 'text' ? 'text' : 'number'}
                            min="0"
                            max={field.type === 'percent' ? '100' : undefined}
                            step={field.type === 'percent' ? '0.01' : '1'}
                            value={screenForm[field.key] || ''}
                            onChange={(e) => {
                              const { value } = e.target;
                              setScreenForm((p) => ({ ...p, [field.key]: value }));
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                  <div className="qhr-modal-footer">
                    <button type="button" className="qhr-btn-cancel" onClick={() => setScreenModalOpen(false)}>Cancel</button>
                    <button type="submit" className="qhr-btn-primary">Save &amp; Update Table</button>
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
.qhr-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;background:#f7fbf4;color-scheme:light;
  font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qhr-root *{box-sizing:border-box}
.qhr-root h1,.qhr-root h2,.qhr-root h3,.qhr-root p{margin:0;letter-spacing:0;font-family:inherit}
.qhr-root h1,.qhr-root h2,.qhr-root h3{color:#112b14}
.qhr-root button,.qhr-root input,.qhr-root select{font-family:inherit}
.qhr-root button{cursor:pointer}
.qhr-root button:focus-visible,.qhr-root input:focus-visible,.qhr-root select:focus-visible{outline:2px solid #22a648;outline-offset:2px}

.qhr-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:transparent}
.qhr-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qhr-left-rail{position:relative;width:100%;height:100%;padding:12px 0 12px 12px;display:flex;align-items:stretch;min-width:0}
.qhr-main{height:100%;width:100%;min-width:0;padding:12px 18px 18px;background:transparent;overflow-y:auto;display:flex;flex-direction:column;gap:12px}

.qhr-card{background:#ffffff;border:1px solid #d5ecb0;border-radius:14px;padding:12px 14px;
  box-shadow:0 4px 12px rgba(19,51,24,0.04)}

.qhr-card-head{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:10px}
.qhr-section-heading{font-size:15px;font-weight:700;display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.qhr-gri-tag{font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:999px;
  background:#dcfce7;color:#166534;border:1px solid #86efac}
.qhr-company-tag{font-size:11px;font-weight:600;padding:2px 10px;border-radius:999px;
  background:#f3faea;color:#133318;border:1px solid #cbe99c}
.qhr-section-desc{font-size:11px;color:#4b6b4f;margin-top:2px}
.qhr-head-right{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.qhr-total-pill{background:#f3faea;color:#133318;border:1px solid #cbe99c;border-radius:999px;padding:5px 11px;font-size:11px}

.qhr-cust-subtab-strip{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:6px 10px;margin-bottom:12px;
  border-radius:999px;background:linear-gradient(180deg, #eff9e1 0%, #e4f4cf 100%);
  border:1px solid #cce7a8;box-shadow:inset 0 1px 0 rgba(255,255,255,0.85)}
.qhr-cust-subtab-btn{height:34px;padding:0 16px;border-radius:999px;border:1px solid transparent;
  background:transparent;color:#133318;font-size:12px;font-weight:600;line-height:1;
  transition:all 0.16s ease}
.qhr-cust-subtab-btn:hover{background:rgba(255,255,255,0.72);color:#112b14}
.qhr-cust-subtab-btn.is-active{border:1px solid rgba(134,239,172,0.55);border-bottom:2px solid #0d3615;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  box-shadow:0 4px 10px rgba(13,54,21,0.22), inset 0 1px 1px rgba(255,255,255,0.42)}

.qhr-cust-q-list{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:12px;
  background:rgba(255,255,255,0.62);border:1px solid rgba(45,143,64,0.28)}
.qhr-cust-q-row{display:flex;align-items:center;justify-content:space-between;gap:14px;
  padding:6px 4px;border-bottom:1px dashed rgba(45,143,64,0.2)}
.qhr-cust-q-row:last-child{border-bottom:none}
.qhr-cust-q-label{flex:1 1 auto;font-size:12px;font-weight:500;color:#133318;line-height:1.45}
.qhr-cust-q-input{flex:0 0 130px;width:130px;height:32px;padding:0 10px;border:1px solid rgba(143,209,30,0.75);
  border-radius:8px;font-size:12px;font-weight:600;color:#133318;background:rgba(255,255,255,0.88);text-align:right}
.qhr-cust-q-input:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2px rgba(34,166,72,0.15)}

.qhr-subtab-strip{display:inline-flex;align-items:center;flex-wrap:wrap;gap:8px;padding:4px 8px;margin-bottom:12px;
  border-radius:999px;background:#eef8df;border:1px solid #d4ebb0}
.qhr-subtab-btn{height:30px;padding:0 14px;border-radius:999px;border:1px solid transparent;
  background:transparent;color:#133318;font-size:11.5px;font-weight:600;transition:all 0.16s ease}
.qhr-subtab-btn:hover{background:rgba(255,255,255,0.65)}
.qhr-subtab-btn.is-active{border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  box-shadow:0 4px 10px rgba(13,54,21,0.18), inset 0 1px 1px rgba(255,255,255,0.4)}

.qhr-grievance-panel{display:flex;flex-direction:column;gap:12px}
.qhr-grievance-q-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;
  padding:10px 12px;border-radius:11px;background:#f7fcf0;border:1px solid #d7eeaf}
.qhr-grievance-q-label{font-size:12px;font-weight:600;color:#112b14}
.qhr-grievance-select{width:110px;height:32px;padding:0 26px 0 10px;border:1px solid #c6e398;border-radius:9px;
  font-size:12px;font-weight:600;color:#133318;background-color:#ffffff;appearance:none;-webkit-appearance:none;cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%231f4d26' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");background-repeat:no-repeat;background-position:right 9px center;background-size:10px 7px}
.qhr-grievance-form{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:11px;
  background:#fafdf6;border:1px solid #e1f2c5}
.qhr-grievance-submit-row{display:flex;justify-content:flex-end}

.qhr-inline-select{display:inline-flex;align-items:center;gap:6px;background:#f3faea;border:1px solid #cbe99c;
  border-radius:999px;padding:3px 10px;font-size:11px;font-weight:600;color:#1f4d26}
.qhr-inline-select select{border:none;background:transparent;font-size:11px;font-weight:700;color:#112b14;outline:none}

.qhr-two-col{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px 12px}
.qhr-three-col{display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:10px 12px}

.qhr-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.qhr-field label{font-size:11px;font-weight:600;color:#1f4d26}
.qhr-field input,.qhr-field select{width:100%;height:34px;padding:0 10px;border:1px solid #c6e398;border-radius:9px;
  font-size:12px;color:#133318;background-color:#ffffff}
.qhr-field select{appearance:none;-webkit-appearance:none;padding-right:28px;cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%231f4d26' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");background-repeat:no-repeat;background-position:right 10px center;background-size:10px 7px}
.qhr-field select:disabled{background-color:#f3faea;color:#4b6b4f;cursor:not-allowed}
.qhr-field input::placeholder{color:#8aa684}
.qhr-field input:focus,.qhr-field select:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2.5px rgba(34,166,72,0.14)}

.qhr-ohs-grid-wrap{flex:0 0 auto;width:100%;overflow-x:auto;border:1px solid rgba(45,143,64,0.35);border-radius:12px;background:rgba(255,255,255,0.68)}
.qhr-ohs-form-table{width:100%;border-collapse:collapse;font-size:11.5px}
.qhr-ohs-form-table th{background:rgba(219,243,255,0.88);color:#112b14;font-weight:700;padding:8px 10px;
  border-bottom:1px solid rgba(45,143,64,0.28);border-right:1px solid rgba(45,143,64,0.18);text-align:left}
.qhr-ohs-form-table th:last-child{border-right:none}
.qhr-ohs-form-table td{padding:6px 8px;border-bottom:1px solid rgba(45,143,64,0.16);border-right:1px solid rgba(45,143,64,0.16);
  color:#133318;vertical-align:middle}
.qhr-ohs-form-table td:first-child{font-weight:600;color:#1f4d26;min-width:220px}
.qhr-ohs-form-table td:last-child{border-right:none}
.qhr-ohs-form-table tbody tr:last-child td{border-bottom:none}
.qhr-ohs-rate-row td{background:rgba(253,234,224,0.68)}
.qhr-ohs-form-table input{width:100%;height:30px;padding:0 8px;border:1px solid rgba(143,209,30,0.75);border-radius:7px;
  font-size:12px;color:#133318;background:rgba(255,255,255,0.88)}
.qhr-ohs-form-table input:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2px rgba(34,166,72,0.15)}
.qhr-ohs-view-table td:not(:first-child){text-align:center;font-weight:700}

.qhr-sub-box{flex:0 0 auto;display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:12px;
  background:rgba(255,255,255,0.62);border:1px solid rgba(45,143,64,0.32)}
.qhr-sub-title{font-size:12.5px;font-weight:700;color:#134b1e;padding-bottom:4px;border-bottom:1px solid rgba(45,143,64,0.18)}
.qhr-view-item{display:flex;flex-direction:column;gap:2px;padding:7px 10px;border-radius:8px;
  background:rgba(255,255,255,0.7);border:1px solid rgba(143,209,30,0.45)}
.qhr-view-item span{font-size:10.5px;font-weight:600;color:#4b6b4f}
.qhr-view-item strong{font-size:12px;color:#112b14;word-break:break-word}

.qhr-btn-primary{position:relative;overflow:hidden;height:31px;padding:0 13px;
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;border-radius:999px;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  font-size:11px;font-weight:600;white-space:nowrap;line-height:1;
  box-shadow:0 4px 10px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qhr-btn-primary:hover{filter:brightness(1.05)}

.qhr-error{margin-top:2px;font-size:11px;font-weight:600;color:#b91c1c}

.qhr-table-wrap{width:100%;overflow-x:auto;border:1px solid #e6e4de;border-radius:10px}
.qhr-table{width:100%;border-collapse:separate;border-spacing:0;font-size:11px}
.qhr-table th,.qhr-table td{padding:9px 10px;border-bottom:1px solid #eceae4;border-right:1px solid #f1efe9;
  text-align:center;vertical-align:middle;white-space:nowrap;line-height:1.3}
.qhr-table th:last-child,.qhr-table td:last-child{border-right:none}
.qhr-table tbody tr:last-child td{border-bottom:none}
.qhr-table th{background:#e8e6e1;color:#2c2c2a;font-weight:600;font-size:11px}
.qhr-table tbody tr:hover{background:#faf9f6}
.qhr-summary-row td{background:#f5f4f0;font-weight:600;color:#2c2c2a}
.qhr-summary-label{text-align:left !important}
.qhr-inline-num-input{width:110px;height:28px;padding:0 8px;border:1px solid #c6e398;border-radius:7px;
  font-size:11.5px;font-weight:600;color:#133318;background:#ffffff;text-align:center}
.qhr-inline-num-input:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2px rgba(34,166,72,0.14)}
.qhr-row-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;
  border-radius:999px;background:#dcfce7;color:#166534;border:1px solid #86efac;font-weight:700;font-size:11px}
.qhr-empty{text-align:center !important;color:#5c5b57;padding:16px 10px !important;font-size:11px !important;background:#ffffff}

.qhr-cat-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:600;
  background:#dcfce7;color:#166534;border:1px solid #86efac}

.qhr-action-group{display:inline-flex;align-items:center;gap:6px}
.qhr-btn-view{border:1px solid #86efac;background:#dcfce7;color:#166534;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600}
.qhr-btn-view:hover{background:#bbf7d0}

.qhr-btn-remove{border:1px solid #fecaca;background:#fff5f5;color:#b91c1c;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600}
.qhr-btn-remove:hover{background:#fee2e2}

.qhr-modal-backdrop{position:fixed;inset:0;z-index:200;background:linear-gradient(135deg, rgba(17,43,20,0.42), rgba(34,166,72,0.26));
  backdrop-filter:blur(10px) saturate(140%);-webkit-backdrop-filter:blur(10px) saturate(140%);display:flex;align-items:center;justify-content:center;padding:14px}
.qhr-modal-card{width:100%;max-width:680px;max-height:90vh;background:rgba(255,255,255,0.72);
  backdrop-filter:blur(26px) saturate(180%);-webkit-backdrop-filter:blur(26px) saturate(180%);
  border:1px solid rgba(255,255,255,0.75);border-radius:18px;
  box-shadow:0 20px 48px rgba(17,43,20,0.24), inset 0 1px 0 rgba(255,255,255,0.75);display:flex;flex-direction:column;overflow:hidden}
.qhr-modal-wide{max-width:780px}
.qhr-modal-header{flex:0 0 auto;background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  border-bottom:1px solid rgba(134,239,172,0.45);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.qhr-modal-header h2{color:#ffffff;font-size:14.5px;font-weight:600}
.qhr-modal-sub{font-size:11px;color:#effbe0;display:inline-block;margin-top:1px}
.qhr-modal-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);
  background:rgba(255,255,255,0.2);color:#ffffff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.qhr-modal-close:hover{background:rgba(255,255,255,0.34)}
.qhr-modal-body{flex:1 1 auto;min-height:0;padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px}
.qhr-modal-footer{flex:0 0 auto;display:flex;justify-content:flex-end;gap:8px;padding-top:12px;margin-top:2px;border-top:1px solid rgba(34,166,72,0.2)}
.qhr-btn-cancel{height:31px;padding:0 14px;border:1px solid rgba(143,209,30,0.7);border-radius:999px;
  background:rgba(255,255,255,0.65);color:#1f4d26;font-size:11px;font-weight:600}
.qhr-btn-cancel:hover{background:rgba(255,255,255,0.9)}
.qhr-modal-body .qhr-field input:not(:focus),.qhr-modal-body .qhr-field select:not(:focus){background-color:rgba(255,255,255,0.78);border-color:rgba(143,209,30,0.6)}
.qhr-modal-body .qhr-error{margin:0;flex:0 0 auto}

@media (max-width:760px){
  .qhr-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qhr-shell,.qhr-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qhr-left-rail{width:100%;height:auto;padding:10px 12px 0}
  .qhr-main{height:auto;padding:12px 12px}
  .qhr-two-col,.qhr-three-col{grid-template-columns:1fr}
  .qhr-cust-subtab-strip{border-radius:16px}
  .qhr-cust-q-row{flex-direction:column;align-items:stretch;gap:6px}
  .qhr-cust-q-input{flex:0 0 auto;width:100%;text-align:left}
  .qhr-modal-footer{flex-direction:column-reverse}
}
`;