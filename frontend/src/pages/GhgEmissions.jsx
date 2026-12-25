// File: src/pages/GhgEmissions.jsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import EnvironmentTopHeader from '../components/EnvironmentTopHeader';

const NAV_ROUTES = {
  dashboard: '/dashboard',
  environment: '/environment',
  hr: '/hr',
  marketing: '/marketing',
  procurement: '/procurement',
  travel: '/travel'
};

const GHG_SCOPE_TABS = [
  { id: 'scope-1', label: 'Scope 1' },
  { id: 'scope-2', label: 'Scope 2' },
  { id: 'scope-3', label: 'Scope 3' },
  { id: 'avoided-ghg', label: 'Avoided GHG (Solar)' }
];

// Scopes whose tab opens a dropdown with an overview and one page per category
const MENU_SCOPES = ['scope-1', 'scope-3'];

const GHG_CATEGORIES_BY_SCOPE = {
  'scope-1': [
    {
      id: 'gen-diesel',
      label: 'Emissions from Generators (Diesel)',
      unit: 'L',
      factor: 2.927082,
      energyKey: 'gen-diesel'
    },
    {
      id: 'own-veh-road-diesel',
      label: 'Emissions from Own Vehicles (Diesel, Road)',
      unit: 'L',
      factor: 2.956361717,
      energyKey: 'own-veh-road-diesel'
    },
    {
      id: 'own-veh-road-petrol',
      label: 'Emissions from Own Vehicles (Petrol, Road)',
      unit: 'L',
      factor: 2.349509936,
      energyKey: 'own-veh-road-petrol'
    },
    {
      id: 'own-veh-offroad-diesel',
      label: 'Emissions from Own Vehicles (Diesel, Off-Road)',
      unit: 'L',
      factor: 2.956361717,
      energyKey: 'own-veh-offroad-diesel'
    },
    {
      id: 'total-own-veh-road-diesel',
      label: 'Total Emissions from Own Vehicles (Diesel, Road)',
      unit: 'L',
      factor: 2.956361717,
      energyKey: 'total-own-veh-road-diesel'
    },
    {
      id: 'mgr-fuel-petrol',
      label: 'Emissions from Company-Paid Fuel for Managers (Petrol)',
      unit: 'L',
      factor: 2.349509936,
      energyKey: 'mgr-fuel-petrol'
    },
    {
      id: 'mgr-fuel-diesel',
      label: 'Emissions from Company-Paid Fuel for Managers (Diesel)',
      unit: 'L',
      factor: 2.956361717,
      energyKey: 'mgr-fuel-diesel'
    },
    {
      id: 'refrigerant-leakage',
      label: 'Emissions from Refrigerant Leakage/Refilling',
      unit: 'kg',
      factor: '',
      energyKey: null
    },
    {
      id: 'fire-extinguishers',
      label: 'Emissions from Fire Extinguishers (Leakage/Refilling)',
      unit: 'kg',
      factor: 1,
      energyKey: null
    }
  ],
  'scope-2': [
    {
      id: 'electricity-consumption',
      label: 'Emission from Electricity Consumption',
      unit: 'kWh',
      factor: 0.4242,
      energyKey: 'electricity-consumption'
    }
  ],
  'scope-3': [
    {
      id: 'business-air-travel',
      label: 'Emissions from Business Air Travel',
      unit: 'tCO₂e',
      factor: '',
      energyKey: null
    },
    {
      id: 'third-party-transport',
      label: 'Emissions from Third-Party Transportation',
      unit: 'km',
      factor: '',
      energyKey: null
    },
    {
      id: 'water-supply',
      label: 'Emissions from Water Supply',
      unit: 'm³',
      factor: 0.14847,
      energyKey: null
    },
    {
      id: 'purchased-goods-services',
      label: 'Emissions from Purchased Goods and Services',
      unit: 'LKR / Unit',
      factor: '',
      energyKey: null
    },
    {
      id: 'upstream-transport',
      label: 'Emissions from Upstream Transportation',
      unit: 'USD',
      factor: '',
      energyKey: null
    },
    {
      id: 'employee-commuting',
      label: 'Emissions from Employee Commuting',
      unit: 'km',
      factor: '',
      energyKey: null
    },
    {
      id: 'service-provider-commuting',
      label: 'Emissions from Service Provider Commuting',
      unit: 'km',
      factor: '',
      energyKey: null
    },
    {
      id: 'electricity-td-loss',
      label: 'Emission from Electricity T & D Loss',
      unit: 'kWh',
      factor: 0.4242,
      energyKey: null
    }
  ],
  'avoided-ghg': [
    {
      id: 'avoided-solar-electricity',
      label: 'Avoided GHG Emissions from Solar Electricity Generation (tCO₂e)',
      unit: 'kWh',
      factor: 0.6832,
      energyKey: null
    }
  ]
};

const DEFAULT_COMPANIES = ['Hayleys Fentons Limited'];

const DEFAULT_AIRPORTS = [
  'Bandaranaike International Airport',
  'Zhengzhou Xinzheng International Airport(CGO)',
  'Changchun Longjia International Airport(CGQ)',
  'Guangzhou Baiyun International Airport (CAN)',
  'Hazrat Shahjalal International Airport(DAC)',
  'Male Velana International Airport (MLE)',
  'Kunming Changshui International Airport (KMG)',
  'Suvarnabhumi Airport (BKK)',
  'Kempegowda International Airport (BLR)',
  'Shanghai Pudong International Airport (PVG)',
  'Chengdu Tianfu International Airport (TFU)',
  'Singapore Changi Airport (SIN)',
  "Shenzhen Bao'an International Airport (SZX)",
  'Kuala Lumpur International Airport (KUL)',
  'Ninoy Aquino International Airport (MNL)',
  'Dubai International Airport (DXB)',
  'Indira Gandhi International Airport (DEL)',
  'Allama Iqbal International Airport (LHE)',
  'Chhatrapati Shivaji Maharaj International Airport (BOM)',
  'Incheon International Airport (ICN)',
  'Paris Charles de Gaulle Airport (CDG)',
  'Hamad International Airport (DOH)',
  'Xiamen Gaoqi International Airport (XMN)',
  'Entebbe International Airport (EBB)',
  'Jomo Kenyatta International Airport (NBO)',
  'Nanjing Lukou International Airport (NKG)',
  'Pune Airport (PNQ)'
];

const CABIN_CLASS_OPTIONS = ['Economy', 'Business'];
const TRIP_TYPE_OPTIONS = ['One Way', 'Both Way'];
const PAGE_SIZE_OPTIONS = [5, 10, 20, 'All'];

const STORAGE_KEYS = {
  companies: 'qhse_air_travel_companies_v2',
  airports: 'qhse_air_travel_airports_v2'
};

const loadListFromStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    return Array.from(new Set([...fallback, ...parsed]));
  } catch {
    return fallback;
  }
};

const saveListToStorage = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* ignore */
  }
};

const getTodayDateStr = () => new Date().toISOString().slice(0, 10);

const getMonthKeyFromDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return '';
  return dateStr.slice(0, 7);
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

const toNumOrNull = (val) => {
  if (val === '' || val === null || val === undefined) return null;
  const n = Number(val);
  return Number.isNaN(n) ? null : n;
};

// Fire extinguishers and upstream transportation are quantity x factor, with no conversion to tonnes
const getUnitDivisor = (categoryId) =>
  categoryId === 'fire-extinguishers' || categoryId === 'upstream-transport' ? 1 : 1000;

const calculateTco2e = (activityVal, factorVal, divisor = 1000) => {
  const act = Number(activityVal);
  const fac = Number(factorVal);
  if (
    activityVal === '' ||
    activityVal === null ||
    activityVal === undefined ||
    factorVal === '' ||
    factorVal === null ||
    factorVal === undefined ||
    Number.isNaN(act) ||
    Number.isNaN(fac)
  ) {
    return '';
  }
  return String(parseFloat(((act * fac) / divisor).toFixed(4)));
};

const formatTco2e = (val) => {
  if (val === '' || val === null || val === undefined || Number.isNaN(Number(val))) {
    return '-';
  }
  return String(parseFloat(Number(val).toFixed(4)));
};

const getSyncedEnergyTotals = () => {
  try {
    const raw = localStorage.getItem('qhse_energy_totals_for_ghg');
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return {};
};

// Type-to-search airport picker. Only a name from the list can be selected.
function AirportSelect({ id, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef(null);

  const q = query.trim().toLowerCase();
  const rank = (name) => {
    const n = name.toLowerCase();
    if (n.startsWith(q)) return 0;
    return n.split(/[\s(]+/).some((word) => word.startsWith(q)) ? 1 : 2;
  };
  const matches = q
    ? options.filter((name) => name.toLowerCase().includes(q)).sort((a, b) => rank(a) - rank(b))
    : options;

  useEffect(() => {
    if (open) listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const openList = () => {
    if (open) return;
    setQuery('');
    setActive(Math.max(options.indexOf(value), 0));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  const pick = (name) => {
    onChange(name);
    close();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return openList();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => Math.min(Math.max(i + step, 0), Math.max(matches.length - 1, 0)));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      if (matches[active]) pick(matches[active]);
    } else if (e.key === 'Escape' && open) {
      e.stopPropagation();
      close();
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        autoComplete="off"
        placeholder={open ? 'Type airport name or code' : ''}
        value={open ? query : value}
        onFocus={openList}
        onClick={openList}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (q && matches.length === 1) pick(matches[0]);
          else close();
        }}
      />
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          ref={listRef}
          onMouseDown={(e) => e.preventDefault()}
          style={{
            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 30,
            margin: '4px 0 0', padding: 4, listStyle: 'none', maxHeight: 220, overflowY: 'auto',
            background: '#fff', color: '#111827', border: '1px solid #d1d5db', borderRadius: 9,
            boxShadow: '0 10px 24px rgba(0,0,0,0.14)', fontSize: 12
          }}
        >
          {matches.length === 0 ? (
            <li style={{ padding: '7px 8px', color: '#6b7280' }}>No airport found</li>
          ) : (
            matches.map((name, i) => (
              <li
                key={name}
                role="option"
                aria-selected={name === value}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(name)}
                style={{ padding: '7px 8px', borderRadius: 6, cursor: 'pointer', background: i === active ? '#e8f5e9' : 'transparent' }}
              >
                {name}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

// Third-party vehicle emission factors (kg CO2e per km), by fuel type
const THIRD_PARTY_VEHICLES = [
  { name: 'Motorcycle', fuels: { Petrol: 0.0324 } },
  { name: 'Three Wheelers', fuels: { Petrol: 0.1135 } },
  { name: 'Car', fuels: { Petrol: 0.142, Diesel: 0.121 } },
  { name: 'Double Cab', fuels: { Diesel: 0.195 } },
  { name: 'Van', fuels: { Diesel: 0.209 } },
  { name: 'Bus', fuels: { Diesel: 0.01516 } },
  { name: 'Train', fuels: { Diesel: 0.00798 } },
  { name: 'Freight Vehicles-LDV (<3.5T)', fuels: { Diesel: 0.307 } },
  { name: 'Freight Vehicles-MDV (<12T)', fuels: { Diesel: 0.5928 } },
  { name: 'Freight Vehicles-HDV (>12 T)', fuels: { Diesel: 0.7375 } }
];

// Upstream transportation factors (kg CO2e per USD of expenditure)
const UPSTREAM_TRANSPORT_FACTORS = {
  'Road Transportation': 0.162,
  'Sea Freight': 0.816,
  'Air Freight': 0.644
};

// Employee commuting: default both-way distance (km) and factor (kg CO2e per km) per mode
const COMMUTE_MODES = {
  Bus: { distance: 9050.4, factor: 0.015 },
  'Staff Transport': { distance: 2933.4, factor: 0.015 },
  Walking: { distance: 189, factor: 0 },
  Van: { distance: 41, factor: 0.209 },
  Car: { distance: 1747.2, factor: 0.142 },
  Motorbike: { distance: 5369.8, factor: 0.032 },
  'Tuk Tuk': { distance: 389.6, factor: 0.114 }
};
const DEFAULT_WORKING_DAYS = 22;

// Employee and service provider commuting share the same form and calculation
const COMMUTE_CATEGORY_IDS = ['employee-commuting', 'service-provider-commuting'];

// The distance data covers the employees WITHOUT a fuel allowance (entered manually).
// Their emission is scaled up to every employee in the company.
const computeCommute = (f) => {
  const withoutFuel = Number(f.employeeNoFuel) || 0;
  const total = Number(f.employeeTotal) || 0;
  const distance = (Number(f.bothDistance) || 0) * (Number(f.workingDays) || 0);
  const groupKg = distance * (Number(f.emissionFactor) || 0);
  const kg = withoutFuel > 0 ? (groupKg * total) / withoutFuel : 0;
  return {
    withoutFuel,
    distance: parseFloat(distance.toFixed(2)),
    groupKg: parseFloat(groupKg.toFixed(2)),
    kg: parseFloat(kg.toFixed(2)),
    tCo2e: parseFloat((kg / 1000).toFixed(6))
  };
};

// Refrigerant emission factors (kg CO2e per kg refilled)
const REFRIGERANT_FACTORS = { R410A: 2255.5, R22: 1810 };

// Bus emissions are per passenger, so the factor is multiplied by the passenger count
const getEffectiveFactor = (vehicleType, factor, passengers) =>
  vehicleType === 'Bus' ? Number(factor) * (Number(passengers) || 0) : factor;

// Third-party figures are shown in kg CO2e (km x factor, x passengers for a bus)
const formatThirdPartyKg = (km, factor, vehicleType, passengers) =>
  String(parseFloat(((Number(km) || 0) * Number(getEffectiveFactor(vehicleType, factor, passengers))).toFixed(4)));

const getThirdPartySelection = (vehicleName, fuelName) => {
  const vehicle = THIRD_PARTY_VEHICLES.find((v) => v.name === vehicleName) || THIRD_PARTY_VEHICLES[0];
  const fuels = Object.keys(vehicle.fuels);
  const fuelType = fuels.includes(fuelName) ? fuelName : fuels[0];
  return { vehicleType: vehicle.name, fuelType, emissionFactor: String(vehicle.fuels[fuelType]) };
};

const createEmptyGhgForm = (
  scopeId,
  categoryOverride = null,
  companies = DEFAULT_COMPANIES,
  airports = DEFAULT_AIRPORTS
) => {
  const categories = GHG_CATEGORIES_BY_SCOPE[scopeId] || GHG_CATEGORIES_BY_SCOPE['scope-1'];
  const selectedCat = categoryOverride || categories[0];
  const syncedTotals = getSyncedEnergyTotals();

  const syncedActivity =
    selectedCat.energyKey && syncedTotals[selectedCat.energyKey] !== undefined
      ? String(syncedTotals[selectedCat.energyKey])
      : '0';
  const defaultFactor =
    selectedCat.factor !== '' && selectedCat.factor !== undefined
      ? String(selectedCat.factor)
      : '0';

  const isAirTravel =
    scopeId === 'scope-3' && selectedCat.id === 'business-air-travel';

  const thirdParty =
    selectedCat.id === 'third-party-transport' ? getThirdPartySelection() : null;

  return {
    date: getTodayDateStr(),
    categoryId: selectedCat.id,
    categoryLabel: selectedCat.label,
    activityUnit: selectedCat.unit,
    activityValue: isAirTravel ? '0' : syncedActivity,
    emissionFactor: defaultFactor,
    tco2e: isAirTravel ? '' : calculateTco2e(syncedActivity, defaultFactor),
    manualTco2e: isAirTravel,
    notes: '',
    invoiceNo: '',
    company: companies[0] || 'Hayleys Fentons Limited',
    departureAirport: airports[0] || 'Bandaranaike International Airport',
    arrivalAirport: airports[1] || airports[0] || 'Zhengzhou Xinzheng International Airport(CGO)',
    transitAirports: 'N/A',
    passengers: '1',
    cabinClass: 'Economy',
    tripType: 'One Way',
    vehicleType: '',
    fuelType: '',
    refrigerantType: selectedCat.id === 'refrigerant-leakage' ? 'R410A' : '',
    transportType: selectedCat.id === 'upstream-transport' ? 'Road Transportation' : '',
    commuteMode: COMMUTE_CATEGORY_IDS.includes(selectedCat.id) ? 'Bus' : '',
    employeeTotal: '',
    employeeNoFuel: '',
    bothDistance: COMMUTE_CATEGORY_IDS.includes(selectedCat.id) ? String(COMMUTE_MODES.Bus.distance) : '',
    workingDays: COMMUTE_CATEGORY_IDS.includes(selectedCat.id) ? String(DEFAULT_WORKING_DAYS) : '',
    ...(COMMUTE_CATEGORY_IDS.includes(selectedCat.id) && {
      emissionFactor: String(COMMUTE_MODES.Bus.factor),
      tco2e: '0'
    }),
    sourceType: selectedCat.id === 'purchased-goods-services' ? 'Local' : '',
    ...(selectedCat.id === 'upstream-transport' && {
      emissionFactor: String(UPSTREAM_TRANSPORT_FACTORS['Road Transportation'])
    }),
    ...(selectedCat.id === 'refrigerant-leakage' && { emissionFactor: String(REFRIGERANT_FACTORS.R410A) }),
    ...(thirdParty && { ...thirdParty, activityValue: '', tco2e: '' })
  };
};

export default function GhgEmissions() {
  const navigate = useNavigate();
  const [navExpanded, setNavExpanded] = useState(false);
  const [activeScope, setActiveScope] = useState('scope-1');
  const [scope3MenuOpen, setScope3MenuOpen] = useState(false);
  const [scope3PageView, setScope3PageView] = useState('overview');
  const scope3DropdownRef = useRef(null);

  const [companies, setCompanies] = useState(() =>
    loadListFromStorage(STORAGE_KEYS.companies, DEFAULT_COMPANIES)
  );
  const [airports, setAirports] = useState(() =>
    loadListFromStorage(STORAGE_KEYS.airports, DEFAULT_AIRPORTS)
  );

  const [addingCompany, setAddingCompany] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');

  const [addingDeparture, setAddingDeparture] = useState(false);
  const [newDepartureName, setNewDepartureName] = useState('');

  const [entriesByScope, setEntriesByScope] = useState({
    'scope-1': [],
    'scope-2': [],
    'scope-3': [],
    'avoided-ghg': []
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [lockCategoryInModal, setLockCategoryInModal] = useState(false);
  const [form, setForm] = useState(() =>
    createEmptyGhgForm('scope-1', null, DEFAULT_COMPANIES, DEFAULT_AIRPORTS)
  );
  const [formError, setFormError] = useState('');

  const [viewEntry, setViewEntry] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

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

  const handleSelectTab = (tabId) => {
    const targetPath = NAV_ROUTES[tabId];
    if (targetPath) navigate(targetPath);
  };

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        scope3DropdownRef.current &&
        !scope3DropdownRef.current.contains(e.target)
      ) {
        setScope3MenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const activeScopeTab =
    GHG_SCOPE_TABS.find((t) => t.id === activeScope) || GHG_SCOPE_TABS[0];
  const scopeCategories =
    GHG_CATEGORIES_BY_SCOPE[activeScope] || GHG_CATEGORIES_BY_SCOPE['scope-1'];
  const currentCategoryConfig =
    scopeCategories.find((c) => c.id === form.categoryId) || scopeCategories[0];

  const isScope3 = activeScope === 'scope-3';
  const isMenuScope = MENU_SCOPES.includes(activeScope);
  const menuCategories = isMenuScope ? GHG_CATEGORIES_BY_SCOPE[activeScope] : [];
  const isScopeSubPage = isMenuScope && scope3PageView !== 'overview';
  const activeMenuCategory = menuCategories.find((c) => c.id === scope3PageView);

  const isAirTravelTable = isScope3 && scope3PageView === 'business-air-travel';
  const isAirTravelModal = isScope3 && form.categoryId === 'business-air-travel';
  const isThirdPartyTable = isScope3 && scope3PageView === 'third-party-transport';
  const isFireTable = activeScope === 'scope-1' && scope3PageView === 'fire-extinguishers';
  const isFireModal = form.categoryId === 'fire-extinguishers';
  const isRefrigerantTable = activeScope === 'scope-1' && scope3PageView === 'refrigerant-leakage';
  const hideNotesTable = isFireTable || isRefrigerantTable;
  const hideNotesModal = isFireModal || form.categoryId === 'refrigerant-leakage';
  const isThirdPartyModal = isScope3 && form.categoryId === 'third-party-transport';

  const isActivitySynced = Boolean(currentCategoryConfig?.energyKey);
  const isRefrigerantModal = form.categoryId === 'refrigerant-leakage';
  const isUpstreamModal = form.categoryId === 'upstream-transport';
  const isPurchasedModal = form.categoryId === 'purchased-goods-services';
  const isCommuteModal = COMMUTE_CATEGORY_IDS.includes(form.categoryId);
  const isServiceProviderModal = form.categoryId === 'service-provider-commuting';
  const isCommuteTable = isScope3 && COMMUTE_CATEGORY_IDS.includes(scope3PageView);
  const commuteResult = computeCommute(form);
  const isPurchasedTable = isScope3 && scope3PageView === 'purchased-goods-services';
  const isFactorLocked =
    isRefrigerantModal ||
    isUpstreamModal ||
    currentCategoryConfig?.factor !== '' && currentCategoryConfig?.factor !== undefined;

  useEffect(() => {
    const refreshSyncedActivity = () => {
      if (!modalOpen) return;
      const cats = GHG_CATEGORIES_BY_SCOPE[activeScope] || GHG_CATEGORIES_BY_SCOPE['scope-1'];
      const matched = cats.find((c) => c.id === form.categoryId) || cats[0];
      if (!matched?.energyKey) return;

      const syncedTotals = getSyncedEnergyTotals();
      if (syncedTotals[matched.energyKey] === undefined) return;

      const nextActivity = String(syncedTotals[matched.energyKey]);
      setForm((prev) => ({
        ...prev,
        activityValue: nextActivity,
        tco2e: prev.manualTco2e
          ? prev.tco2e
          : calculateTco2e(nextActivity, prev.emissionFactor)
      }));
    };

    window.addEventListener('storage', refreshSyncedActivity);
    window.addEventListener('qhse-ghg-sync', refreshSyncedActivity);
    return () => {
      window.removeEventListener('storage', refreshSyncedActivity);
      window.removeEventListener('qhse-ghg-sync', refreshSyncedActivity);
    };
  }, [modalOpen, activeScope, form.categoryId]);

  const resetInlineAddStates = () => {
    setAddingCompany(false);
    setNewCompanyName('');
    setAddingDeparture(false);
    setNewDepartureName('');
  };

  const handleScopeTabClick = (scopeId) => {
    if (MENU_SCOPES.includes(scopeId)) {
      if (activeScope === scopeId) {
        setScope3MenuOpen((prev) => !prev);
        return;
      }
      setActiveScope(scopeId);
      setScope3PageView('overview');
      setScope3MenuOpen(true);
      setSelectedMonth('all');
      setSelectedCategoryFilter('all');
      setCurrentPage(1);
      setFormError('');
      setForm((prev) => ({
        ...createEmptyGhgForm(scopeId, null, companies, airports),
        date: prev.date || getTodayDateStr()
      }));
      return;
    }

    setScope3MenuOpen(false);
    setScope3PageView('overview');
    setActiveScope(scopeId);
    setSelectedMonth('all');
    setSelectedCategoryFilter('all');
    setCurrentPage(1);
    setFormError('');
    setForm((prev) => ({
      ...createEmptyGhgForm(scopeId, null, companies, airports),
      date: prev.date || getTodayDateStr()
    }));
  };

  const handleSelectSubPage = (viewId, scopeId = activeScope) => {
    const scopeCategories = GHG_CATEGORIES_BY_SCOPE[scopeId] || [];
    setActiveScope(scopeId);
    setScope3PageView(viewId);
    setScope3MenuOpen(false);
    setSelectedMonth('all');
    setSelectedCategoryFilter(viewId === 'overview' ? 'all' : viewId);
    setCurrentPage(1);
    setFormError('');

    const targetCat =
      viewId !== 'overview'
        ? scopeCategories.find((c) => c.id === viewId) || scopeCategories[0]
        : scopeCategories[0];

    setForm((prev) => ({
      ...createEmptyGhgForm(scopeId, targetCat, companies, airports),
      date: prev.date || getTodayDateStr()
    }));
  };

  const openModal = (categoryIdOverride = null, shouldLockCategory = false) => {
    const cats = GHG_CATEGORIES_BY_SCOPE[activeScope] || GHG_CATEGORIES_BY_SCOPE['scope-1'];
    const targetId =
      categoryIdOverride ||
      (isScopeSubPage ? scope3PageView : selectedCategoryFilter);

    const targetCat =
      targetId && targetId !== 'all' && targetId !== 'overview'
        ? cats.find((c) => c.id === targetId) || cats[0]
        : cats[0];

    resetInlineAddStates();
    setLockCategoryInModal(Boolean(shouldLockCategory || isScopeSubPage));
    setForm({
      ...createEmptyGhgForm(activeScope, targetCat, companies, airports),
      date: getTodayDateStr()
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    resetInlineAddStates();
    setFormError('');
    setModalOpen(false);
  };

  const handleCategoryChange = (nextCategoryId) => {
    const matched = scopeCategories.find((c) => c.id === nextCategoryId) || scopeCategories[0];
    const base = createEmptyGhgForm(activeScope, matched, companies, airports);
    setForm((prev) => ({
      ...base,
      date: prev.date || getTodayDateStr(),
      notes: prev.notes,
      invoiceNo: prev.invoiceNo,
      company: prev.company,
      departureAirport: prev.departureAirport,
      arrivalAirport: prev.arrivalAirport,
      transitAirports: prev.transitAirports,
      passengers: prev.passengers,
      cabinClass: prev.cabinClass,
      tripType: prev.tripType
    }));
    if (formError) setFormError('');
  };

  const handleInputChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError('');
  };

  const handleVehicleChange = (vehicleName, fuelName) => {
    setForm((prev) => {
      const selection = getThirdPartySelection(vehicleName, fuelName);
      return {
        ...prev,
        ...selection,
        tco2e: calculateTco2e(
          prev.activityValue,
          getEffectiveFactor(selection.vehicleType, selection.emissionFactor, prev.passengers)
        )
      };
    });
    if (formError) setFormError('');
  };

  const handleRefrigerantTypeChange = (type) => {
    const factor = String(REFRIGERANT_FACTORS[type]);
    setForm((prev) => ({
      ...prev,
      refrigerantType: type,
      emissionFactor: factor,
      tco2e: calculateTco2e(prev.activityValue, factor)
    }));
    if (formError) setFormError('');
  };

  const handleTransportTypeChange = (type) => {
    const factor = String(UPSTREAM_TRANSPORT_FACTORS[type]);
    setForm((prev) => ({
      ...prev,
      transportType: type,
      emissionFactor: factor,
      tco2e: calculateTco2e(prev.activityValue, factor, 1)
    }));
    if (formError) setFormError('');
  };

  const updateCommuteForm = (patch) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      return { ...next, tco2e: String(computeCommute(next).tCo2e) };
    });
    if (formError) setFormError('');
  };

  const handleCommuteModeChange = (mode) => {
    updateCommuteForm({
      commuteMode: mode,
      bothDistance: String(COMMUTE_MODES[mode].distance),
      emissionFactor: String(COMMUTE_MODES[mode].factor)
    });
  };

  const handleBusPassengersChange = (value) => {
    setForm((prev) => ({
      ...prev,
      passengers: value,
      tco2e: calculateTco2e(
        prev.activityValue,
        getEffectiveFactor(prev.vehicleType, prev.emissionFactor, value)
      )
    }));
    if (formError) setFormError('');
  };

  const handleActivityChange = (value) => {
    setForm((prev) => ({
      ...prev,
      activityValue: value,
      tco2e: prev.manualTco2e
        ? prev.tco2e
        : calculateTco2e(
            value,
            getEffectiveFactor(prev.vehicleType, prev.emissionFactor, prev.passengers),
            getUnitDivisor(prev.categoryId)
          )
    }));
    if (formError) setFormError('');
  };

  const handleFactorChange = (value) => {
    setForm((prev) => ({
      ...prev,
      emissionFactor: value,
      tco2e: prev.manualTco2e
        ? prev.tco2e
        : calculateTco2e(prev.activityValue, value, getUnitDivisor(prev.categoryId))
    }));
    if (formError) setFormError('');
  };

  const handleTco2eChange = (value) => {
    setForm((prev) => ({
      ...prev,
      tco2e: value,
      manualTco2e: true
    }));
    if (formError) setFormError('');
  };

  const handleSaveNewCompany = () => {
    const trimmed = newCompanyName.trim();
    if (!trimmed) return;
    const updated = Array.from(new Set([...companies, trimmed]));
    setCompanies(updated);
    saveListToStorage(STORAGE_KEYS.companies, updated);
    setForm((prev) => ({ ...prev, company: trimmed }));
    setNewCompanyName('');
    setAddingCompany(false);
  };

  const handleSaveNewDepartureAirport = () => {
    const trimmed = newDepartureName.trim();
    if (!trimmed) return;
    const updated = Array.from(new Set([...airports, trimmed]));
    setAirports(updated);
    saveListToStorage(STORAGE_KEYS.airports, updated);
    setForm((prev) => ({ ...prev, departureAirport: trimmed }));
    setNewDepartureName('');
    setAddingDeparture(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const date = form.date || getTodayDateStr();
    const matched =
      scopeCategories.find((c) => c.id === form.categoryId) || scopeCategories[0];
    const isAirTravel =
      activeScope === 'scope-3' && form.categoryId === 'business-air-travel';

    const syncedTotals = getSyncedEnergyTotals();
    const latestActivityRaw =
      matched?.energyKey && syncedTotals[matched.energyKey] !== undefined
        ? syncedTotals[matched.energyKey]
        : form.activityValue;

    const isManualEntry = isAirTravel || form.categoryId === 'purchased-goods-services';
    const isCommuteEntry = COMMUTE_CATEGORY_IDS.includes(form.categoryId);
    const commute = isCommuteEntry ? computeCommute(form) : null;
    const activityVal = commute ? commute.distance : isManualEntry ? 0 : toNumOrNull(latestActivityRaw);
    const factorVal = toNumOrNull(
      matched?.factor !== '' && matched?.factor !== undefined
        ? matched.factor
        : form.emissionFactor
    );

    const computedTco2e = commute
      ? commute.tCo2e
      : isManualEntry
      ? toNumOrNull(form.tco2e)
      : toNumOrNull(
          calculateTco2e(
            activityVal,
            getEffectiveFactor(form.vehicleType, factorVal, Math.max(1, Number(form.passengers) || 1)),
            getUnitDivisor(form.categoryId)
          )
        );

    if (
      !date ||
      !form.categoryLabel.trim() ||
      (!isManualEntry && (activityVal === null || activityVal < 0)) ||
      (!isManualEntry && (factorVal === null || factorVal < 0)) ||
      computedTco2e === null ||
      computedTco2e < 0
    ) {
      setFormError(
        isManualEntry
          ? 'Please check Category and Total Emission (tCO₂e).'
          : 'Please check Date, Category, Activity, and CO₂ Emissions.'
      );
      return;
    }

    if (isCommuteEntry) {
      const total = Number(form.employeeTotal) || 0;
      const withoutFuel = Number(form.employeeNoFuel) || 0;
      if (withoutFuel <= 0) {
        setFormError('Please enter the number of employees without a fuel allowance.');
        return;
      }
      if (total < withoutFuel) {
        setFormError('Total employees in the company cannot be less than employees without a fuel allowance.');
        return;
      }
      if ((Number(form.bothDistance) || 0) < 0 || (Number(form.workingDays) || 0) <= 0) {
        setFormError('Please check the both-way distance and average working days.');
        return;
      }
    }

    if (
      isAirTravel &&
      (!form.departureAirport.trim() || !form.arrivalAirport.trim())
    ) {
      setFormError('Please select Departure Airport and Arrival Airport.');
      return;
    }

    const passengersNum = Math.max(1, Number(form.passengers) || 1);

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      monthKey: getMonthKeyFromDate(date),
      scopeId: activeScope,
      categoryId: form.categoryId,
      categoryLabel: form.categoryLabel,
      activityValue: activityVal ?? 0,
      activityUnit: form.activityUnit,
      emissionFactor: factorVal ?? 0,
      tco2e: computedTco2e,
      notes: isAirTravel || COMMUTE_CATEGORY_IDS.includes(form.categoryId) || form.categoryId === 'third-party-transport' || form.categoryId === 'fire-extinguishers' || form.categoryId === 'refrigerant-leakage' ? '' : form.notes.trim(),
      invoiceNo: form.invoiceNo.trim() || '-',
      company: form.company.trim() || companies[0] || 'Hayleys Fentons Limited',
      departureAirport: form.departureAirport.trim() || '-',
      arrivalAirport: form.arrivalAirport.trim() || '-',
      transitAirports: form.transitAirports.trim() || 'N/A',
      passengers: passengersNum,
      cabinClass: form.cabinClass || 'Economy',
      tripType: form.tripType || 'One Way',
      vehicleType: form.vehicleType,
      fuelType: form.fuelType,
      refrigerantType: form.categoryId === 'refrigerant-leakage' ? form.refrigerantType : '',
      transportType: form.categoryId === 'upstream-transport' ? form.transportType : '',
      sourceType: form.categoryId === 'purchased-goods-services' ? form.sourceType : '',
      commute: isCommuteEntry
        ? {
            mode: form.commuteMode,
            employeeTotal: Number(form.employeeTotal) || 0,
            withoutFuel: commute.withoutFuel,
            bothDistance: Number(form.bothDistance) || 0,
            workingDays: Number(form.workingDays) || 0,
            groupKg: commute.groupKg,
            kg: commute.kg
          }
        : null
    };

    setEntriesByScope((prev) => ({
      ...prev,
      [activeScope]: [newEntry, ...(prev[activeScope] || [])]
    }));
    setCurrentPage(1);
    setForm(createEmptyGhgForm(activeScope, matched, companies, airports));
    resetInlineAddStates();
    setFormError('');
    setModalOpen(false);
  };

  const handleDeleteEntry = (id) => {
    setEntriesByScope((prev) => ({
      ...prev,
      [activeScope]: (prev[activeScope] || []).filter((item) => item.id !== id)
    }));
    if (viewEntry?.id === id) setViewEntry(null);
  };

  const currentScopeEntries = entriesByScope[activeScope] || [];

  const availableMonths = Array.from(
    new Set(
      currentScopeEntries
        .map((item) => item.monthKey || getMonthKeyFromDate(item.date))
        .filter(Boolean)
    )
  ).sort((a, b) => b.localeCompare(a));

  const monthFilteredEntries = currentScopeEntries.filter(
    (item) =>
      selectedMonth === 'all' ||
      (item.monthKey || getMonthKeyFromDate(item.date)) === selectedMonth
  );

  const effectiveCategoryFilter = isMenuScope
    ? isScopeSubPage
      ? scope3PageView
      : selectedCategoryFilter
    : selectedCategoryFilter;

  const filteredEntries = monthFilteredEntries.filter(
    (item) =>
      effectiveCategoryFilter === 'all' ||
      item.categoryId === effectiveCategoryFilter
  );

  const totalTco2e = filteredEntries.reduce(
    (sum, item) => sum + (Number(item.tco2e) || 0),
    0
  );

  const menuTotalTco2e = monthFilteredEntries.reduce(
    (sum, item) => sum + (Number(item.tco2e) || 0),
    0
  );

  const menuBreakdown = menuCategories.map((cat) => {
    const rows = monthFilteredEntries.filter((item) => item.categoryId === cat.id);
    const total = rows.reduce((sum, item) => sum + (Number(item.tco2e) || 0), 0);
    const pct = menuTotalTco2e > 0 ? (total / menuTotalTco2e) * 100 : 0;
    return {
      ...cat,
      rows,
      count: rows.length,
      total,
      pct
    };
  });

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

  const paged = slicePage(filteredEntries, currentPage, rowsPerPage);

  const renderStandardRows = (rows, startIndex, isAirTravel) => {
    if (rows.length === 0) {
      return (
        <tr>
          <td colSpan={isAirTravel ? 6 : isFireTable ? 6 : isThirdPartyTable ? 7 : isRefrigerantTable ? 6 : isPurchasedTable ? 5 : isCommuteTable ? 11 : 7} className="qghg-empty">
            No records added yet. Click "+ Add Entry" to add a record.
          </td>
        </tr>
      );
    }
    return rows.map((row, idx) => (
      <tr key={row.id}>
        <td><span className="qghg-row-num">{startIndex + idx + 1}</span></td>
        {isAirTravel ? (
          <>
            <td>{row.invoiceNo || '-'}</td>
            <td>{row.departureAirport || '-'}</td>
            <td>{row.arrivalAirport || '-'}</td>
            <td><strong>{formatTco2e(row.tco2e)} tCO₂e</strong></td>
          </>
        ) : isThirdPartyTable ? (
          <>
            <td><strong>{row.vehicleType || '-'}</strong></td>
            <td>{row.fuelType || '-'}</td>
            <td>{row.vehicleType === 'Bus' ? row.passengers : '-'}</td>
            <td>{row.activityValue} {row.activityUnit}</td>
            <td>{row.emissionFactor}</td>
            <td><strong>{formatThirdPartyKg(row.activityValue, row.emissionFactor, row.vehicleType, row.passengers)} kg</strong></td>
          </>
        ) : isCommuteTable ? (
          <>
            <td><strong>{row.commute?.mode || '-'}</strong></td>
            <td>{row.commute?.withoutFuel ?? '-'}</td>
            <td>{row.commute?.employeeTotal ?? '-'}</td>
            <td>{row.commute?.bothDistance ?? '-'}</td>
            <td>{row.commute?.workingDays ?? '-'}</td>
            <td>{row.emissionFactor}</td>
            <td>{row.commute?.groupKg ?? '-'}</td>
            <td>{row.commute?.kg ?? '-'}</td>
            <td><strong>{formatTco2e(row.tco2e)} tCO₂e</strong></td>
          </>
        ) : isPurchasedTable ? (
          <>
            <td><strong>{row.sourceType ? `${row.sourceType} Purchased Goods and Services` : row.categoryLabel}</strong></td>
            <td><strong>{formatTco2e(row.tco2e)} tCO₂e</strong></td>
            <td>{row.notes || '-'}</td>
          </>
        ) : (
          <>
            <td><strong>{row.categoryLabel}{row.refrigerantType || row.transportType ? ` (${row.refrigerantType || row.transportType})` : ''}</strong></td>
            <td>{row.activityValue} {row.activityUnit}</td>
            <td>{row.emissionFactor}</td>
            <td><strong>{formatTco2e(row.tco2e)} tCO₂e</strong></td>
            {!hideNotesTable && <td>{row.notes || '-'}</td>}
          </>
        )}
        <td>
          <div className="qghg-action-group">
            {isAirTravel && (
              <button
                type="button"
                className="qghg-btn-view"
                onClick={() => setViewEntry(row)}
              >
                View
              </button>
            )}
            <button
              type="button"
              className="qghg-btn-remove"
              onClick={() => handleDeleteEntry(row.id)}
            >
              Remove
            </button>
          </div>
        </td>
      </tr>
    ));
  };

  return (
    <div className="qghg-root">
      <style>{css}</style>

      <div className={`qghg-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qghg-left-rail">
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

        <main className="qghg-main">
          <EnvironmentTopHeader activeKey="ghg" />

          <div className="qghg-head">
            <div>
              <h1>GHG Emissions</h1>
              <p className="qghg-sub">
                Scope 1, Scope 2, Scope 3 &amp; avoided solar GHG emissions records
              </p>
            </div>
          </div>

          <nav className="qghg-pill-bar" aria-label="GHG emission scopes" ref={scope3DropdownRef}>
            {GHG_SCOPE_TABS.map((tab) => {
              const isActive = activeScope === tab.id;

              if (MENU_SCOPES.includes(tab.id)) {
                return (
                  <div key={tab.id} className="qghg-scope3-dd-wrap">
                    <button
                      type="button"
                      onClick={() => handleScopeTabClick(tab.id)}
                      className={`qghg-pill-tab qghg-pill-tab-dd ${isActive ? 'is-active' : ''}`}
                      aria-expanded={isActive && scope3MenuOpen}
                      aria-haspopup="menu"
                    >
                      <span>{tab.label}</span>
                      <span className="qghg-dd-caret" aria-hidden="true">▾</span>
                    </button>

                    {isActive && scope3MenuOpen && (
                      <div className="qghg-scope3-menu" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          className={`qghg-scope3-menu-item ${
                            scope3PageView === 'overview' ? 'is-selected' : ''
                          }`}
                          onClick={() => handleSelectSubPage('overview', tab.id)}
                        >
                          {tab.label} Overview / Dashboard
                        </button>
                        <div className="qghg-menu-divider" />
                        {(GHG_CATEGORIES_BY_SCOPE[tab.id] || []).map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            role="menuitem"
                            className={`qghg-scope3-menu-item ${
                              scope3PageView === cat.id ? 'is-selected' : ''
                            }`}
                            onClick={() => handleSelectSubPage(cat.id, tab.id)}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleScopeTabClick(tab.id)}
                  className={`qghg-pill-tab ${isActive ? 'is-active' : ''}`}
                  aria-pressed={isActive}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <section className="qghg-panel" aria-label={`${activeScopeTab.label} records`}>
            <div className="qghg-card">
              <div className="qghg-card-head">
                <div>
                  <h2>
                    {isScopeSubPage
                      ? `${activeScopeTab.label} — ${activeMenuCategory?.label || 'Category'}`
                      : `${activeScopeTab.label} — Emissions Records`}
                  </h2>
                </div>

                <div className="qghg-head-right">
                  {isScopeSubPage && (
                    <button
                      type="button"
                      className="qghg-btn-cancel"
                      onClick={() => handleSelectSubPage('overview')}
                    >
                      ← {activeScopeTab.label} Overview
                    </button>
                  )}

                  {!isMenuScope && (
                    <label className="qghg-show-select-wrap" htmlFor="ghg-category-filter">
                      <span>Category</span>
                      <select
                        id="ghg-category-filter"
                        className="qghg-month-filter-select"
                        value={selectedCategoryFilter}
                        onChange={(e) => {
                          setSelectedCategoryFilter(e.target.value);
                          setCurrentPage(1);
                        }}
                      >
                        <option value="all">All Categories</option>
                        {scopeCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <label className="qghg-show-select-wrap" htmlFor="ghg-month-filter">
                    <span>Month</span>
                    <select
                      id="ghg-month-filter"
                      className="qghg-month-filter-select"
                      value={selectedMonth}
                      onChange={(e) => {
                        setSelectedMonth(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="all">All Months</option>
                      {availableMonths.map((mKey) => (
                        <option key={mKey} value={mKey}>
                          {formatMonthLabel(mKey)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="qghg-show-select-wrap">
                    <span>Show</span>
                    <select
                      className="qghg-show-select"
                      value={rowsPerPage}
                      onChange={(e) => {
                        const v = e.target.value;
                        setRowsPerPage(v === 'All' ? 'All' : Number(v));
                        setCurrentPage(1);
                      }}
                      aria-label="GHG rows per page"
                    >
                      {PAGE_SIZE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                    <span>rows</span>
                  </label>

                  <button
                    type="button"
                    className="qghg-btn-primary"
                    onClick={() => openModal(isScopeSubPage ? scope3PageView : null, isScopeSubPage)}
                  >
                    + Add {isScopeSubPage ? 'Entry' : `${activeScopeTab.label} Entry`}
                  </button>
                </div>
              </div>

              {isMenuScope && !isScopeSubPage ? (
                <div className="qghg-scope3-dashboard">
                  <div className="qghg-dash-top">
                    <div>
                      <h3>{activeScopeTab.label} Emissions Dashboard</h3>
                      <p className="qghg-subcard-meta">
                        Click any category to open its page • {formatMonthLabel(selectedMonth)}
                      </p>
                    </div>
                    <div className="qghg-dash-kpis">
                      <div className="qghg-kpi-chip">
                        <span>Categories</span>
                        <strong>{menuBreakdown.length}</strong>
                      </div>
                      <div className="qghg-kpi-chip">
                        <span>Records</span>
                        <strong>{monthFilteredEntries.length}</strong>
                      </div>
                      <div className="qghg-kpi-chip is-total">
                        <span>Total {activeScopeTab.label}</span>
                        <strong>{formatTco2e(menuTotalTco2e)} tCO₂e</strong>
                      </div>
                    </div>
                  </div>

                  <div className="qghg-progress-list">
                    {menuBreakdown.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        className="qghg-progress-row"
                        onClick={() => handleSelectSubPage(sec.id)}
                      >
                        <div className="qghg-progress-meta">
                          <span className="qghg-progress-name">{sec.label}</span>
                          <span className="qghg-progress-stats">
                            {sec.count} entries • {formatTco2e(sec.total)} tCO₂e ({sec.pct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="qghg-progress-track">
                          <div
                            className="qghg-progress-fill"
                            style={{ width: `${Math.min(100, sec.pct)}%` }}
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div className="qghg-table-wrap">
                    <table className="qghg-table">
                      <thead>
                        <tr>
                          <th>No.</th>
                          {isAirTravelTable ? (
                            <>
                              <th>Invoice / Ticket No</th>
                              <th>Departure Airport</th>
                              <th>Arrival Airport</th>
                              <th>tCO₂e</th>
                            </>
                          ) : isThirdPartyTable ? (
                            <>
                              <th>Vehicle Type</th>
                              <th>Fuel Type</th>
                              <th>Passengers</th>
                              <th>Distance (km)</th>
                              <th>Emission Factor</th>
                              <th>Total Emission Factor</th>
                            </>
                          ) : isCommuteTable ? (
                            <>
                              <th>Vehicle Type</th>
                              <th>Without Fuel Allowance</th>
                              <th>Total Employees</th>
                              <th>Both-Way Distance (km)</th>
                              <th>Avg Working Days</th>
                              <th>Emission Factor</th>
                              <th>Emission Without Fuel Allowance (kg CO₂e)</th>
                              <th>Total Company Emission (kg CO₂e)</th>
                              <th>tCO₂e</th>
                            </>
                          ) : isPurchasedTable ? (
                            <>
                              <th>Purchase Type</th>
                              <th>Total Emission (tCO₂e)</th>
                              <th>Notes</th>
                            </>
                          ) : (
                            <>
                              <th>Emission Source / Category</th>
                              <th>Activity Data</th>
                              <th>Emission Factor</th>
                              <th>tCO₂e</th>
                              {!hideNotesTable && <th>Notes</th>}
                            </>
                          )}
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {renderStandardRows(
                          paged.rows,
                          paged.startIndex,
                          isAirTravelTable
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="qghg-bottom-total-bar">
                    <div className="qghg-bottom-total-left">
                      <span className="qghg-bottom-total-label">
                        Total {isScopeSubPage ? activeMenuCategory?.label : activeScopeTab.label}
                      </span>
                      <span className="qghg-bottom-total-period">({formatMonthLabel(selectedMonth)})</span>
                    </div>

                    <div className="qghg-bottom-total-right">
                      <span className="qghg-bottom-total-count">
                        {filteredEntries.length} {filteredEntries.length === 1 ? 'record' : 'records'}
                      </span>
                      <span className="qghg-bottom-total-value">
                        {isThirdPartyTable
                          ? `${parseFloat(filteredEntries.reduce((sum, r) => sum + Number(formatThirdPartyKg(r.activityValue, r.emissionFactor, r.vehicleType, r.passengers)), 0).toFixed(4))} kg`
                          : `${formatTco2e(totalTco2e)} tCO₂e`}
                      </span>
                    </div>
                  </div>

                  {filteredEntries.length > 0 && (
                    <div className="qghg-pagination">
                      <span className="qghg-page-info">
                        Showing {paged.startIndex + 1}–{paged.startIndex + paged.rows.length} of {filteredEntries.length}
                      </span>
                      <div className="qghg-page-controls">
                        <button
                          type="button"
                          className="qghg-page-btn"
                          disabled={paged.safePage === 1}
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        >
                          Prev
                        </button>
                        {Array.from({ length: paged.totalPages }, (_, i) => i + 1).map((num) => (
                          <button
                            key={num}
                            type="button"
                            className={`qghg-page-btn ${paged.safePage === num ? 'is-active' : ''}`}
                            onClick={() => setCurrentPage(num)}
                          >
                            {num}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="qghg-page-btn"
                          disabled={paged.safePage === paged.totalPages}
                          onClick={() => setCurrentPage((p) => Math.min(paged.totalPages, p + 1))}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {viewEntry && (
            <div
              className="qghg-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ghg-view-title"
              onClick={() => setViewEntry(null)}
            >
              <div className="qghg-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qghg-modal-header">
                  <div>
                    <h2 id="ghg-view-title">Air Travel Record Details</h2>
                    <span className="qghg-modal-sub">{viewEntry.invoiceNo || '-'}</span>
                  </div>
                  <button
                    type="button"
                    className="qghg-modal-close"
                    onClick={() => setViewEntry(null)}
                    aria-label="Close details"
                  >
                    ✕
                  </button>
                </div>

                <div className="qghg-modal-body">
                  <div className="qghg-detail-grid">
                    <div className="qghg-detail-item">
                      <span>Date</span>
                      <strong>{viewEntry.date}</strong>
                    </div>
                    <div className="qghg-detail-item">
                      <span>Invoice / Ticket No</span>
                      <strong>{viewEntry.invoiceNo || '-'}</strong>
                    </div>
                    <div className="qghg-detail-item">
                      <span>Company</span>
                      <strong>{viewEntry.company || '-'}</strong>
                    </div>
                    <div className="qghg-detail-item">
                      <span>Passengers</span>
                      <strong>{viewEntry.passengers ?? '-'}</strong>
                    </div>
                    <div className="qghg-detail-item">
                      <span>Departure Airport</span>
                      <strong>{viewEntry.departureAirport || '-'}</strong>
                    </div>
                    <div className="qghg-detail-item">
                      <span>Arrival Airport</span>
                      <strong>{viewEntry.arrivalAirport || '-'}</strong>
                    </div>
                    <div className="qghg-detail-item">
                      <span>Transit Airports</span>
                      <strong>{viewEntry.transitAirports || 'N/A'}</strong>
                    </div>
                    <div className="qghg-detail-item">
                      <span>Cabin Class</span>
                      <strong>{viewEntry.cabinClass || '-'}</strong>
                    </div>
                    <div className="qghg-detail-item">
                      <span>Trip</span>
                      <strong>{viewEntry.tripType || '-'}</strong>
                    </div>
                    <div className="qghg-detail-item is-highlight">
                      <span>CO₂ Emissions</span>
                      <strong>{formatTco2e(viewEntry.tco2e)} tCO₂e</strong>
                    </div>
                  </div>

                  <div className="qghg-modal-footer">
                    <button
                      type="button"
                      className="qghg-btn-primary"
                      onClick={() => setViewEntry(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {modalOpen && (
            <div
              className="qghg-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ghg-modal-title"
              onClick={closeModal}
            >
              <div className="qghg-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qghg-modal-header">
                  <div>
                    <h2 id="ghg-modal-title">{activeScopeTab.label} — Add Entry</h2>
                    <span className="qghg-modal-sub">{form.categoryLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="qghg-modal-close"
                    onClick={closeModal}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <form className="qghg-modal-body" onSubmit={handleSubmit}>
                  <div className="qghg-two-col">

                    <div className="qghg-field">
                      <label htmlFor="ghg-category">Emission Source / Category <span className="qghg-req">*</span></label>
                      {lockCategoryInModal ? (
                        <input
                          id="ghg-category"
                          type="text"
                          readOnly
                          value={form.categoryLabel}
                        />
                      ) : (
                        <select
                          id="ghg-category"
                          required
                          value={form.categoryId}
                          onChange={(e) => handleCategoryChange(e.target.value)}
                        >
                          {scopeCategories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {isAirTravelModal ? (
                      <>
                        <div className="qghg-field">
                          <label htmlFor="ghg-invoice">Invoice No / Tic Job No / Ticket No</label>
                          <input
                            id="ghg-invoice"
                            type="text"
                            placeholder="e.g. INVHDO2600045999"
                            value={form.invoiceNo}
                            onChange={(e) => handleInputChange('invoiceNo', e.target.value)}
                          />
                        </div>

                        <div className="qghg-field">
                          <div className="qghg-label-row">
                            <label htmlFor="ghg-company">Company</label>
                            <button
                              type="button"
                              className="qghg-inline-add-btn"
                              onClick={() => setAddingCompany((v) => !v)}
                            >
                              {addingCompany ? 'Close' : '+ Add'}
                            </button>
                          </div>
                          <select
                            id="ghg-company"
                            value={form.company}
                            onChange={(e) => handleInputChange('company', e.target.value)}
                          >
                            {companies.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                          {addingCompany && (
                            <div className="qghg-inline-add-box">
                              <input
                                type="text"
                                placeholder="New company name"
                                value={newCompanyName}
                                onChange={(e) => setNewCompanyName(e.target.value)}
                              />
                              <button type="button" className="qghg-inline-save-btn" onClick={handleSaveNewCompany}>
                                Add
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="qghg-field">
                          <div className="qghg-label-row">
                            <label htmlFor="ghg-dep-airport">Departure Airport <span className="qghg-req">*</span></label>
                            <button
                              type="button"
                              className="qghg-inline-add-btn"
                              onClick={() => setAddingDeparture((v) => !v)}
                            >
                              {addingDeparture ? 'Close' : '+ Add'}
                            </button>
                          </div>
                          <AirportSelect
                            id="ghg-dep-airport"
                            value={form.departureAirport}
                            options={airports}
                            onChange={(name) => handleInputChange('departureAirport', name)}
                          />
                          {addingDeparture && (
                            <div className="qghg-inline-add-box">
                              <input
                                type="text"
                                placeholder="New airport name"
                                value={newDepartureName}
                                onChange={(e) => setNewDepartureName(e.target.value)}
                              />
                              <button
                                type="button"
                                className="qghg-inline-save-btn"
                                onClick={handleSaveNewDepartureAirport}
                              >
                                Add
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-arr-airport">Arrival Airport <span className="qghg-req">*</span></label>
                          <AirportSelect
                            id="ghg-arr-airport"
                            value={form.arrivalAirport}
                            options={airports}
                            onChange={(name) => handleInputChange('arrivalAirport', name)}
                          />
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-transit-airport">Transit Airports (if applicable)</label>
                          <input
                            id="ghg-transit-airport"
                            type="text"
                            placeholder="N/A"
                            value={form.transitAirports}
                            onChange={(e) => handleInputChange('transitAirports', e.target.value)}
                          />
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-passengers">Number of Passengers</label>
                          <input
                            id="ghg-passengers"
                            type="number"
                            min="1"
                            step="1"
                            value={form.passengers}
                            onChange={(e) => handleInputChange('passengers', e.target.value)}
                          />
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-cabin">Cabin Class</label>
                          <select
                            id="ghg-cabin"
                            value={form.cabinClass}
                            onChange={(e) => handleInputChange('cabinClass', e.target.value)}
                          >
                            {CABIN_CLASS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-trip">Trip (One Way / Both Way)</label>
                          <select
                            id="ghg-trip"
                            value={form.tripType}
                            onChange={(e) => handleInputChange('tripType', e.target.value)}
                          >
                            {TRIP_TYPE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>

                        <div className="qghg-field" style={{ gridColumn: '1 / -1' }}>
                          <label htmlFor="ghg-tco2e">
                            CO₂ Emissions (tCO₂e) <span className="qghg-req">*</span>
                          </label>
                          <input
                            id="ghg-tco2e"
                            type="number"
                            step="any"
                            min="0"
                            required
                            placeholder="Enter CO₂ emissions in tCO₂e"
                            value={form.tco2e}
                            onChange={(e) => handleTco2eChange(e.target.value)}
                            style={{ borderColor: '#86efac', backgroundColor: '#f3fbf5' }}
                          />
                        </div>
                      </>
                    ) : isThirdPartyModal ? (
                      <>
                        <div className="qghg-field">
                          <label htmlFor="ghg-vehicle">Vehicle Type <span className="qghg-req">*</span></label>
                          <select id="ghg-vehicle" value={form.vehicleType} onChange={(e) => handleVehicleChange(e.target.value)}>
                            {THIRD_PARTY_VEHICLES.map((v) => (
                              <option key={v.name} value={v.name}>{v.name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-fuel">Fuel Type</label>
                          <select id="ghg-fuel" value={form.fuelType} onChange={(e) => handleVehicleChange(form.vehicleType, e.target.value)}>
                            {Object.keys((THIRD_PARTY_VEHICLES.find((v) => v.name === form.vehicleType) || THIRD_PARTY_VEHICLES[0]).fuels).map((fuel) => (
                              <option key={fuel} value={fuel}>{fuel}</option>
                            ))}
                          </select>
                        </div>

                        {form.vehicleType === 'Bus' && (
                          <div className="qghg-field">
                            <label htmlFor="ghg-bus-passengers">Number of Passengers <span className="qghg-req">*</span></label>
                            <input id="ghg-bus-passengers" type="number" step="1" min="1" required value={form.passengers} onChange={(e) => handleBusPassengersChange(e.target.value)} />
                          </div>
                        )}

                        <div className="qghg-field">
                          <label htmlFor="ghg-distance">Distance (km) <span className="qghg-req">*</span></label>
                          <input id="ghg-distance" type="number" step="any" min="0" required placeholder="Enter kilometers" value={form.activityValue} onChange={(e) => handleActivityChange(e.target.value)} />
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-factor">Emission Factor (kg CO₂e / km)</label>
                          <input id="ghg-factor" type="text" readOnly value={form.emissionFactor} />
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-tco2e">Total Emission Factor (kg)</label>
                          <input id="ghg-tco2e" type="text" readOnly value={formatThirdPartyKg(form.activityValue, form.emissionFactor, form.vehicleType, form.passengers)} style={{ borderColor: '#86efac', backgroundColor: '#f3fbf5' }} />
                        </div>

                      </>
                    ) : isCommuteModal ? (
                      <>
                        <div className="qghg-field">
                          <label htmlFor="ghg-emp-nofuel">{isServiceProviderModal ? 'Service Providers Participating in Community Survey' : 'Number of Employees Without Fuel Allowance (survey Base)'} <span className="qghg-req">*</span></label>
                          <input id="ghg-emp-nofuel" type="number" step="1" min="0" value={form.employeeNoFuel} onChange={(e) => updateCommuteForm({ employeeNoFuel: e.target.value })} />
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-commute-mode">Vehicle Type <span className="qghg-req">*</span></label>
                          <select id="ghg-commute-mode" value={form.commuteMode} onChange={(e) => handleCommuteModeChange(e.target.value)}>
                            {Object.keys(COMMUTE_MODES).map((m) => (
                              <option key={m} value={m}>{m}</option>
                            ))}
                          </select>
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-days">Average Working Days per Month <span className="qghg-req">*</span></label>
                          <input id="ghg-days" type="number" step="1" min="0" value={form.workingDays} onChange={(e) => updateCommuteForm({ workingDays: e.target.value })} />
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-both-km">Both-Way Distance (km) <span className="qghg-req">*</span></label>
                          <input id="ghg-both-km" type="number" step="any" min="0" value={form.bothDistance} onChange={(e) => updateCommuteForm({ bothDistance: e.target.value })} />
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-commute-factor">Emission Factor (kg CO₂e / km)</label>
                          <input id="ghg-commute-factor" type="text" readOnly value={form.emissionFactor} />
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-commute-group">Emission for Employees Without Fuel Allowance (kg CO₂e)</label>
                          <input id="ghg-commute-group" type="text" readOnly value={commuteResult.groupKg} />
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-emp-total">{isServiceProviderModal ? 'Total Service Provider Headcount (Reporting Period)' : 'Total Employees without fuel allowancein the Company (Reporting period)'} <span className="qghg-req">*</span></label>
                          <input id="ghg-emp-total" type="number" step="1" min="0" value={form.employeeTotal} onChange={(e) => updateCommuteForm({ employeeTotal: e.target.value })} />
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-commute-kg">Total Company Emission (kg CO₂e)</label>
                          <input id="ghg-commute-kg" type="text" readOnly value={commuteResult.kg} />
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-commute-t">Total Company Emission (tCO₂e)</label>
                          <input id="ghg-commute-t" type="text" readOnly value={commuteResult.tCo2e} />
                        </div>
                      </>
                    ) : isPurchasedModal ? (
                      <>
                        <div className="qghg-field">
                          <label htmlFor="ghg-source-type">Purchase Type <span className="qghg-req">*</span></label>
                          <select id="ghg-source-type" value={form.sourceType} onChange={(e) => handleInputChange('sourceType', e.target.value)}>
                            <option value="Local">Local Purchased Goods and Services</option>
                            <option value="Foreign">Foreign Purchased Goods and Services</option>
                          </select>
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-manual-tco2e">Total Emission (tCO₂e) <span className="qghg-req">*</span></label>
                          <input
                            id="ghg-manual-tco2e"
                            type="number"
                            step="any"
                            min="0"
                            required
                            placeholder="Enter the calculated total emission"
                            value={form.tco2e}
                            onChange={(e) => handleTco2eChange(e.target.value)}
                          />
                        </div>
                        <div className="qghg-field">
                          <label htmlFor="ghg-notes">Notes</label>
                          <input id="ghg-notes" type="text" placeholder="Optional reference or notes" value={form.notes} onChange={(e) => handleInputChange('notes', e.target.value)} />
                        </div>
                      </>
                    ) : (
                      <>
                        {isUpstreamModal && (
                          <div className="qghg-field">
                            <label htmlFor="ghg-transport-type">Transportation Type <span className="qghg-req">*</span></label>
                            <select id="ghg-transport-type" value={form.transportType} onChange={(e) => handleTransportTypeChange(e.target.value)}>
                              {Object.keys(UPSTREAM_TRANSPORT_FACTORS).map((type) => (
                                <option key={type} value={type}>{type}</option>
                              ))}
                            </select>
                          </div>
                        )}
                        {isRefrigerantModal && (
                          <div className="qghg-field">
                            <label htmlFor="ghg-refrigerant">Refrigerant Type <span className="qghg-req">*</span></label>
                            <select id="ghg-refrigerant" value={form.refrigerantType} onChange={(e) => handleRefrigerantTypeChange(e.target.value)}>
                              {Object.keys(REFRIGERANT_FACTORS).map((type) => (
                                <option key={type} value={type}>{type}</option>
                              ))}
                            </select>
                          </div>
                        )}
                        <div className="qghg-field">
                          <label htmlFor="ghg-activity">
                            {isRefrigerantModal || form.categoryId === 'fire-extinguishers' ? 'Refilled Quantity' : isUpstreamModal ? 'Expenditure' : 'Activity'} ({form.activityUnit}) <span className="qghg-req">*</span>
                          </label>
                          <input
                            id="ghg-activity"
                            type="number"
                            step="any"
                            min="0"
                            required
                            readOnly={isActivitySynced}
                            value={form.activityValue}
                            onChange={(e) => handleActivityChange(e.target.value)}
                          />
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-factor">
                            Emission Factor (kg CO₂e / {form.activityUnit}) <span className="qghg-req">*</span>
                          </label>
                          <input
                            id="ghg-factor"
                            type="number"
                            step="any"
                            min="0"
                            required
                            readOnly={isFactorLocked}
                            value={form.emissionFactor}
                            onChange={(e) => handleFactorChange(e.target.value)}
                          />
                        </div>

                        <div className="qghg-field">
                          <label htmlFor="ghg-tco2e">Calculated Emissions (tCO₂e)</label>
                          <input
                            id="ghg-tco2e"
                            type="text"
                            readOnly
                            value={form.tco2e === '' ? '0' : form.tco2e}
                            style={{ borderColor: '#86efac', backgroundColor: '#f3fbf5' }}
                          />
                        </div>

                        {!hideNotesModal && (
                        <div className="qghg-field">
                          <label htmlFor="ghg-notes">Notes</label>
                          <input
                            id="ghg-notes"
                            type="text"
                            placeholder="Optional reference or notes"
                            value={form.notes}
                            onChange={(e) => handleInputChange('notes', e.target.value)}
                          />
                        </div>
                        )}
                      </>
                    )}
                  </div>

                  {formError && <p className="qghg-error">{formError}</p>}

                  <div className="qghg-modal-footer">
                    <button type="button" className="qghg-btn-cancel" onClick={closeModal}>
                      Cancel
                    </button>
                    <button type="submit" className="qghg-btn-primary">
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
.qghg-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;background:#ffffff;color-scheme:light;
  font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qghg-root *{box-sizing:border-box}
.qghg-root h1,.qghg-root h2,.qghg-root h3,.qghg-root p{margin:0;letter-spacing:0;font-family:inherit}
.qghg-root h1,.qghg-root h2,.qghg-root h3{color:#112b14}
.qghg-root button,.qghg-root input,.qghg-root select{font-family:inherit}
.qghg-root button{cursor:pointer}
.qghg-root button:focus-visible,.qghg-root input:focus-visible,.qghg-root select:focus-visible{outline:2px solid #22a648;outline-offset:2px}

.qghg-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:#ffffff}
.qghg-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qghg-left-rail{position:relative;width:100%;height:100%;padding:14px 0 14px 12px;display:flex;align-items:stretch;min-width:0;background:#ffffff}
.qghg-main{height:100%;width:100%;min-width:0;padding:14px 18px 18px;background:#ffffff;overflow-y:auto;display:flex;flex-direction:column;gap:8px}

.qghg-head h1{font-size:19px;font-weight:700;line-height:1.15;color:#112b14}
.qghg-sub{font-size:11px;color:#4b6b4f;font-style:italic;margin-top:2px}

.qghg-pill-bar{position:relative;z-index:30;display:flex;align-items:center;gap:4px;flex-wrap:wrap;width:100%;
  background:#ffffff;border:1px solid #e5e7eb;border-radius:999px;padding:4px}

.qghg-pill-tab{border:none;background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;
  padding:6px 12px;border-radius:999px;white-space:nowrap;line-height:1.15;
  transition:background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease}
.qghg-pill-tab:hover{background:#f9fafb;color:#112b14}
.qghg-pill-tab.is-active{position:relative;overflow:hidden;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  color:#ffffff;border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;
  box-shadow:0 4px 10px rgba(13,54,21,0.22), inset 0 1px 1px rgba(255,255,255,0.42)}

.qghg-scope3-dd-wrap{position:relative;display:inline-flex;align-items:center}
.qghg-pill-tab-dd{display:inline-flex;align-items:center;gap:5px}
.qghg-dd-caret{font-size:10px;line-height:1}

.qghg-scope3-menu{position:absolute;top:calc(100% + 6px);left:0;z-index:80;min-width:310px;
  background:#ffffff;border:1px solid #d1fae5;border-radius:14px;padding:6px;
  box-shadow:0 14px 32px rgba(15,23,42,0.16);display:flex;flex-direction:column;gap:2px}
.qghg-scope3-menu-item{width:100%;text-align:left;border:none;background:#ffffff;color:#133318;
  font-size:11.5px;font-weight:500;padding:8px 11px;border-radius:9px;transition:background 0.15s ease,color 0.15s ease}
.qghg-scope3-menu-item:hover{background:#f3fbf5;color:#14532d}
.qghg-scope3-menu-item.is-selected{background:#dcfce7;color:#14532d;font-weight:700}
.qghg-menu-divider{height:1px;background:#e5e7eb;margin:4px 0}

.qghg-panel{position:relative;z-index:1;display:flex;flex-direction:column;gap:10px}
.qghg-card{background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 14px;
  box-shadow:0 2px 8px rgba(0,0,0,0.03)}
.qghg-card-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.qghg-card-head h2{font-size:13.5px;font-weight:600;line-height:1.2}
.qghg-head-right{display:flex;align-items:center;flex-wrap:wrap;gap:8px}

.qghg-show-select-wrap{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500;color:#4b6b4f}
.qghg-show-select{height:28px;padding:0 8px;border:1px solid #d1d5db;border-radius:999px;background:#ffffff;
  color:#133318;font-size:11px;font-weight:600;cursor:pointer}

.qghg-month-filter-select{height:28px;max-width:220px;padding:0 28px 0 11px;border:1px solid #86efac;border-radius:999px;
  background-color:#f3fbf5;color:#14532d;font-size:11px;font-weight:600;cursor:pointer;appearance:none;-webkit-appearance:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%2314532d' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");
  background-repeat:no-repeat;background-position:right 10px center;background-size:10px 7px}
.qghg-month-filter-select:hover{background-color:#e6f6ec}

.qghg-btn-primary{position:relative;overflow:hidden;height:28px;padding:0 13px;
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;border-radius:999px;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  font-size:11px;font-weight:600;white-space:nowrap;line-height:1;
  box-shadow:0 3px 8px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qghg-btn-primary:hover{filter:brightness(1.05)}

.qghg-subcard-meta{font-size:11px;color:#4b6b4f}

.qghg-scope3-dashboard{margin-top:4px;border:1px solid #bbf7d0;background:#f8fdf9;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:10px}
.qghg-dash-top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qghg-dash-top h3{font-size:13.5px;font-weight:700}
.qghg-dash-kpis{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.qghg-kpi-chip{background:#ffffff;border:1px solid #d1fae5;border-radius:10px;padding:5px 10px;display:flex;flex-direction:column;gap:1px}
.qghg-kpi-chip span{font-size:10px;color:#4b6b4f}
.qghg-kpi-chip strong{font-size:12px;color:#112b14}
.qghg-kpi-chip.is-total{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);border-color:#134b1e}
.qghg-kpi-chip.is-total span,.qghg-kpi-chip.is-total strong{color:#ffffff}

.qghg-progress-list{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:8px 12px}
.qghg-progress-row{width:100%;text-align:left;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;padding:9px 11px;transition:border-color 0.15s ease, box-shadow 0.15s ease}
.qghg-progress-row:hover{border-color:#22a648;box-shadow:0 2px 8px rgba(22,101,52,0.08)}
.qghg-progress-meta{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px}
.qghg-progress-name{font-size:11px;font-weight:600;color:#112b14;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qghg-progress-stats{font-size:10.5px;color:#14532d;font-weight:600;white-space:nowrap}
.qghg-progress-track{width:100%;height:7px;border-radius:999px;background:#e5e7eb;overflow:hidden}
.qghg-progress-fill{height:100%;border-radius:999px;background:linear-gradient(90deg, #2d8f40 0%, #16a34a 100%);transition:width 0.25s ease}

.qghg-table-wrap{width:100%;overflow-x:auto;background:#ffffff}
.qghg-table{width:100%;border-collapse:separate;border-spacing:0;font-size:11px;background:#ffffff}
.qghg-table th,.qghg-table td{padding:7px 8px;border-bottom:1px solid #e5e7eb;white-space:nowrap;line-height:1.25}
.qghg-table td{background:#ffffff;text-align:center;font-size:11px}
.qghg-table th{background:#e6e5e0;color:#111827;font-weight:600;font-size:10.5px;text-align:center;border-bottom:1px solid #d4d3ce}
.qghg-table thead tr:first-child th:first-child{border-top-left-radius:10px}
.qghg-table thead tr:first-child th:last-child{border-top-right-radius:10px}
.qghg-table tbody tr:hover td{background:#fafafa}

.qghg-row-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;
  border-radius:999px;background:#ffffff;color:#166534;border:1px solid #d1d5db;font-weight:700;font-size:11px}

.qghg-empty{text-align:center !important;color:#6b7280;padding:12px 10px !important;font-size:11px !important;background:#ffffff !important}

.qghg-action-group{display:inline-flex;align-items:center;justify-content:center;gap:6px}
.qghg-btn-view{border:1px solid #86efac;background:#f3fbf5;color:#14532d;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;white-space:nowrap;transition:background 0.15s ease}
.qghg-btn-view:hover{background:#dcfce7}

.qghg-btn-remove{border:1px solid #fecaca;background:#ffffff;color:#b91c1c;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;white-space:nowrap;transition:background 0.15s ease}
.qghg-btn-remove:hover{background:#fef2f2}

.qghg-bottom-total-bar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;
  margin-top:10px;padding:9px 13px;border-radius:11px;background:#f3fbf5;border:1px solid #bbf7d0}
.qghg-bottom-total-left{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px}
.qghg-bottom-total-label{font-size:12px;font-weight:700;color:#112b14}
.qghg-bottom-total-period{font-size:11px;font-weight:600;color:#1f4d26}
.qghg-bottom-total-right{display:inline-flex;align-items:center;flex-wrap:wrap;gap:10px}
.qghg-bottom-total-count{font-size:11px;color:#4b6b4f;font-weight:500}
.qghg-bottom-total-value{font-size:13px;font-weight:700;color:#ffffff;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  padding:3px 12px;border-radius:999px;box-shadow:0 2px 6px rgba(13,54,21,0.18)}

.qghg-pagination{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px;padding-top:8px;border-top:1px solid #e5e7eb}
.qghg-page-info{font-size:11px;color:#4b6b4f;font-weight:500}
.qghg-page-controls{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.qghg-page-btn{min-width:30px;height:28px;padding:0 9px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;transition:all 0.15s ease}
.qghg-page-btn:hover:not(:disabled){background:#f9fafb}
.qghg-page-btn:disabled{opacity:0.45;cursor:not-allowed}
.qghg-page-btn.is-active{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border-color:rgba(134,239,172,0.52);color:#ffffff}

.qghg-modal-backdrop{position:fixed;inset:0;z-index:200;background:rgba(15,23,42,0.35);
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}
.qghg-modal-card{width:100%;max-width:720px;max-height:90vh;background:#ffffff;
  border:1px solid #e5e7eb;border-radius:18px;
  box-shadow:0 20px 48px rgba(0,0,0,0.16);display:flex;flex-direction:column;overflow:hidden}
.qghg-modal-header{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  border-bottom:1px solid rgba(134,239,172,0.45);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.qghg-modal-header h2{color:#ffffff;font-size:14.5px;font-weight:600}
.qghg-modal-sub{font-size:11px;color:#effbe0;display:inline-block;margin-top:1px}
.qghg-modal-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);
  background:rgba(255,255,255,0.2);color:#ffffff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.qghg-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:#ffffff}
.qghg-two-col{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px 12px}
.qghg-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.qghg-label-row{display:flex;justify-content:space-between;align-items:center;gap:6px}
.qghg-field label{font-size:11px;font-weight:600;color:#1f4d26}
.qghg-req{color:#dc2626;font-weight:700}
.qghg-inline-add-btn{border:1px solid #86efac;background:#f3fbf5;color:#14532d;border-radius:999px;
  padding:1px 8px;font-size:10px;font-weight:600;line-height:1.4}
.qghg-inline-add-btn:hover{background:#dcfce7}
.qghg-inline-add-box{display:flex;gap:6px;margin-top:4px}
.qghg-inline-add-box input{height:30px;font-size:11px}
.qghg-inline-save-btn{height:30px;padding:0 10px;border-radius:8px;border:none;background:#1e6c2e;color:#ffffff;font-size:11px;font-weight:600;white-space:nowrap}
.qghg-field input,.qghg-field select{width:100%;height:34px;padding:0 10px;border:1px solid #d1d5db;border-radius:9px;
  font-size:12px;color:#133318;background-color:#ffffff;transition:border-color 0.16s ease, box-shadow 0.16s ease}
.qghg-field input[readonly]{background-color:#f9fafb;color:#374151}
.qghg-field select{appearance:none;-webkit-appearance:none;padding-right:28px;cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%231f4d26' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");background-repeat:no-repeat;background-position:right 10px center;background-size:10px 7px}
.qghg-modal-footer{display:flex;justify-content:flex-end;gap:8px;padding-top:12px;margin-top:2px;border-top:1px solid #e5e7eb}
.qghg-btn-cancel{height:31px;padding:0 14px;border:1px solid #d1d5db;border-radius:999px;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600}
.qghg-error{margin:0;font-size:11px;font-weight:600;color:#b91c1c}

.qghg-detail-grid{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px}
.qghg-detail-item{background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:9px 12px;display:flex;flex-direction:column;gap:3px}
.qghg-detail-item span{font-size:10.5px;color:#4b6b4f;font-weight:500}
.qghg-detail-item strong{font-size:12px;color:#112b14;word-break:break-word}
.qghg-detail-item.is-highlight{background:#f3fbf5;border-color:#86efac}
.qghg-detail-item.is-highlight strong{color:#14532d}

@media (max-width:920px){
  .qghg-progress-list{grid-template-columns:1fr}
}
@media (max-width:760px){
  .qghg-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qghg-shell,.qghg-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qghg-left-rail{width:100%;height:auto;padding:10px 12px 0}
  .qghg-main{height:auto;padding:12px}
  .qghg-pill-bar{border-radius:16px}
  .qghg-two-col,.qghg-detail-grid{grid-template-columns:1fr}
  .qghg-modal-footer{flex-direction:column-reverse}
}
`;