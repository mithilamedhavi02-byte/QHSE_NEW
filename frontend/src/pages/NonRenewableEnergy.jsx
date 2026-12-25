// File: NonRenewableEnergy.jsx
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

const NON_RENEWABLE_TABS = [
  { id: 'electricity', label: 'Electricity Consumption' },
  { id: 'own-vehicle', label: 'Own Vehicle Fuel Consumption', hasDropdown: true },
  { id: 'generator', label: 'Generator Fuel Consumption' },
  { id: 'employee-fuel', label: 'Employee Fuel Paid by the Company' }
];

// Excel dataset: Location Type -> Locations/Addresses, Tariff/Non-Tariff & Area (m2)
const EXCEL_ELECTRICITY_LOCATIONS = [
  {
    id: 'ho',
    label: 'HO',
    mode: 'standard',
    zones: [],
    items: [
      { address: '180 - Finance', tariffStatus: 'Non-Tariff', area: '1021' },
      { address: '180/1 - Energynet', tariffStatus: 'Non-Tariff', area: '857' },
      { address: '180/2 - Main panel', tariffStatus: 'Tariff', area: '2640' },
      { address: 'Cafe Pixel', tariffStatus: 'Tariff', area: '141' },
      { address: 'Car Park', tariffStatus: 'Non-Tariff', area: '437' },
      { address: 'HEL', tariffStatus: 'Non-Tariff', area: '584' }
    ]
  },
  {
    id: 'jfi-tower',
    label: 'JFI Tower',
    mode: 'jfi',
    zones: ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'KVA', 'Other Charge'],
    items: [
      { address: '11th Floor', tariffStatus: 'Tariff', area: '1441' },
      { address: '12th Floor', tariffStatus: 'Tariff', area: '1441' }
    ]
  },
  {
    id: 'showrooms',
    label: 'Showrooms/Experience Centers',
    mode: 'standard',
    zones: [],
    items: [
      { address: 'Mobility - Farmers', tariffStatus: 'Non-Tariff', area: '561' },
      { address: 'Mobility - VFS', tariffStatus: 'Tariff', area: '1136' },
      { address: 'Mobility & Solar - Kurana', tariffStatus: 'Non-Tariff', area: '1496' },
      { address: 'Mobility - Jaffna', tariffStatus: 'Non-Tariff', area: '146' },
      { address: 'Solar - Kandy', tariffStatus: 'Non-Tariff', area: '229' },
      { address: 'Solar - Matara', tariffStatus: 'Non-Tariff', area: '57' },
      { address: 'Fentons - Nawala', tariffStatus: 'Non-Tariff', area: '748' }
    ]
  },
  {
    id: 'service-centers',
    label: 'Service centers',
    mode: 'standard',
    zones: [],
    items: [
      { address: '100 - Mobility - Maradana', tariffStatus: 'Tariff', area: '432' },
      { address: '104 - Mobility - Maradana', tariffStatus: 'Non-Tariff', area: '1765' },
      { address: '106 - Mobility - Maradana', tariffStatus: 'Non-Tariff', area: '528' },
      { address: 'Mobility - Bellanthara', tariffStatus: 'Tariff', area: '1224' }
    ]
  },
  {
    id: 'warehouses',
    label: 'Warehouses',
    mode: 'standard',
    zones: [],
    items: [
      { address: '582 - Fentons - Angoda', tariffStatus: 'Non-Tariff', area: '1891' },
      { address: '582/A - Fentons - Angoda', tariffStatus: 'Non-Tariff', area: '1891' },
      { address: 'HEL - Nugegoda', tariffStatus: 'Non-Tariff', area: '1057' }
    ]
  },
  {
    id: 'hardware',
    label: 'Hardware',
    mode: 'standard',
    zones: [],
    items: [
      { address: 'Supply Chain - Galwala', tariffStatus: 'Non-Tariff', area: '119' }
    ]
  },
  {
    id: 'ev-chargers',
    label: 'EV Chargers',
    mode: 'ev',
    zones: [],
    items: [
      { address: 'Charger 01 - Main Panel', tariffStatus: 'EV Charger', area: '' },
      { address: 'Charger 02 - Cafe Pixel', tariffStatus: 'EV Charger', area: '' }
    ]
  }
];

const GENERATOR_LOCATIONS = [
  { id: 'head-office', label: 'Head Office' }
];

const OFF_ROAD_LOCATIONS = [
  { id: 'angoda-warehouse', label: 'Angoda Warehouse' },
  { id: 'nugegoda-warehouse', label: 'Nugegoda Warehouse' }
];

const OFF_ROAD_VEHICLE_TYPES = [
  { id: 'forklift', label: 'Forklift' }
];

const VEHICLE_ROAD_TYPES = [
  { id: 'road', label: 'Road' },
  { id: 'off-road', label: 'Off Road' }
];

const ROAD_VEHICLES = [
  { vehicleNo: 'PA-7941', vehicleType: 'Crew Cab', division: 'SCD' },
  { vehicleNo: 'PD-0916', vehicleType: 'Double Cab', division: 'UPS' },
  { vehicleNo: 'LL-9975', vehicleType: '10 1/2 Open lorry', division: 'Solar' },
  { vehicleNo: 'PG-9095', vehicleType: 'Double Cab', division: 'General' },
  { vehicleNo: 'PL-8001', vehicleType: 'Double Cab', division: 'Solar' },
  { vehicleNo: 'PL-8009', vehicleType: 'Double Cab', division: 'Solar' },
  { vehicleNo: 'PN-8008', vehicleType: 'Double Cab', division: 'Solar' },
  { vehicleNo: 'DAH-8746', vehicleType: 'Dimo Batta', division: 'Solar R - After Sale (Jaffna)' },
  { vehicleNo: 'DAH-8747', vehicleType: 'Dimo Batta', division: 'Solar R - After Sales (Kandy)' },
  { vehicleNo: 'DAH-8748', vehicleType: 'Dimo Batta', division: 'Solar R - After Sale (Colombo)' },
  { vehicleNo: 'DAH-8749', vehicleType: 'Dimo Batta', division: "Solar R - After Sale (K'gala)" },
  { vehicleNo: 'DAH-8750', vehicleType: 'Dimo Batta', division: 'Solar R - After Sale (Kurana)' },
  { vehicleNo: 'DAH-8751', vehicleType: 'Dimo Batta', division: 'Solar Propaganda Truck' },
  { vehicleNo: 'DAH-8752', vehicleType: 'Dimo Batta', division: 'Solar R - After Sale (Colombo)' },
  { vehicleNo: 'DAH-8754', vehicleType: 'Dimo Batta', division: 'BT' },
  { vehicleNo: 'DAH-8755', vehicleType: 'Dimo Batta', division: 'Solar R - After Sale (Matara)' },
  { vehicleNo: 'DAH-8756', vehicleType: 'Dimo Batta', division: 'MEP AMC' }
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

// Strictly filter sub-locations by Tariff / Non-Tariff
const getFilteredSubLocations = (group, tariffType) => {
  if (!group) return [];
  if (group.mode === 'jfi' || group.mode === 'ev') return group.items;

  if (tariffType === 'Tariff') {
    return group.items.filter((item) => item.tariffStatus === 'Tariff');
  }

  return group.items.filter((item) => item.tariffStatus !== 'Tariff');
};

const toIntOrNull = (val) => {
  if (val === '' || val === null || val === undefined) return null;
  const n = parseInt(val, 10);
  return Number.isNaN(n) ? null : n;
};

const toIntZero = (val) => {
  const n = toIntOrNull(val);
  return n === null ? 0 : n;
};

const formatInt = (val) =>
  val === null || val === undefined || Number.isNaN(Number(val))
    ? '-'
    : String(Math.round(Number(val)));

const formatIntensity = (val) => {
  if (val === '' || val === null || val === undefined || Number.isNaN(Number(val))) {
    return '-';
  }
  return String(parseFloat(Number(val).toFixed(4)));
};

const calculateIntensityValue = (unitVal, areaVal) => {
  const unitsNum = Number(unitVal);
  const areaNum = Number(areaVal);
  if (
    unitVal === '' ||
    unitVal === null ||
    unitVal === undefined ||
    areaVal === '' ||
    areaVal === null ||
    areaVal === undefined ||
    Number.isNaN(unitsNum) ||
    Number.isNaN(areaNum) ||
    areaNum <= 0
  ) {
    return '';
  }
  return String(parseFloat((unitsNum / areaNum).toFixed(4)));
};

// Demand (kVA) is entered standalone only and NOT added to Total Units.
// Intensity is calculated by dividing Total Units by Area (m2).
const computeTariffSummary = (form) => {
  const calculatedUnits =
    toIntZero(form.peakKwh) +
    toIntZero(form.offPeakKwh) +
    toIntZero(form.dayKwh);

  const totalAmount =
    toIntZero(form.peakCost) +
    toIntZero(form.offPeakCost) +
    toIntZero(form.dayCost) +
    toIntZero(form.demandCost) +
    toIntZero(form.fixedChargesCost) +
    toIntZero(form.fuelChargesCost);

  return {
    unit: String(calculatedUnits),
    amount: String(totalAmount),
    intensity: calculateIntensityValue(calculatedUnits, form.area)
  };
};

const createEmptyElectricityForm = () => {
  const firstGroup = EXCEL_ELECTRICITY_LOCATIONS[0];
  const defaultTariff = 'Non-Tariff';
  const filteredItems = getFilteredSubLocations(firstGroup, defaultTariff);
  const firstItem = filteredItems[0] || { address: '', tariffStatus: defaultTariff, area: '' };

  return {
    locationType: firstGroup.label,
    tariffType: defaultTariff,
    subLocation: firstItem.address,
    excelTariffLabel: firstItem.tariffStatus,
    jfiZone: 'Zone A',
    peakKwh: '',
    peakCost: '',
    offPeakKwh: '',
    offPeakCost: '',
    dayKwh: '',
    dayCost: '',
    demandKva: '',
    demandCost: '',
    fixedChargesCost: '',
    fuelChargesCost: '',
    unit: '',
    amount: '',
    area: firstItem.area,
    intensity: '',
    evKwh: '',
    evCost: ''
  };
};

const createEmptyRoadForm = () => ({
  date: getTodayDateStr(),
  vehicleNo: '',
  vehicleType: '',
  division: '',
  fuelType: 'Petrol',
  fuelLiters: ''
});

const createEmptyOffRoadForm = () => ({
  date: getTodayDateStr(),
  location: OFF_ROAD_LOCATIONS[0].label,
  vehicleType: OFF_ROAD_VEHICLE_TYPES[0].label,
  fuelType: 'Petrol',
  fuelLiters: ''
});

const createEmptyGeneratorForm = () => ({
  date: getTodayDateStr(),
  location: GENERATOR_LOCATIONS[0].label,
  fuelLiters: ''
});

const createEmptyEmployeeFuelForm = () => ({
  date: getTodayDateStr(),
  fuelType: 'Diesel',
  fuelLiters: '',
  cost: ''
});

export default function NonRenewableEnergy() {
  const navigate = useNavigate();
  const [navExpanded, setNavExpanded] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState('electricity');

  // Electricity modal, form, table, filter & pagination state
  const [elecModalOpen, setElecModalOpen] = useState(false);
  const [elecForm, setElecForm] = useState(createEmptyElectricityForm);
  const [elecEntries, setElecEntries] = useState([]);
  const [elecFormError, setElecFormError] = useState('');
  const [elecPage, setElecPage] = useState(1);
  const [elecRowsPerPage, setElecRowsPerPage] = useState(5);
  const [elecFilterType, setElecFilterType] = useState('all');

  // Entry form modals (Road / Off Road / Generator / Employee Fuel)
  const [roadModalOpen, setRoadModalOpen] = useState(false);
  const [offRoadModalOpen, setOffRoadModalOpen] = useState(false);
  const [genModalOpen, setGenModalOpen] = useState(false);
  const [employeeModalOpen, setEmployeeModalOpen] = useState(false);

  // Own Vehicle Fuel dropdown state (Road / Off Road) - defaults to Road
  const [vehicleDropdownOpen, setVehicleDropdownOpen] = useState(false);
  const [selectedRoadType, setSelectedRoadType] = useState(VEHICLE_ROAD_TYPES[0]);
  const vehicleDropdownRef = useRef(null);

  // Road fuel form, table, pagination & monthly filter state
  const [roadForm, setRoadForm] = useState(createEmptyRoadForm);
  const [roadEntries, setRoadEntries] = useState([]);
  const [roadFormError, setRoadFormError] = useState('');
  const [roadPage, setRoadPage] = useState(1);
  const [roadRowsPerPage, setRoadRowsPerPage] = useState(5);
  const [roadSelectedMonth, setRoadSelectedMonth] = useState('all');

  // Off Road fuel form, table, pagination & monthly filter state
  const [offRoadForm, setOffRoadForm] = useState(createEmptyOffRoadForm);
  const [offRoadEntries, setOffRoadEntries] = useState([]);
  const [offRoadFormError, setOffRoadFormError] = useState('');
  const [offRoadPage, setOffRoadPage] = useState(1);
  const [offRoadRowsPerPage, setOffRoadRowsPerPage] = useState(5);
  const [offRoadSelectedMonth, setOffRoadSelectedMonth] = useState('all');

  // Generator fuel form, table, pagination & monthly filter state
  const [genForm, setGenForm] = useState(createEmptyGeneratorForm);
  const [genEntries, setGenEntries] = useState([]);
  const [genFormError, setGenFormError] = useState('');
  const [genPage, setGenPage] = useState(1);
  const [genRowsPerPage, setGenRowsPerPage] = useState(5);
  const [genSelectedMonth, setGenSelectedMonth] = useState('all');

  // Employee Fuel Paid by the Company form, table, pagination & monthly filter state
  const [employeeFuelForm, setEmployeeFuelForm] = useState(createEmptyEmployeeFuelForm);
  const [employeeFuelEntries, setEmployeeFuelEntries] = useState([]);
  const [employeeFuelError, setEmployeeFuelError] = useState('');
  const [empPage, setEmpPage] = useState(1);
  const [empRowsPerPage, setEmpRowsPerPage] = useState(5);
  const [empSelectedMonth, setEmpSelectedMonth] = useState('all');

  const sumFuelCost = (items) =>
    items.reduce((acc, item) => acc + (Number(item.cost) || 0), 0);

  const sumFuelByType = (items) =>
    items.reduce(
      (acc, item) => {
        const liters = Number(item.fuelLiters) || 0;
        const type = (item.fuelType || '').toLowerCase();
        if (type === 'petrol') {
          acc.petrol += liters;
        } else if (type === 'diesel') {
          acc.diesel += liters;
        }
        acc.total += liters;
        return acc;
      },
      { petrol: 0, diesel: 0, total: 0 }
    );

  // Sync Non-Renewable Energy totals to localStorage so GhgEmissions.jsx can auto-load them
  useEffect(() => {
    const roadByType = sumFuelByType(roadEntries);
    const offRoadByType = sumFuelByType(offRoadEntries);
    const empByType = sumFuelByType(employeeFuelEntries);
    const genTotalLiters = genEntries.reduce((acc, item) => acc + (Number(item.fuelLiters) || 0), 0);
    const elecTotalKwh = elecEntries.reduce((acc, item) => acc + (Number(item.unit) || 0), 0);

    const ghgSyncData = {
      'gen-diesel': genTotalLiters,
      'own-veh-road-diesel': roadByType.diesel,
      'own-veh-road-petrol': roadByType.petrol,
      'own-veh-offroad-diesel': offRoadByType.diesel,
      'own-veh-offroad-petrol': offRoadByType.petrol,
      'total-own-veh-road-diesel': roadByType.diesel,
      'mgr-fuel-petrol': empByType.petrol,
      'mgr-fuel-diesel': empByType.diesel,
      'electricity-consumption': elecTotalKwh
    };

    try {
      localStorage.setItem('qhse_energy_totals_for_ghg', JSON.stringify(ghgSyncData));
    } catch {
      /* ignore storage errors */
    }
  }, [roadEntries, offRoadEntries, genEntries, employeeFuelEntries, elecEntries]);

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

  const handleTabClick = (tab) => {
    if (tab.id === 'own-vehicle') {
      if (!selectedRoadType) {
        setSelectedRoadType(VEHICLE_ROAD_TYPES[0]);
      }
      setActiveSubTab('own-vehicle');
      setVehicleDropdownOpen((prev) =>
        activeSubTab === 'own-vehicle' ? !prev : true
      );
      return;
    }

    setActiveSubTab(tab.id);
    setVehicleDropdownOpen(false);
  };

  // Active Excel location group & filtered sub-locations under Tariff / Non-Tariff
  const activeLocationGroup =
    EXCEL_ELECTRICITY_LOCATIONS.find((g) => g.label === elecForm.locationType) ||
    EXCEL_ELECTRICITY_LOCATIONS[0];
  const isJfiLocation = activeLocationGroup.mode === 'jfi';
  const isEvLocation = activeLocationGroup.mode === 'ev';
  const availableSubLocations = getFilteredSubLocations(
    activeLocationGroup,
    elecForm.tariffType
  );
  const isTariffAutoMode = !isEvLocation && elecForm.tariffType === 'Tariff';
  const isNonTariffAutoIntensityMode = !isEvLocation && elecForm.tariffType !== 'Tariff';

  // Auto-calculate Unit, Amount, and Intensity under Tariff
  useEffect(() => {
    if (!isTariffAutoMode) return;

    const calc = computeTariffSummary(elecForm);
    setElecForm((prev) => {
      if (
        prev.unit === calc.unit &&
        prev.amount === calc.amount &&
        prev.intensity === calc.intensity
      ) {
        return prev;
      }
      return {
        ...prev,
        unit: calc.unit,
        amount: calc.amount,
        intensity: calc.intensity
      };
    });
  }, [
    isTariffAutoMode,
    elecForm.peakKwh,
    elecForm.offPeakKwh,
    elecForm.dayKwh,
    elecForm.peakCost,
    elecForm.offPeakCost,
    elecForm.dayCost,
    elecForm.demandCost,
    elecForm.fixedChargesCost,
    elecForm.fuelChargesCost,
    elecForm.area
  ]);

  // Auto-calculate Intensity (Unit / Area) under Non-Tariff when Unit or Area changes
  useEffect(() => {
    if (!isNonTariffAutoIntensityMode) return;

    const nextIntensity = calculateIntensityValue(elecForm.unit, elecForm.area);
    setElecForm((prev) => {
      if (prev.intensity === nextIntensity) return prev;
      return { ...prev, intensity: nextIntensity };
    });
  }, [isNonTariffAutoIntensityMode, elecForm.unit, elecForm.area]);

  // Electricity modal & form handlers
  const openElecModal = () => {
    setElecFormError('');
    setElecModalOpen(true);
  };

  const closeElecModal = () => {
    setElecFormError('');
    setElecModalOpen(false);
  };

  // Step 1: Select Location Type -> update sub-location & auto-fill Area
  const handleElecLocationTypeChange = (nextType) => {
    const group =
      EXCEL_ELECTRICITY_LOCATIONS.find((g) => g.label === nextType) ||
      EXCEL_ELECTRICITY_LOCATIONS[0];

    const nextTariffType = group.mode === 'jfi' ? 'Tariff' : elecForm.tariffType;
    const filtered = getFilteredSubLocations(group, nextTariffType);
    const firstItem = filtered[0] || { address: '', tariffStatus: nextTariffType, area: '' };
    const nextArea = group.mode === 'ev' ? '' : firstItem.area;

    setElecForm((prev) => ({
      ...prev,
      locationType: group.label,
      tariffType: nextTariffType,
      subLocation: firstItem.address,
      excelTariffLabel: firstItem.tariffStatus,
      area: nextArea,
      intensity:
        nextTariffType !== 'Tariff' && group.mode !== 'ev'
          ? calculateIntensityValue(prev.unit, nextArea)
          : prev.intensity,
      jfiZone: group.zones && group.zones.length > 0 ? group.zones[0] : prev.jfiZone
    }));
    if (elecFormError) setElecFormError('');
  };

  // Step 2: Select Tariff / Non-Tariff -> filter locations under selected Location Type
  const handleElecTariffTypeChange = (nextTariffType) => {
    const filtered = getFilteredSubLocations(activeLocationGroup, nextTariffType);
    const firstItem = filtered[0] || { address: '', tariffStatus: nextTariffType, area: '' };

    setElecForm((prev) => ({
      ...prev,
      tariffType: nextTariffType,
      subLocation: firstItem.address,
      excelTariffLabel: firstItem.tariffStatus,
      area: firstItem.area,
      unit: nextTariffType === 'Tariff' ? prev.unit : '',
      amount: nextTariffType === 'Tariff' ? prev.amount : '',
      intensity:
        nextTariffType === 'Tariff'
          ? prev.intensity
          : calculateIntensityValue('', firstItem.area)
    }));
    if (elecFormError) setElecFormError('');
  };

  // Step 3: Select Location/Address -> auto-fill Area (m2)
  const handleElecSubLocationChange = (nextAddress) => {
    const matchedItem = availableSubLocations.find((item) => item.address === nextAddress);
    const nextArea = matchedItem ? matchedItem.area : elecForm.area;

    setElecForm((prev) => ({
      ...prev,
      subLocation: nextAddress,
      area: nextArea,
      intensity:
        prev.tariffType !== 'Tariff'
          ? calculateIntensityValue(prev.unit, nextArea)
          : prev.intensity,
      excelTariffLabel: matchedItem ? matchedItem.tariffStatus : prev.excelTariffLabel
    }));
    if (elecFormError) setElecFormError('');
  };

  const handleElecInputChange = (field, value) => {
    setElecForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (updated.tariffType !== 'Tariff' && (field === 'unit' || field === 'area')) {
        updated.intensity = calculateIntensityValue(updated.unit, updated.area);
      }
      return updated;
    });
    if (elecFormError) setElecFormError('');
  };

  const handleElecSubmit = (e) => {
    e.preventDefault();

    if (!elecForm.locationType.trim() || !elecForm.subLocation.trim()) {
      setElecFormError(
        !isJfiLocation && !isEvLocation && availableSubLocations.length === 0
          ? `No locations are configured under "${elecForm.locationType}" for "${elecForm.tariffType}". Switch to Non-Tariff.`
          : 'Please select a Location Type and Location.'
      );
      return;
    }

    if (isEvLocation) {
      const evKwhVal = toIntOrNull(elecForm.evKwh);
      const evCostVal = toIntOrNull(elecForm.evCost);

      if (evKwhVal === null || evCostVal === null) {
        setElecFormError('Please fill in both kWh and Cost (LKR) for the EV Charger.');
        return;
      }

      const newEvEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        locationType: elecForm.locationType,
        subLocation: elecForm.subLocation,
        location: `${elecForm.locationType} - ${elecForm.subLocation}`,
        isJfi: false,
        isEv: true,
        jfiZone: null,
        classificationLabel: 'EV Charger',
        excelTariffLabel: 'EV Charger',
        tariffType: 'EV Charger',
        peakKwh: null,
        peakCost: null,
        offPeakKwh: null,
        offPeakCost: null,
        dayKwh: null,
        dayCost: null,
        demandKva: null,
        demandCost: null,
        fixedChargesCost: null,
        fuelChargesCost: null,
        unit: evKwhVal,
        amount: evCostVal,
        area: null,
        intensity: null
      };

      setElecEntries((prev) => [newEvEntry, ...prev]);
      setElecPage(1);
      setElecForm((prev) => ({ ...prev, evKwh: '', evCost: '' }));
      setElecFormError('');
      setElecModalOpen(false);
      return;
    }

    const isTariff = elecForm.tariffType === 'Tariff';
    if (isTariff) {
      const requiredTariffFields = [
        { key: 'area', label: 'Area (m2)' },
        { key: 'peakKwh', label: 'Peak kWh' },
        { key: 'peakCost', label: 'Peak Cost' },
        { key: 'offPeakKwh', label: 'Off-Peak kWh' },
        { key: 'offPeakCost', label: 'Off-Peak Cost' },
        { key: 'dayKwh', label: 'Day kWh' },
        { key: 'dayCost', label: 'Day Cost' },
        { key: 'demandKva', label: 'Demand kVA' },
        { key: 'demandCost', label: 'Demand Cost' },
        { key: 'fixedChargesCost', label: 'Fixed Charges Cost' },
        { key: 'fuelChargesCost', label: 'Fuel Charges Cost' }
      ];

      const missingField = requiredTariffFields.find(
        (f) => toIntOrNull(elecForm[f.key]) === null
      );

      if (missingField) {
        setElecFormError(`Please fill in all required Tariff fields (missing: ${missingField.label}).`);
        return;
      }

      if (Number(elecForm.area) <= 0) {
        setElecFormError('Area (m2) must be greater than 0 to calculate Intensity.');
        return;
      }
    }

    const calcSummary = isTariff ? computeTariffSummary(elecForm) : null;
    const unitVal = isTariff ? toIntOrNull(calcSummary.unit) : toIntOrNull(elecForm.unit);
    const amountVal = isTariff ? toIntOrNull(calcSummary.amount) : toIntOrNull(elecForm.amount);
    const areaVal = toIntOrNull(elecForm.area);
    const computedNonTariffIntensity = !isTariff
      ? calculateIntensityValue(unitVal, areaVal)
      : '';
    const rawIntensity = isTariff
      ? calcSummary.intensity
      : (computedNonTariffIntensity !== '' ? computedNonTariffIntensity : elecForm.intensity);
    const intensityVal =
      rawIntensity === '' || Number.isNaN(Number(rawIntensity))
        ? null
        : Number(rawIntensity);

    if (!isTariff && (unitVal === null || amountVal === null || areaVal === null || intensityVal === null)) {
      setElecFormError('Please fill in all required Non-Tariff fields (Area, Unit, and Amount).');
      return;
    }

    const displayLocation = `${elecForm.locationType} - ${elecForm.subLocation}`;
    const classificationLabel = isJfiLocation ? elecForm.jfiZone : elecForm.tariffType;

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      locationType: elecForm.locationType,
      subLocation: elecForm.subLocation,
      location: displayLocation,
      isJfi: isJfiLocation,
      isEv: false,
      jfiZone: isJfiLocation ? elecForm.jfiZone : null,
      classificationLabel,
      excelTariffLabel: elecForm.excelTariffLabel,
      tariffType: elecForm.tariffType,
      peakKwh: isTariff ? toIntOrNull(elecForm.peakKwh) : null,
      peakCost: isTariff ? toIntOrNull(elecForm.peakCost) : null,
      offPeakKwh: isTariff ? toIntOrNull(elecForm.offPeakKwh) : null,
      offPeakCost: isTariff ? toIntOrNull(elecForm.offPeakCost) : null,
      dayKwh: isTariff ? toIntOrNull(elecForm.dayKwh) : null,
      dayCost: isTariff ? toIntOrNull(elecForm.dayCost) : null,
      demandKva: isTariff ? toIntOrNull(elecForm.demandKva) : null,
      demandCost: isTariff ? toIntOrNull(elecForm.demandCost) : null,
      fixedChargesCost: isTariff ? toIntOrNull(elecForm.fixedChargesCost) : null,
      fuelChargesCost: isTariff ? toIntOrNull(elecForm.fuelChargesCost) : null,
      unit: unitVal,
      amount: amountVal,
      area: areaVal,
      intensity: intensityVal
    };

    setElecEntries((prev) => [newEntry, ...prev]);
    setElecPage(1);
    setElecForm((prev) => ({
      ...createEmptyElectricityForm(),
      locationType: prev.locationType,
      tariffType: prev.tariffType,
      subLocation: prev.subLocation,
      area: prev.area,
      intensity: prev.tariffType !== 'Tariff' ? calculateIntensityValue('', prev.area) : '',
      excelTariffLabel: prev.excelTariffLabel,
      jfiZone: prev.jfiZone
    }));
    setElecFormError('');
    setElecModalOpen(false);
  };

  const handleDeleteElecEntry = (id) => {
    setElecEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSelectRoadType = (roadType) => {
    setSelectedRoadType(roadType);
    setActiveSubTab('own-vehicle');
    setVehicleDropdownOpen(false);
    setRoadFormError('');
    setOffRoadFormError('');
    setRoadPage(1);
    setOffRoadPage(1);
  };

  // Road modal & form handlers
  const openRoadModal = () => {
    setRoadForm((prev) => ({ ...createEmptyRoadForm(), date: prev.date || getTodayDateStr() }));
    setRoadFormError('');
    setRoadModalOpen(true);
  };

  const closeRoadModal = () => {
    setRoadFormError('');
    setRoadModalOpen(false);
  };

  const handleRoadVehicleSelect = (selectedNo) => {
    const matched = ROAD_VEHICLES.find((item) => item.vehicleNo === selectedNo);
    setRoadForm((prev) => ({
      ...prev,
      vehicleNo: selectedNo,
      vehicleType: matched ? matched.vehicleType : '',
      division: matched ? matched.division : ''
    }));
    if (roadFormError) setRoadFormError('');
  };

  const handleRoadInputChange = (field, value) => {
    setRoadForm((prev) => ({ ...prev, [field]: value }));
    if (roadFormError) setRoadFormError('');
  };

  const handleRoadSubmit = (e) => {
    e.preventDefault();
    const date = roadForm.date || getTodayDateStr();
    const vehicleNo = roadForm.vehicleNo.trim().toUpperCase();
    const vehicleType = roadForm.vehicleType.trim();
    const division = roadForm.division.trim();
    const fuelType = roadForm.fuelType;
    const liters = toIntOrNull(roadForm.fuelLiters);

    if (!date || !vehicleNo || !vehicleType || !division || liters === null || liters <= 0) {
      setRoadFormError('Please fill in Date, Vehicle No, Vehicle Type, Division, and Fuel (L).');
      return;
    }

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      monthKey: getMonthKeyFromDate(date),
      vehicleNo,
      vehicleType,
      division,
      fuelType,
      fuelLiters: liters
    };

    setRoadEntries((prev) => [newEntry, ...prev]);
    setRoadPage(1);
    setRoadForm(createEmptyRoadForm());
    setRoadFormError('');
    setRoadModalOpen(false);
  };

  const handleDeleteRoadEntry = (id) => {
    setRoadEntries((prev) => prev.filter((item) => item.id !== id));
  };

  // Off Road modal & form handlers
  const openOffRoadModal = () => {
    setOffRoadForm((prev) => ({
      ...createEmptyOffRoadForm(),
      date: prev.date || getTodayDateStr(),
      location: prev.location || OFF_ROAD_LOCATIONS[0].label,
      vehicleType: prev.vehicleType || OFF_ROAD_VEHICLE_TYPES[0].label
    }));
    setOffRoadFormError('');
    setOffRoadModalOpen(true);
  };

  const closeOffRoadModal = () => {
    setOffRoadFormError('');
    setOffRoadModalOpen(false);
  };

  const handleOffRoadInputChange = (field, value) => {
    setOffRoadForm((prev) => ({ ...prev, [field]: value }));
    if (offRoadFormError) setOffRoadFormError('');
  };

  const handleOffRoadSubmit = (e) => {
    e.preventDefault();
    const date = offRoadForm.date || getTodayDateStr();
    const location = offRoadForm.location.trim();
    const vehicleType = offRoadForm.vehicleType.trim();
    const fuelType = offRoadForm.fuelType;
    const liters = toIntOrNull(offRoadForm.fuelLiters);

    if (!date || !location || !vehicleType || liters === null || liters <= 0) {
      setOffRoadFormError('Please fill in Date, Location, Type of Vehicle, Fuel Type, and Fuel (L).');
      return;
    }

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      monthKey: getMonthKeyFromDate(date),
      location,
      vehicleType,
      fuelType,
      fuelLiters: liters
    };

    setOffRoadEntries((prev) => [newEntry, ...prev]);
    setOffRoadPage(1);
    setOffRoadForm(createEmptyOffRoadForm());
    setOffRoadFormError('');
    setOffRoadModalOpen(false);
  };

  const handleDeleteOffRoadEntry = (id) => {
    setOffRoadEntries((prev) => prev.filter((item) => item.id !== id));
  };

  // Generator modal & form handlers
  const openGenModal = () => {
    setGenForm((prev) => ({
      ...createEmptyGeneratorForm(),
      date: prev.date || getTodayDateStr(),
      location: prev.location || GENERATOR_LOCATIONS[0].label
    }));
    setGenFormError('');
    setGenModalOpen(true);
  };

  const closeGenModal = () => {
    setGenFormError('');
    setGenModalOpen(false);
  };

  const handleGenInputChange = (field, value) => {
    setGenForm((prev) => ({ ...prev, [field]: value }));
    if (genFormError) setGenFormError('');
  };

  const handleGenSubmit = (e) => {
    e.preventDefault();
    const date = genForm.date || getTodayDateStr();
    const location = genForm.location.trim();
    const liters = toIntOrNull(genForm.fuelLiters);

    if (!date || !location || liters === null || liters <= 0) {
      setGenFormError('Please fill in Date, Location, and Fuel (L).');
      return;
    }

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      monthKey: getMonthKeyFromDate(date),
      location,
      fuelLiters: liters
    };

    setGenEntries((prev) => [newEntry, ...prev]);
    setGenPage(1);
    setGenForm(createEmptyGeneratorForm());
    setGenFormError('');
    setGenModalOpen(false);
  };

  const handleDeleteGenEntry = (id) => {
    setGenEntries((prev) => prev.filter((item) => item.id !== id));
  };

  // Employee Fuel modal & form handlers
  const openEmployeeModal = () => {
    setEmployeeFuelForm((prev) => ({ ...createEmptyEmployeeFuelForm(), date: prev.date || getTodayDateStr() }));
    setEmployeeFuelError('');
    setEmployeeModalOpen(true);
  };

  const closeEmployeeModal = () => {
    setEmployeeFuelError('');
    setEmployeeModalOpen(false);
  };

  const handleEmployeeFuelInputChange = (field, value) => {
    setEmployeeFuelForm((prev) => ({ ...prev, [field]: value }));
    if (employeeFuelError) setEmployeeFuelError('');
  };

  const handleEmployeeFuelSubmit = (e) => {
    e.preventDefault();
    const date = employeeFuelForm.date || getTodayDateStr();
    const fuelType = employeeFuelForm.fuelType;
    const liters = toIntOrNull(employeeFuelForm.fuelLiters);
    const costValue = toIntOrNull(employeeFuelForm.cost);

    if (!date || liters === null || liters <= 0 || costValue === null || costValue < 0) {
      setEmployeeFuelError('Please fill in Date, Fuel Type, Fuel (L), and Cost.');
      return;
    }

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      monthKey: getMonthKeyFromDate(date),
      fuelType,
      fuelLiters: liters,
      cost: costValue
    };

    setEmployeeFuelEntries((prev) => [newEntry, ...prev]);
    setEmpPage(1);
    setEmployeeFuelForm(createEmptyEmployeeFuelForm());
    setEmployeeFuelError('');
    setEmployeeModalOpen(false);
  };

  const handleDeleteEmployeeFuelEntry = (id) => {
    setEmployeeFuelEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const getAvailableMonths = (items) => {
    const unique = Array.from(
      new Set(items.map((item) => item.monthKey || getMonthKeyFromDate(item.date)).filter(Boolean))
    );
    return unique.sort((a, b) => b.localeCompare(a));
  };

  const getFilteredByMonth = (items, selectedMonth) => {
    if (selectedMonth === 'all') return items;
    return items.filter(
      (item) => (item.monthKey || getMonthKeyFromDate(item.date)) === selectedMonth
    );
  };

  const renderTopMonthFilter = (items, selectedMonth, onMonthChange, onPageReset, labelPrefix) => {
    const months = getAvailableMonths(items);
    return (
      <label className="qnre-show-select-wrap" htmlFor={`${labelPrefix}-month-filter`}>
        <span>Month</span>
        <select
          id={`${labelPrefix}-month-filter`}
          className="qnre-month-filter-select"
          value={selectedMonth}
          onChange={(e) => {
            onMonthChange(e.target.value);
            if (onPageReset) onPageReset(1);
          }}
          aria-label="Filter table records by month"
        >
          <option value="all">All Months</option>
          {months.map((mKey) => (
            <option key={mKey} value={mKey}>
              {formatMonthLabel(mKey)}
            </option>
          ))}
        </select>
      </label>
    );
  };

  const renderBottomTotalFuel = (
    filteredItems,
    selectedMonth,
    totalCost = null,
    showBreakdown = false
  ) => {
    const { petrol, diesel, total } = sumFuelByType(filteredItems);
    return (
      <div className="qnre-bottom-total-bar">
        <div className="qnre-bottom-total-left">
          <span className="qnre-bottom-total-label">Total Fuel Used</span>
          <span className="qnre-bottom-total-period">({formatMonthLabel(selectedMonth)})</span>
        </div>

        <div className="qnre-bottom-total-right">
          <span className="qnre-bottom-total-count">
            {filteredItems.length} {filteredItems.length === 1 ? 'record' : 'records'}
          </span>
          {showBreakdown && (
            <>
              <span className="qnre-bottom-fuel-chip petrol">
                Petrol: <strong>{Math.round(petrol)} L</strong>
              </span>
              <span className="qnre-bottom-fuel-chip diesel">
                Diesel: <strong>{Math.round(diesel)} L</strong>
              </span>
            </>
          )}
          {totalCost !== null && (
            <span className="qnre-bottom-total-cost">
              Total Cost: <strong>{Math.round(totalCost)}</strong>
            </span>
          )}
          <span className="qnre-bottom-total-value">
            {Math.round(total)} L
          </span>
        </div>
      </div>
    );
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

  const elecFiltered = elecEntries.filter((row) => {
    if (elecFilterType === 'all') return true;
    if (elecFilterType === 'EV Charger') return Boolean(row.isEv);
    if (elecFilterType === 'Tariff' || elecFilterType === 'Non-Tariff') {
      return !row.isJfi && !row.isEv && row.tariffType === elecFilterType;
    }
    return row.isJfi && row.jfiZone === elecFilterType;
  });

  const roadFiltered = getFilteredByMonth(roadEntries, roadSelectedMonth);
  const offRoadFiltered = getFilteredByMonth(offRoadEntries, offRoadSelectedMonth);
  const genFiltered = getFilteredByMonth(genEntries, genSelectedMonth);
  const empFiltered = getFilteredByMonth(employeeFuelEntries, empSelectedMonth);

  const elecPaged = slicePage(elecFiltered, elecPage, elecRowsPerPage);
  const roadPaged = slicePage(roadFiltered, roadPage, roadRowsPerPage);
  const offRoadPaged = slicePage(offRoadFiltered, offRoadPage, offRoadRowsPerPage);
  const genPaged = slicePage(genFiltered, genPage, genRowsPerPage);
  const empPaged = slicePage(empFiltered, empPage, empRowsPerPage);

  const empFilteredCost = sumFuelCost(empFiltered);

  const activeRoadTypeId = selectedRoadType?.id || 'road';
  const vehiclePillLabel = `Own Vehicle Fuel Consumption (${selectedRoadType?.label || 'Road'})`;

  const showElectricitySection = activeSubTab === 'electricity';
  const isTariffMode = elecForm.tariffType === 'Tariff';
  const isNonTariffMode = !isTariffMode;
  const showRoadSection = activeSubTab === 'own-vehicle' && activeRoadTypeId === 'road';
  const showOffRoadSection = activeSubTab === 'own-vehicle' && activeRoadTypeId === 'off-road';
  const showGeneratorSection = activeSubTab === 'generator';
  const showEmployeeFuelSection = activeSubTab === 'employee-fuel';

  return (
    <div className="qnre-root">
      <style>{css}</style>

      <div className={`qnre-shell ${navExpanded ? 'nav-expanded' : ''}`}>
        <div className="qnre-left-rail">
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

        <main className="qnre-main">
          <EnvironmentTopHeader activeKey="energy" />

          {/* Section Heading + Compact Mini Pill Switcher */}
          <div className="qnre-head">
            <div>
              <h1>Non-Renewable Energy</h1>
              <p className="qnre-sub">
                Electricity, vehicle fuel, generator &amp; company-paid employee fuel records
              </p>
            </div>

            <div className="qnre-mode-tabs" role="tablist" aria-label="Energy type">
              <button
                type="button"
                role="tab"
                aria-selected="false"
                className="qnre-mode-tab"
                onClick={() => navigate('/environment/renewable-energy')}
              >
                Renewable
              </button>
              <button
                type="button"
                role="tab"
                aria-selected="true"
                className="qnre-mode-tab is-active"
                onClick={() => navigate('/environment/non-renewable-energy')}
              >
                Non-Renewable
              </button>
            </div>
          </div>

          {/* Horizontal Pill Tab Bar at Top */}
          <nav className="qnre-pill-bar" aria-label="Non-renewable energy categories">
            {NON_RENEWABLE_TABS.map((tab) => {
              const isActive = activeSubTab === tab.id;

              if (tab.id === 'own-vehicle') {
                return (
                  <div
                    key={tab.id}
                    ref={vehicleDropdownRef}
                    className="qnre-elec-wrap"
                  >
                    <button
                      type="button"
                      onClick={() => handleTabClick(tab)}
                      className={`qnre-pill-tab qnre-pill-dropdown ${isActive ? 'is-active' : ''}`}
                      aria-expanded={vehicleDropdownOpen}
                    >
                      <span>{vehiclePillLabel}</span>
                      <span className="qnre-pill-caret">v</span>
                    </button>

                    {vehicleDropdownOpen && (
                      <div className="qnre-vehicle-menu" role="menu">
                        {VEHICLE_ROAD_TYPES.map((roadType) => {
                          const picked = activeRoadTypeId === roadType.id;

                          return (
                            <button
                              key={roadType.id}
                              type="button"
                              role="menuitem"
                              className={`qnre-vehicle-item ${picked ? 'is-picked' : ''}`}
                              onClick={() => handleSelectRoadType(roadType)}
                            >
                              <span className={`qnre-vehicle-dot ${roadType.id}`} />
                              <span>{roadType.label}</span>
                              {picked && <span className="qnre-elec-check">ok</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabClick(tab)}
                  className={`qnre-pill-tab ${isActive ? 'is-active' : ''}`}
                  aria-pressed={isActive}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Electricity Consumption Button + Live Table on Page */}
          {showElectricitySection && (
            <section className="qnre-road-panel" aria-label="Electricity consumption">
              <div className="qnre-card">
                <div className="qnre-card-head">
                  <div>
                    <h2>Electricity Consumption Records</h2>
                    <div className="qnre-row-legend">
                      <span className="qnre-legend-item">
                        <span className="qnre-legend-swatch is-tariff" />
                        Tariff / JFI Row
                      </span>
                      <span className="qnre-legend-item">
                        <span className="qnre-legend-swatch is-non-tariff" />
                        Non-Tariff / EV Row
                      </span>
                    </div>
                  </div>
                  <div className="qnre-head-right">
                    <label className="qnre-show-select-wrap" htmlFor="elec-filter-select">
                      <span>Filter</span>
                      <select
                        id="elec-filter-select"
                        className="qnre-month-filter-select"
                        value={elecFilterType}
                        onChange={(e) => {
                          setElecFilterType(e.target.value);
                          setElecPage(1);
                        }}
                        aria-label="Filter electricity by Tariff, Non-Tariff, EV Charger, or JFI Zone"
                      >
                        <option value="all">All (Tariff / Non-Tariff / EV / Zones)</option>
                        <option value="Tariff">Tariff</option>
                        <option value="Non-Tariff">Non-Tariff</option>
                        <option value="EV Charger">EV Chargers</option>
                        <option value="Zone A">JFI - Zone A</option>
                        <option value="Zone B">JFI - Zone B</option>
                        <option value="Zone C">JFI - Zone C</option>
                        <option value="Zone D">JFI - Zone D</option>
                        <option value="KVA">JFI - KVA</option>
                        <option value="Other Charge">JFI - Other Charge</option>
                      </select>
                    </label>

                    <label className="qnre-show-select-wrap">
                      <span>Show</span>
                      <select
                        className="qnre-show-select"
                        value={elecRowsPerPage}
                        onChange={(e) => {
                          const v = e.target.value;
                          setElecRowsPerPage(v === 'All' ? 'All' : Number(v));
                          setElecPage(1);
                        }}
                        aria-label="Electricity rows per page"
                      >
                        {PAGE_SIZE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                      <span>rows</span>
                    </label>

                    <button
                      type="button"
                      className="qnre-btn-primary"
                      onClick={openElecModal}
                    >
                      + Add Electricity Entry
                    </button>
                  </div>
                </div>

                <div className="qnre-table-wrap">
                  <table className="qnre-table">
                    <thead>
                      <tr>
                        <th rowSpan="2">Location</th>
                        <th rowSpan="2">Tariff / Zone</th>
                        <th colSpan="2">Peak</th>
                        <th colSpan="2">Off-Peak</th>
                        <th colSpan="2">Day</th>
                        <th colSpan="2">Demand</th>
                        <th rowSpan="2">Fixed Charges (Cost)</th>
                        <th rowSpan="2">Fuel Charges (Cost)</th>
                        <th rowSpan="2">Unit / kWh</th>
                        <th rowSpan="2">Amount / Cost</th>
                        <th rowSpan="2">Area (m2)</th>
                        <th rowSpan="2">Intensity</th>
                        <th rowSpan="2">Action</th>
                      </tr>
                      <tr>
                        <th>kWh</th>
                        <th>Cost</th>
                        <th>kWh</th>
                        <th>Cost</th>
                        <th>kWh</th>
                        <th>Cost</th>
                        <th>kVA</th>
                        <th>Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {elecPaged.rows.length === 0 ? (
                        <tr>
                          <td colSpan="17" className="qnre-empty">
                            {elecEntries.length === 0
                              ? 'No electricity records added yet. Click "+ Add Electricity Entry" to open the form modal.'
                              : 'No electricity records match the selected filter.'}
                          </td>
                        </tr>
                      ) : (
                        elecPaged.rows.map((row) => {
                          const isTariffRow = row.tariffType === 'Tariff' || row.isJfi;
                          return (
                            <tr
                              key={row.id}
                              className={isTariffRow ? 'qnre-row-tariff' : 'qnre-row-non-tariff'}
                            >
                              <td><strong>{row.location}</strong></td>
                              <td>
                                <span className={`qnre-tariff-pill ${isTariffRow ? 'is-tariff' : 'is-non-tariff'}`}>
                                  {row.classificationLabel || row.tariffType}
                                </span>
                              </td>
                              <td>{formatInt(row.peakKwh)}</td>
                              <td>{formatInt(row.peakCost)}</td>
                              <td>{formatInt(row.offPeakKwh)}</td>
                              <td>{formatInt(row.offPeakCost)}</td>
                              <td>{formatInt(row.dayKwh)}</td>
                              <td>{formatInt(row.dayCost)}</td>
                              <td>{formatInt(row.demandKva)}</td>
                              <td>{formatInt(row.demandCost)}</td>
                              <td>{formatInt(row.fixedChargesCost)}</td>
                              <td>{formatInt(row.fuelChargesCost)}</td>
                              <td>{formatInt(row.unit)}</td>
                              <td>{formatInt(row.amount)}</td>
                              <td>{formatInt(row.area)}</td>
                              <td>{formatIntensity(row.intensity)}</td>
                              <td>
                                <button
                                  type="button"
                                  className="qnre-btn-remove"
                                  onClick={() => handleDeleteElecEntry(row.id)}
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {elecFiltered.length > 0 && (
                  <div className="qnre-pagination">
                    <span className="qnre-page-info">
                      Showing {elecPaged.startIndex + 1}-{elecPaged.startIndex + elecPaged.rows.length} of {elecFiltered.length}
                    </span>
                    <div className="qnre-page-controls">
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={elecPaged.safePage === 1}
                        onClick={() => setElecPage((p) => Math.max(1, p - 1))}
                      >
                        Prev
                      </button>
                      {Array.from({ length: elecPaged.totalPages }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          className={`qnre-page-btn ${elecPaged.safePage === num ? 'is-active' : ''}`}
                          onClick={() => setElecPage(num)}
                        >
                          {num}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={elecPaged.safePage === elecPaged.totalPages}
                        onClick={() => setElecPage((p) => Math.min(elecPaged.totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Road Fuel Entry Button + Live Table on Page */}
          {showRoadSection && (
            <section className="qnre-road-panel" aria-label="Road vehicle fuel consumption">
              <div className="qnre-card">
                <div className="qnre-card-head">
                  <div>
                    <h2>Road Fuel Consumption Records</h2>
                  </div>
                  <div className="qnre-head-right">
                    {renderTopMonthFilter(
                      roadEntries,
                      roadSelectedMonth,
                      setRoadSelectedMonth,
                      setRoadPage,
                      'road'
                    )}
                    <label className="qnre-show-select-wrap">
                      <span>Show</span>
                      <select
                        className="qnre-show-select"
                        value={roadRowsPerPage}
                        onChange={(e) => {
                          const v = e.target.value;
                          setRoadRowsPerPage(v === 'All' ? 'All' : Number(v));
                          setRoadPage(1);
                        }}
                        aria-label="Road rows per page"
                      >
                        {PAGE_SIZE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                      <span>rows</span>
                    </label>
                    <button
                      type="button"
                      className="qnre-btn-primary"
                      onClick={openRoadModal}
                    >
                      + Add Road Fuel Entry
                    </button>
                  </div>
                </div>

                <div className="qnre-table-wrap">
                  <table className="qnre-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Date</th>
                        <th>Vehicle No</th>
                        <th>Vehicle Type</th>
                        <th>Division</th>
                        <th>Fuel Type</th>
                        <th>Fuel (L)</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roadPaged.rows.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="qnre-empty">
                            {roadEntries.length === 0
                              ? 'No Road fuel records added yet. Click "+ Add Road Fuel Entry" to open the form modal.'
                              : `No Road fuel records found for ${formatMonthLabel(roadSelectedMonth)}.`}
                          </td>
                        </tr>
                      ) : (
                        roadPaged.rows.map((row, idx) => (
                          <tr key={row.id}>
                            <td><span className="qnre-row-num">{roadPaged.startIndex + idx + 1}</span></td>
                            <td>{row.date}</td>
                            <td><strong>{row.vehicleNo}</strong></td>
                            <td>{row.vehicleType}</td>
                            <td>{row.division}</td>
                            <td>
                              <span className={`qnre-fuel-tag ${row.fuelType.toLowerCase()}`}>
                                {row.fuelType}
                              </span>
                            </td>
                            <td>{formatInt(row.fuelLiters)} L</td>
                            <td>
                              <button
                                type="button"
                                className="qnre-btn-remove"
                                onClick={() => handleDeleteRoadEntry(row.id)}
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

                {renderBottomTotalFuel(roadFiltered, roadSelectedMonth, null, true)}

                {roadFiltered.length > 0 && (
                  <div className="qnre-pagination">
                    <span className="qnre-page-info">
                      Showing {roadPaged.startIndex + 1}-{roadPaged.startIndex + roadPaged.rows.length} of {roadFiltered.length}
                    </span>
                    <div className="qnre-page-controls">
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={roadPaged.safePage === 1}
                        onClick={() => setRoadPage((p) => Math.max(1, p - 1))}
                      >
                        Prev
                      </button>
                      {Array.from({ length: roadPaged.totalPages }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          className={`qnre-page-btn ${roadPaged.safePage === num ? 'is-active' : ''}`}
                          onClick={() => setRoadPage(num)}
                        >
                          {num}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={roadPaged.safePage === roadPaged.totalPages}
                        onClick={() => setRoadPage((p) => Math.min(roadPaged.totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Off Road Fuel Entry Button + Live Table on Page */}
          {showOffRoadSection && (
            <section className="qnre-road-panel" aria-label="Off road vehicle fuel consumption">
              <div className="qnre-card">
                <div className="qnre-card-head">
                  <div>
                    <h2>Off Road Fuel Consumption Records</h2>
                  </div>
                  <div className="qnre-head-right">
                    {renderTopMonthFilter(
                      offRoadEntries,
                      offRoadSelectedMonth,
                      setOffRoadSelectedMonth,
                      setOffRoadPage,
                      'offroad'
                    )}
                    <label className="qnre-show-select-wrap">
                      <span>Show</span>
                      <select
                        className="qnre-show-select"
                        value={offRoadRowsPerPage}
                        onChange={(e) => {
                          const v = e.target.value;
                          setOffRoadRowsPerPage(v === 'All' ? 'All' : Number(v));
                          setOffRoadPage(1);
                        }}
                        aria-label="Off road rows per page"
                      >
                        {PAGE_SIZE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                      <span>rows</span>
                    </label>
                    <button
                      type="button"
                      className="qnre-btn-primary"
                      onClick={openOffRoadModal}
                    >
                      + Add Off Road Fuel Entry
                    </button>
                  </div>
                </div>

                <div className="qnre-table-wrap">
                  <table className="qnre-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Date</th>
                        <th>Location</th>
                        <th>Type of Vehicle</th>
                        <th>Fuel Type</th>
                        <th>Fuel (L)</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {offRoadPaged.rows.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="qnre-empty">
                            {offRoadEntries.length === 0
                              ? 'No Off Road fuel records added yet. Click "+ Add Off Road Fuel Entry" to open the form modal.'
                              : `No Off Road fuel records found for ${formatMonthLabel(offRoadSelectedMonth)}.`}
                          </td>
                        </tr>
                      ) : (
                        offRoadPaged.rows.map((row, idx) => (
                          <tr key={row.id}>
                            <td><span className="qnre-row-num">{offRoadPaged.startIndex + idx + 1}</span></td>
                            <td>{row.date}</td>
                            <td><strong>{row.location}</strong></td>
                            <td>{row.vehicleType}</td>
                            <td>
                              <span className={`qnre-fuel-tag ${row.fuelType.toLowerCase()}`}>
                                {row.fuelType}
                              </span>
                            </td>
                            <td>{formatInt(row.fuelLiters)} L</td>
                            <td>
                              <button
                                type="button"
                                className="qnre-btn-remove"
                                onClick={() => handleDeleteOffRoadEntry(row.id)}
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

                {renderBottomTotalFuel(offRoadFiltered, offRoadSelectedMonth, null, true)}

                {offRoadFiltered.length > 0 && (
                  <div className="qnre-pagination">
                    <span className="qnre-page-info">
                      Showing {offRoadPaged.startIndex + 1}-{offRoadPaged.startIndex + offRoadPaged.rows.length} of {offRoadFiltered.length}
                    </span>
                    <div className="qnre-page-controls">
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={offRoadPaged.safePage === 1}
                        onClick={() => setOffRoadPage((p) => Math.max(1, p - 1))}
                      >
                        Prev
                      </button>
                      {Array.from({ length: offRoadPaged.totalPages }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          className={`qnre-page-btn ${offRoadPaged.safePage === num ? 'is-active' : ''}`}
                          onClick={() => setOffRoadPage(num)}
                        >
                          {num}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={offRoadPaged.safePage === offRoadPaged.totalPages}
                        onClick={() => setOffRoadPage((p) => Math.min(offRoadPaged.totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Generator Fuel Consumption Button + Live Table on Page */}
          {showGeneratorSection && (
            <section className="qnre-road-panel" aria-label="Generator fuel consumption">
              <div className="qnre-card">
                <div className="qnre-card-head">
                  <div>
                    <h2>Generator Fuel Consumption Records</h2>
                  </div>
                  <div className="qnre-head-right">
                    {renderTopMonthFilter(
                      genEntries,
                      genSelectedMonth,
                      setGenSelectedMonth,
                      setGenPage,
                      'gen'
                    )}
                    <label className="qnre-show-select-wrap">
                      <span>Show</span>
                      <select
                        className="qnre-show-select"
                        value={genRowsPerPage}
                        onChange={(e) => {
                          const v = e.target.value;
                          setGenRowsPerPage(v === 'All' ? 'All' : Number(v));
                          setGenPage(1);
                        }}
                        aria-label="Generator rows per page"
                      >
                        {PAGE_SIZE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                      <span>rows</span>
                    </label>
                    <button
                      type="button"
                      className="qnre-btn-primary"
                      onClick={openGenModal}
                    >
                      + Add Generator Fuel Entry
                    </button>
                  </div>
                </div>

                <div className="qnre-table-wrap">
                  <table className="qnre-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Date</th>
                        <th>Location</th>
                        <th>Fuel (L)</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {genPaged.rows.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="qnre-empty">
                            {genEntries.length === 0
                              ? 'No Generator fuel records added yet. Click "+ Add Generator Fuel Entry" to open the form modal.'
                              : `No Generator fuel records found for ${formatMonthLabel(genSelectedMonth)}.`}
                          </td>
                        </tr>
                      ) : (
                        genPaged.rows.map((row, idx) => (
                          <tr key={row.id}>
                            <td><span className="qnre-row-num">{genPaged.startIndex + idx + 1}</span></td>
                            <td>{row.date}</td>
                            <td><strong>{row.location}</strong></td>
                            <td>{formatInt(row.fuelLiters)} L</td>
                            <td>
                              <button
                                type="button"
                                className="qnre-btn-remove"
                                onClick={() => handleDeleteGenEntry(row.id)}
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

                {renderBottomTotalFuel(genFiltered, genSelectedMonth)}

                {genFiltered.length > 0 && (
                  <div className="qnre-pagination">
                    <span className="qnre-page-info">
                      Showing {genPaged.startIndex + 1}-{genPaged.startIndex + genPaged.rows.length} of {genFiltered.length}
                    </span>
                    <div className="qnre-page-controls">
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={genPaged.safePage === 1}
                        onClick={() => setGenPage((p) => Math.max(1, p - 1))}
                      >
                        Prev
                      </button>
                      {Array.from({ length: genPaged.totalPages }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          className={`qnre-page-btn ${genPaged.safePage === num ? 'is-active' : ''}`}
                          onClick={() => setGenPage(num)}
                        >
                          {num}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={genPaged.safePage === genPaged.totalPages}
                        onClick={() => setGenPage((p) => Math.min(genPaged.totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Employee Fuel Paid by the Company Button + Live Table on Page */}
          {showEmployeeFuelSection && (
            <section className="qnre-road-panel" aria-label="Employee fuel paid by the company">
              <div className="qnre-card">
                <div className="qnre-card-head">
                  <div>
                    <h2>Employee Fuel Records</h2>
                  </div>
                  <div className="qnre-head-right">
                    {renderTopMonthFilter(
                      employeeFuelEntries,
                      empSelectedMonth,
                      setEmpSelectedMonth,
                      setEmpPage,
                      'emp'
                    )}
                    <label className="qnre-show-select-wrap">
                      <span>Show</span>
                      <select
                        className="qnre-show-select"
                        value={empRowsPerPage}
                        onChange={(e) => {
                          const v = e.target.value;
                          setEmpRowsPerPage(v === 'All' ? 'All' : Number(v));
                          setEmpPage(1);
                        }}
                        aria-label="Employee fuel rows per page"
                      >
                        {PAGE_SIZE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                      <span>rows</span>
                    </label>
                    <button
                      type="button"
                      className="qnre-btn-primary"
                      onClick={openEmployeeModal}
                    >
                      + Add Employee Fuel Entry
                    </button>
                  </div>
                </div>

                <div className="qnre-table-wrap">
                  <table className="qnre-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Date</th>
                        <th>Fuel Type</th>
                        <th>Fuel (L)</th>
                        <th>Cost</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empPaged.rows.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="qnre-empty">
                            {employeeFuelEntries.length === 0
                              ? 'No Employee Fuel records added yet. Click "+ Add Employee Fuel Entry" to open the form modal.'
                              : `No Employee Fuel records found for ${formatMonthLabel(empSelectedMonth)}.`}
                          </td>
                        </tr>
                      ) : (
                        empPaged.rows.map((row, idx) => (
                          <tr key={row.id}>
                            <td><span className="qnre-row-num">{empPaged.startIndex + idx + 1}</span></td>
                            <td>{row.date}</td>
                            <td>
                              <span className={`qnre-fuel-tag ${row.fuelType.toLowerCase()}`}>
                                {row.fuelType}
                              </span>
                            </td>
                            <td>{formatInt(row.fuelLiters)} L</td>
                            <td>{formatInt(row.cost)}</td>
                            <td>
                              <button
                                type="button"
                                className="qnre-btn-remove"
                                onClick={() => handleDeleteEmployeeFuelEntry(row.id)}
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

                {renderBottomTotalFuel(empFiltered, empSelectedMonth, empFilteredCost, true)}

                {empFiltered.length > 0 && (
                  <div className="qnre-pagination">
                    <span className="qnre-page-info">
                      Showing {empPaged.startIndex + 1}-{empPaged.startIndex + empPaged.rows.length} of {empFiltered.length}
                    </span>
                    <div className="qnre-page-controls">
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={empPaged.safePage === 1}
                        onClick={() => setEmpPage((p) => Math.max(1, p - 1))}
                      >
                        Prev
                      </button>
                      {Array.from({ length: empPaged.totalPages }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          className={`qnre-page-btn ${empPaged.safePage === num ? 'is-active' : ''}`}
                          onClick={() => setEmpPage(num)}
                        >
                          {num}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="qnre-page-btn"
                        disabled={empPaged.safePage === empPaged.totalPages}
                        onClick={() => setEmpPage((p) => Math.min(empPaged.totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Electricity Modal Form */}
          {elecModalOpen && (
            <div
              className="qnre-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="elec-modal-title"
              onClick={closeElecModal}
            >
              <div className="qnre-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qnre-modal-header">
                  <div>
                    <h2 id="elec-modal-title">
                      Electricity Consumption - {elecForm.locationType} ({elecForm.subLocation || 'None'})
                    </h2>
                    <span className="qnre-modal-sub">
                      {isEvLocation
                        ? 'EV Chargers - kWh & Cost Entry'
                        : isJfiLocation
                          ? `JFI Tower - ${elecForm.jfiZone}`
                          : `${elecForm.tariffType} Entry Form`}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="qnre-modal-close"
                    onClick={closeElecModal}
                    aria-label="Close modal"
                  >
                    x
                  </button>
                </div>

                <form className="qnre-elec-form qnre-modal-body" onSubmit={handleElecSubmit}>
                  {isEvLocation ? (
                    <>
                      <div className="qnre-field">
                        <label htmlFor="elec-location-type">Location Type <span className="qnre-req">*</span></label>
                        <select
                          id="elec-location-type"
                          required
                          value={elecForm.locationType}
                          onChange={(e) => handleElecLocationTypeChange(e.target.value)}
                        >
                          {EXCEL_ELECTRICITY_LOCATIONS.map((locGroup) => (
                            <option key={locGroup.id} value={locGroup.label}>
                              {locGroup.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="qnre-ev-box">
                        <div className="qnre-ev-box-head">
                          <span className="qnre-ev-box-title">EV Charger Consumption</span>
                          <span className="qnre-ev-badge">kWh &amp; Cost Only</span>
                        </div>

                        <div className="qnre-field" style={{ marginBottom: '10px' }}>
                          <label htmlFor="elec-ev-charger">EV Charger <span className="qnre-req">*</span></label>
                          <select
                            id="elec-ev-charger"
                            required
                            value={elecForm.subLocation}
                            onChange={(e) => handleElecSubLocationChange(e.target.value)}
                          >
                            {availableSubLocations.map((item) => (
                              <option key={item.address} value={item.address}>
                                {item.address}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="qnre-two-col">
                          <div className="qnre-field">
                            <label htmlFor="ev-kwh">kWh <span className="qnre-req">*</span></label>
                            <input
                              id="ev-kwh"
                              type="number"
                              step="1"
                              min="0"
                              required
                              placeholder="0"
                              value={elecForm.evKwh}
                              onChange={(e) => handleElecInputChange('evKwh', e.target.value)}
                            />
                          </div>

                          <div className="qnre-field">
                            <label htmlFor="ev-cost">Cost (LKR) <span className="qnre-req">*</span></label>
                            <input
                              id="ev-cost"
                              type="number"
                              step="1"
                              min="0"
                              required
                              placeholder="0"
                              value={elecForm.evCost}
                              onChange={(e) => handleElecInputChange('evCost', e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Step 1: Location Type -> Step 2: Tariff / Non-Tariff (or JFI Zone) */}
                      <div className="qnre-elec-meta-two">
                        <div className="qnre-field">
                          <label htmlFor="elec-location-type">Location Type <span className="qnre-req">*</span></label>
                          <select
                            id="elec-location-type"
                            required
                            value={elecForm.locationType}
                            onChange={(e) => handleElecLocationTypeChange(e.target.value)}
                          >
                            {EXCEL_ELECTRICITY_LOCATIONS.map((locGroup) => (
                              <option key={locGroup.id} value={locGroup.label}>
                                {locGroup.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {isJfiLocation ? (
                          <div className="qnre-field">
                            <label htmlFor="elec-jfi-zone">JFI Zone <span className="qnre-req">*</span></label>
                            <select
                              id="elec-jfi-zone"
                              required
                              value={elecForm.jfiZone}
                              onChange={(e) => handleElecInputChange('jfiZone', e.target.value)}
                            >
                              {activeLocationGroup.zones.map((zone) => (
                                <option key={zone} value={zone}>
                                  {zone}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <div className="qnre-field">
                            <label htmlFor="elec-tariff-select">Tariff / Non-Tariff <span className="qnre-req">*</span></label>
                            <select
                              id="elec-tariff-select"
                              required
                              value={elecForm.tariffType}
                              onChange={(e) => handleElecTariffTypeChange(e.target.value)}
                            >
                              <option value="Tariff">Tariff</option>
                              <option value="Non-Tariff">Non-Tariff</option>
                            </select>
                          </div>
                        )}
                      </div>

                      {/* Step 3: Filtered Locations + Auto-Filled Area (m2) */}
                      <div className="qnre-elec-meta-two">
                        <div className="qnre-field">
                          <label htmlFor="elec-sub-location">
                            {isJfiLocation
                              ? `${elecForm.locationType} Floors`
                              : `${elecForm.locationType} Locations (${elecForm.tariffType})`}{' '}
                            <span className="qnre-req">*</span>
                          </label>
                          <select
                            id="elec-sub-location"
                            required
                            value={elecForm.subLocation}
                            onChange={(e) => handleElecSubLocationChange(e.target.value)}
                          >
                            {availableSubLocations.length === 0 ? (
                              <option value="">
                                No {elecForm.tariffType} locations under {elecForm.locationType}
                              </option>
                            ) : (
                              availableSubLocations.map((item) => (
                                <option key={item.address} value={item.address}>
                                  {item.address}
                                </option>
                              ))
                            )}
                          </select>
                        </div>

                        <div className="qnre-field">
                          <label htmlFor="elec-area">Area (m2) <span className="qnre-req">*</span></label>
                          <input
                            id="elec-area"
                            type="number"
                            step="1"
                            min="1"
                            required
                            placeholder="Auto-filled from location (m2)"
                            value={elecForm.area}
                            onChange={(e) => handleElecInputChange('area', e.target.value)}
                          />
                        </div>
                      </div>

                      {/* Tariff Blocks: Peak, Off-Peak, Day, Demand, Fixed Charges (Cost), Fuel Charges (Cost) */}
                      <div className="qnre-elec-blocks-grid">
                        <div className={`qnre-sub-box ${isNonTariffMode ? 'is-dimmed' : ''}`}>
                          <div className="qnre-sub-box-head">
                            <span className="qnre-sub-box-title">Peak</span>
                            {isNonTariffMode && <span className="qnre-dim-tag">Tariff Only</span>}
                          </div>
                          <div className="qnre-two-col">
                            <div className="qnre-field">
                              <label htmlFor="peak-kwh">
                                kWh {!isNonTariffMode && <span className="qnre-req">*</span>}
                              </label>
                              <input
                                id="peak-kwh"
                                type="number"
                                step="1"
                                min="0"
                                required={!isNonTariffMode}
                                placeholder="0"
                                disabled={isNonTariffMode}
                                value={elecForm.peakKwh}
                                onChange={(e) => handleElecInputChange('peakKwh', e.target.value)}
                              />
                            </div>
                            <div className="qnre-field">
                              <label htmlFor="peak-cost">
                                Cost (LKR) {!isNonTariffMode && <span className="qnre-req">*</span>}
                              </label>
                              <input
                                id="peak-cost"
                                type="number"
                                step="1"
                                min="0"
                                required={!isNonTariffMode}
                                placeholder="0"
                                disabled={isNonTariffMode}
                                value={elecForm.peakCost}
                                onChange={(e) => handleElecInputChange('peakCost', e.target.value)}
                              />
                            </div>
                          </div>
                        </div>

                        <div className={`qnre-sub-box ${isNonTariffMode ? 'is-dimmed' : ''}`}>
                          <div className="qnre-sub-box-head">
                            <span className="qnre-sub-box-title">Off-Peak</span>
                            {isNonTariffMode && <span className="qnre-dim-tag">Tariff Only</span>}
                          </div>
                          <div className="qnre-two-col">
                            <div className="qnre-field">
                              <label htmlFor="offpeak-kwh">
                                kWh {!isNonTariffMode && <span className="qnre-req">*</span>}
                              </label>
                              <input
                                id="offpeak-kwh"
                                type="number"
                                step="1"
                                min="0"
                                required={!isNonTariffMode}
                                placeholder="0"
                                disabled={isNonTariffMode}
                                value={elecForm.offPeakKwh}
                                onChange={(e) => handleElecInputChange('offPeakKwh', e.target.value)}
                              />
                            </div>
                            <div className="qnre-field">
                              <label htmlFor="offpeak-cost">
                                Cost (LKR) {!isNonTariffMode && <span className="qnre-req">*</span>}
                              </label>
                              <input
                                id="offpeak-cost"
                                type="number"
                                step="1"
                                min="0"
                                required={!isNonTariffMode}
                                placeholder="0"
                                disabled={isNonTariffMode}
                                value={elecForm.offPeakCost}
                                onChange={(e) => handleElecInputChange('offPeakCost', e.target.value)}
                              />
                            </div>
                          </div>
                        </div>

                        <div className={`qnre-sub-box ${isNonTariffMode ? 'is-dimmed' : ''}`}>
                          <div className="qnre-sub-box-head">
                            <span className="qnre-sub-box-title">Day</span>
                            {isNonTariffMode && <span className="qnre-dim-tag">Tariff Only</span>}
                          </div>
                          <div className="qnre-two-col">
                            <div className="qnre-field">
                              <label htmlFor="day-kwh">
                                kWh {!isNonTariffMode && <span className="qnre-req">*</span>}
                              </label>
                              <input
                                id="day-kwh"
                                type="number"
                                step="1"
                                min="0"
                                required={!isNonTariffMode}
                                placeholder="0"
                                disabled={isNonTariffMode}
                                value={elecForm.dayKwh}
                                onChange={(e) => handleElecInputChange('dayKwh', e.target.value)}
                              />
                            </div>
                            <div className="qnre-field">
                              <label htmlFor="day-cost">
                                Cost (LKR) {!isNonTariffMode && <span className="qnre-req">*</span>}
                              </label>
                              <input
                                id="day-cost"
                                type="number"
                                step="1"
                                min="0"
                                required={!isNonTariffMode}
                                placeholder="0"
                                disabled={isNonTariffMode}
                                value={elecForm.dayCost}
                                onChange={(e) => handleElecInputChange('dayCost', e.target.value)}
                              />
                            </div>
                          </div>
                        </div>

                        <div className={`qnre-sub-box ${isNonTariffMode ? 'is-dimmed' : ''}`}>
                          <div className="qnre-sub-box-head">
                            <span className="qnre-sub-box-title">Demand</span>
                            {isNonTariffMode && <span className="qnre-dim-tag">Tariff Only</span>}
                          </div>
                          <div className="qnre-two-col">
                            <div className="qnre-field">
                              <label htmlFor="demand-kva">
                                kVA {!isNonTariffMode && <span className="qnre-req">*</span>}
                              </label>
                              <input
                                id="demand-kva"
                                type="number"
                                step="1"
                                min="0"
                                required={!isNonTariffMode}
                                placeholder="0"
                                disabled={isNonTariffMode}
                                value={elecForm.demandKva}
                                onChange={(e) => handleElecInputChange('demandKva', e.target.value)}
                              />
                            </div>
                            <div className="qnre-field">
                              <label htmlFor="demand-cost">
                                Cost (LKR) {!isNonTariffMode && <span className="qnre-req">*</span>}
                              </label>
                              <input
                                id="demand-cost"
                                type="number"
                                step="1"
                                min="0"
                                required={!isNonTariffMode}
                                placeholder="0"
                                disabled={isNonTariffMode}
                                value={elecForm.demandCost}
                                onChange={(e) => handleElecInputChange('demandCost', e.target.value)}
                              />
                            </div>
                          </div>
                        </div>

                        <div className={`qnre-sub-box ${isNonTariffMode ? 'is-dimmed' : ''}`}>
                          <div className="qnre-sub-box-head">
                            <span className="qnre-sub-box-title">Fixed Charges</span>
                            {isNonTariffMode && <span className="qnre-dim-tag">Tariff Only</span>}
                          </div>
                          <div className="qnre-field">
                            <label htmlFor="fixed-charges-cost">
                              Cost (LKR) {!isNonTariffMode && <span className="qnre-req">*</span>}
                            </label>
                            <input
                              id="fixed-charges-cost"
                              type="number"
                              step="1"
                              min="0"
                              required={!isNonTariffMode}
                              placeholder="0"
                              disabled={isNonTariffMode}
                              value={elecForm.fixedChargesCost}
                              onChange={(e) => handleElecInputChange('fixedChargesCost', e.target.value)}
                            />
                          </div>
                        </div>

                        <div className={`qnre-sub-box ${isNonTariffMode ? 'is-dimmed' : ''}`}>
                          <div className="qnre-sub-box-head">
                            <span className="qnre-sub-box-title">Fuel Charges</span>
                            {isNonTariffMode && <span className="qnre-dim-tag">Tariff Only</span>}
                          </div>
                          <div className="qnre-field">
                            <label htmlFor="fuel-charges-cost">
                              Cost (LKR) {!isNonTariffMode && <span className="qnre-req">*</span>}
                            </label>
                            <input
                              id="fuel-charges-cost"
                              type="number"
                              step="1"
                              min="0"
                              required={!isNonTariffMode}
                              placeholder="0"
                              disabled={isNonTariffMode}
                              value={elecForm.fuelChargesCost}
                              onChange={(e) => handleElecInputChange('fuelChargesCost', e.target.value)}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Summary & Intensity Fields (Unit, Amount, Intensity) */}
                      <div className={`qnre-elec-summary-box ${isNonTariffMode ? 'is-highlighted' : ''}`}>
                        <div className="qnre-summary-head">
                          <span className="qnre-summary-title">
                            {isNonTariffMode
                              ? 'Non-Tariff Fields (Unit & Amount Required - Intensity Auto-Calculated)'
                              : 'Summary & Intensity Fields (Auto-Calculated)'}
                          </span>
                          <span className="qnre-highlight-badge">
                            {isNonTariffMode ? 'Intensity Auto' : 'Auto-Fill'}
                          </span>
                        </div>

                        <div className="qnre-three-col">
                          <div className="qnre-field">
                            <label htmlFor="elec-unit">
                              {isNonTariffMode ? 'Unit (kWh)' : 'Unit (Peak + Off-Peak + Day kWh)'}{' '}
                              <span className="qnre-req">*</span>
                            </label>
                            <input
                              id="elec-unit"
                              type="number"
                              step="1"
                              min="0"
                              required
                              placeholder="e.g. 120"
                              readOnly={isTariffAutoMode}
                              value={elecForm.unit}
                              onChange={(e) => handleElecInputChange('unit', e.target.value)}
                            />
                          </div>

                          <div className="qnre-field">
                            <label htmlFor="elec-amount">
                              Amount (Total Cost) <span className="qnre-req">*</span>
                            </label>
                            <input
                              id="elec-amount"
                              type="number"
                              step="1"
                              min="0"
                              required
                              placeholder="e.g. 15000"
                              readOnly={isTariffAutoMode}
                              value={elecForm.amount}
                              onChange={(e) => handleElecInputChange('amount', e.target.value)}
                            />
                          </div>

                          <div className="qnre-field">
                            <label htmlFor="elec-intensity">
                              Intensity (Unit / Area) <span className="qnre-req">*</span>
                            </label>
                            <input
                              id="elec-intensity"
                              type="number"
                              step="any"
                              min="0"
                              required
                              placeholder="Auto-calculated (Unit / Area)"
                              readOnly
                              value={elecForm.intensity}
                            />
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {elecFormError && <p className="qnre-error">{elecFormError}</p>}

                  <div className="qnre-modal-footer">
                    <button
                      type="button"
                      className="qnre-btn-cancel"
                      onClick={closeElecModal}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="qnre-btn-primary">
                      Save &amp; Update Table
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Road Fuel Modal Form */}
          {roadModalOpen && (
            <div
              className="qnre-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="road-modal-title"
              onClick={closeRoadModal}
            >
              <div className="qnre-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qnre-modal-header">
                  <div>
                    <h2 id="road-modal-title">Road - Vehicle Fuel Entry</h2>
                    <span className="qnre-modal-sub">Own Vehicle - Road</span>
                  </div>
                  <button
                    type="button"
                    className="qnre-modal-close"
                    onClick={closeRoadModal}
                    aria-label="Close modal"
                  >
                    x
                  </button>
                </div>

                <form className="qnre-modal-body" onSubmit={handleRoadSubmit}>
                  <div className="qnre-two-col">
                    <div className="qnre-field">
                      <label htmlFor="road-date">Date <span className="qnre-req">*</span></label>
                      <input
                        id="road-date"
                        type="date"
                        required
                        value={roadForm.date}
                        onChange={(e) => handleRoadInputChange('date', e.target.value)}
                      />
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="road-vehicle-no">Vehicle No <span className="qnre-req">*</span></label>
                      <select
                        id="road-vehicle-no"
                        required
                        value={roadForm.vehicleNo}
                        onChange={(e) => handleRoadVehicleSelect(e.target.value)}
                      >
                        <option value="">-- Select Vehicle No --</option>
                        {ROAD_VEHICLES.map((v) => (
                          <option key={v.vehicleNo} value={v.vehicleNo}>
                            {v.vehicleNo}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="road-vehicle-type">Vehicle Type <span className="qnre-req">*</span></label>
                      <input
                        id="road-vehicle-type"
                        type="text"
                        required
                        placeholder="Auto-filled on Vehicle No select"
                        value={roadForm.vehicleType}
                        onChange={(e) => handleRoadInputChange('vehicleType', e.target.value)}
                      />
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="road-division">Division <span className="qnre-req">*</span></label>
                      <input
                        id="road-division"
                        type="text"
                        required
                        placeholder="Auto-filled on Vehicle No select"
                        value={roadForm.division}
                        onChange={(e) => handleRoadInputChange('division', e.target.value)}
                      />
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="road-fuel-type">Fuel Type <span className="qnre-req">*</span></label>
                      <select
                        id="road-fuel-type"
                        required
                        value={roadForm.fuelType}
                        onChange={(e) => handleRoadInputChange('fuelType', e.target.value)}
                      >
                        <option value="Petrol">Petrol</option>
                        <option value="Diesel">Diesel</option>
                      </select>
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="road-fuel-liters">Fuel (L) <span className="qnre-req">*</span></label>
                      <input
                        id="road-fuel-liters"
                        type="number"
                        step="1"
                        min="1"
                        required
                        placeholder="e.g. 45"
                        value={roadForm.fuelLiters}
                        onChange={(e) => handleRoadInputChange('fuelLiters', e.target.value)}
                      />
                    </div>
                  </div>

                  {roadFormError && <p className="qnre-error">{roadFormError}</p>}

                  <div className="qnre-modal-footer">
                    <button type="button" className="qnre-btn-cancel" onClick={closeRoadModal}>
                      Cancel
                    </button>
                    <button type="submit" className="qnre-btn-primary">
                      Save &amp; Update Table
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Off Road Fuel Modal Form */}
          {offRoadModalOpen && (
            <div
              className="qnre-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="offroad-modal-title"
              onClick={closeOffRoadModal}
            >
              <div className="qnre-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qnre-modal-header">
                  <div>
                    <h2 id="offroad-modal-title">Off Road - Fuel Entry</h2>
                    <span className="qnre-modal-sub">Own Vehicle - Off Road</span>
                  </div>
                  <button
                    type="button"
                    className="qnre-modal-close"
                    onClick={closeOffRoadModal}
                    aria-label="Close modal"
                  >
                    x
                  </button>
                </div>

                <form className="qnre-modal-body" onSubmit={handleOffRoadSubmit}>
                  <div className="qnre-two-col">
                    <div className="qnre-field">
                      <label htmlFor="offroad-date">Date <span className="qnre-req">*</span></label>
                      <input
                        id="offroad-date"
                        type="date"
                        required
                        value={offRoadForm.date}
                        onChange={(e) => handleOffRoadInputChange('date', e.target.value)}
                      />
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="offroad-location">Location <span className="qnre-req">*</span></label>
                      <select
                        id="offroad-location"
                        required
                        value={offRoadForm.location}
                        onChange={(e) => handleOffRoadInputChange('location', e.target.value)}
                      >
                        {OFF_ROAD_LOCATIONS.map((loc) => (
                          <option key={loc.id} value={loc.label}>
                            {loc.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="offroad-vehicle-type">Type of Vehicle <span className="qnre-req">*</span></label>
                      <select
                        id="offroad-vehicle-type"
                        required
                        value={offRoadForm.vehicleType}
                        onChange={(e) => handleOffRoadInputChange('vehicleType', e.target.value)}
                      >
                        {OFF_ROAD_VEHICLE_TYPES.map((vt) => (
                          <option key={vt.id} value={vt.label}>
                            {vt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="offroad-fuel-type">Fuel Type <span className="qnre-req">*</span></label>
                      <select
                        id="offroad-fuel-type"
                        required
                        value={offRoadForm.fuelType}
                        onChange={(e) => handleOffRoadInputChange('fuelType', e.target.value)}
                      >
                        <option value="Petrol">Petrol</option>
                        <option value="Diesel">Diesel</option>
                      </select>
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="offroad-fuel-liters">Fuel (L) <span className="qnre-req">*</span></label>
                      <input
                        id="offroad-fuel-liters"
                        type="number"
                        step="1"
                        min="1"
                        required
                        placeholder="e.g. 30"
                        value={offRoadForm.fuelLiters}
                        onChange={(e) => handleOffRoadInputChange('fuelLiters', e.target.value)}
                      />
                    </div>
                  </div>

                  {offRoadFormError && <p className="qnre-error">{offRoadFormError}</p>}

                  <div className="qnre-modal-footer">
                    <button type="button" className="qnre-btn-cancel" onClick={closeOffRoadModal}>
                      Cancel
                    </button>
                    <button type="submit" className="qnre-btn-primary">
                      Save &amp; Update Table
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Generator Fuel Modal Form */}
          {genModalOpen && (
            <div
              className="qnre-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="gen-modal-title"
              onClick={closeGenModal}
            >
              <div className="qnre-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qnre-modal-header">
                  <div>
                    <h2 id="gen-modal-title">Generator - Fuel Consumption Entry</h2>
                    <span className="qnre-modal-sub">Date, Location &amp; Fuel (L)</span>
                  </div>
                  <button
                    type="button"
                    className="qnre-modal-close"
                    onClick={closeGenModal}
                    aria-label="Close modal"
                  >
                    x
                  </button>
                </div>

                <form className="qnre-modal-body" onSubmit={handleGenSubmit}>
                  <div className="qnre-three-col">
                    <div className="qnre-field">
                      <label htmlFor="gen-date">Date <span className="qnre-req">*</span></label>
                      <input
                        id="gen-date"
                        type="date"
                        required
                        value={genForm.date}
                        onChange={(e) => handleGenInputChange('date', e.target.value)}
                      />
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="gen-location">Location <span className="qnre-req">*</span></label>
                      <select
                        id="gen-location"
                        required
                        value={genForm.location}
                        onChange={(e) => handleGenInputChange('location', e.target.value)}
                      >
                        {GENERATOR_LOCATIONS.map((loc) => (
                          <option key={loc.id} value={loc.label}>
                            {loc.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="gen-fuel-liters">Fuel (L) <span className="qnre-req">*</span></label>
                      <input
                        id="gen-fuel-liters"
                        type="number"
                        step="1"
                        min="1"
                        required
                        placeholder="e.g. 50"
                        value={genForm.fuelLiters}
                        onChange={(e) => handleGenInputChange('fuelLiters', e.target.value)}
                      />
                    </div>
                  </div>

                  {genFormError && <p className="qnre-error">{genFormError}</p>}

                  <div className="qnre-modal-footer">
                    <button type="button" className="qnre-btn-cancel" onClick={closeGenModal}>
                      Cancel
                    </button>
                    <button type="submit" className="qnre-btn-primary">
                      Save &amp; Update Table
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Employee Fuel Modal Form */}
          {employeeModalOpen && (
            <div
              className="qnre-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="employee-modal-title"
              onClick={closeEmployeeModal}
            >
              <div className="qnre-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="qnre-modal-header">
                  <div>
                    <h2 id="employee-modal-title">Employee Fuel Paid by the Company</h2>
                    <span className="qnre-modal-sub">Date, fuel type, quantity &amp; cost</span>
                  </div>
                  <button
                    type="button"
                    className="qnre-modal-close"
                    onClick={closeEmployeeModal}
                    aria-label="Close modal"
                  >
                    x
                  </button>
                </div>

                <form className="qnre-modal-body" onSubmit={handleEmployeeFuelSubmit}>
                  <div className="qnre-two-col">
                    <div className="qnre-field">
                      <label htmlFor="employee-date">Date <span className="qnre-req">*</span></label>
                      <input
                        id="employee-date"
                        type="date"
                        required
                        value={employeeFuelForm.date}
                        onChange={(e) => handleEmployeeFuelInputChange('date', e.target.value)}
                      />
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="employee-fuel-type">Fuel Type <span className="qnre-req">*</span></label>
                      <select
                        id="employee-fuel-type"
                        required
                        value={employeeFuelForm.fuelType}
                        onChange={(e) => handleEmployeeFuelInputChange('fuelType', e.target.value)}
                      >
                        <option value="Diesel">Diesel</option>
                        <option value="Petrol">Petrol</option>
                      </select>
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="employee-fuel-liters">Fuel (L) <span className="qnre-req">*</span></label>
                      <input
                        id="employee-fuel-liters"
                        type="number"
                        step="1"
                        min="1"
                        required
                        placeholder="e.g. 25"
                        value={employeeFuelForm.fuelLiters}
                        onChange={(e) => handleEmployeeFuelInputChange('fuelLiters', e.target.value)}
                      />
                    </div>

                    <div className="qnre-field">
                      <label htmlFor="employee-fuel-cost">Cost <span className="qnre-req">*</span></label>
                      <input
                        id="employee-fuel-cost"
                        type="number"
                        step="1"
                        min="0"
                        required
                        placeholder="e.g. 8500"
                        value={employeeFuelForm.cost}
                        onChange={(e) => handleEmployeeFuelInputChange('cost', e.target.value)}
                      />
                    </div>
                  </div>

                  {employeeFuelError && <p className="qnre-error">{employeeFuelError}</p>}

                  <div className="qnre-modal-footer">
                    <button type="button" className="qnre-btn-cancel" onClick={closeEmployeeModal}>
                      Cancel
                    </button>
                    <button type="submit" className="qnre-btn-primary">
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
.qnre-root{position:fixed;inset:0;width:100vw;height:100vh;overflow:hidden;background:#ffffff;color-scheme:light;
  font-family:'Poppins','Segoe UI',system-ui,sans-serif;color:#133318;text-align:left;letter-spacing:0}
.qnre-root *{box-sizing:border-box}
.qnre-root h1,.qnre-root h2,.qnre-root p{margin:0;letter-spacing:0;font-family:inherit}
.qnre-root h1,.qnre-root h2{color:#112b14}
.qnre-root button,.qnre-root input,.qnre-root select{font-family:inherit}
.qnre-root button{cursor:pointer}
.qnre-root button:focus-visible,.qnre-root input:focus-visible,.qnre-root select:focus-visible{outline:2px solid #22a648;outline-offset:2px}

.qnre-shell{position:relative;width:100%;height:100%;display:grid;grid-template-columns:82px minmax(0,1fr);
  transition:grid-template-columns 0.25s cubic-bezier(0.22, 1, 0.36, 1);overflow:hidden;background:#ffffff}
.qnre-shell.nav-expanded{grid-template-columns:236px minmax(0,1fr)}

.qnre-left-rail{position:relative;width:100%;height:100%;padding:14px 0 14px 12px;display:flex;align-items:stretch;min-width:0;background:#ffffff}
.qnre-main{height:100%;width:100%;min-width:0;padding:14px 18px 18px;background:#ffffff;overflow-y:auto;display:flex;flex-direction:column;gap:8px}

/* Section Heading + Compact Mini Pill Switcher */
.qnre-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.qnre-head h1{font-size:19px;font-weight:700;line-height:1.15;color:#112b14}
.qnre-sub{font-size:11px;color:#4b6b4f;font-style:italic;margin-top:2px}

.qnre-mode-tabs{display:inline-flex;align-items:center;gap:2px;padding:2.5px;border-radius:999px;
  background:#ffffff;border:1px solid #e5e7eb}
.qnre-mode-tab{height:26px;padding:0 11px;border-radius:999px;border:none;background:#ffffff;
  color:#1f4d26;font-size:10.5px;font-weight:600;white-space:nowrap;line-height:1;transition:all 0.16s ease}
.qnre-mode-tab:hover{background:#f9fafb;color:#112b14}
.qnre-mode-tab.is-active{color:#ffffff;
  background:linear-gradient(180deg,#2d8f40 0%,#1e6c2e 52%,#134b1e 100%);
  box-shadow:0 2px 6px rgba(13,54,21,0.2)}

/* Compact Horizontal Pill Bar */
.qnre-pill-bar{position:relative;z-index:10;display:flex;align-items:center;gap:4px;flex-wrap:wrap;width:100%;
  background:#ffffff;border:1px solid #e5e7eb;border-radius:999px;padding:4px;overflow:visible}

.qnre-pill-tab{border:none;background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;
  padding:6px 11px;border-radius:999px;white-space:nowrap;line-height:1.15;
  transition:background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease}

.qnre-pill-tab:hover{background:#f9fafb;color:#112b14}

.qnre-pill-tab.is-active{position:relative;overflow:hidden;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  color:#ffffff;border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;
  box-shadow:0 4px 10px rgba(13,54,21,0.22), inset 0 1px 1px rgba(255,255,255,0.42)}

/* Vehicle Dropdown */
.qnre-elec-wrap{position:relative;display:inline-flex}

.qnre-pill-dropdown{display:inline-flex;align-items:center;gap:5px}
.qnre-pill-caret{font-size:10px;line-height:1;opacity:0.95}

.qnre-vehicle-menu{position:absolute;top:calc(100% + 6px);left:0;min-width:150px;
  background:linear-gradient(180deg, #247c37 0%, #155122 100%);
  border:1px solid rgba(134,239,172,0.48);border-bottom:2.5px solid #0d3615;
  border-radius:12px;padding:4px;box-shadow:0 10px 22px rgba(13,54,21,0.28), inset 0 1px 1px rgba(255,255,255,0.35);
  display:flex;flex-direction:column;gap:3px;z-index:50}

.qnre-vehicle-item{width:100%;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.08);
  padding:6px 9px;border-radius:8px;display:flex;align-items:center;gap:7px;font-size:11px;font-weight:600;
  color:#ffffff;text-align:left;transition:background 0.15s ease, transform 0.14s ease}
.qnre-vehicle-item:hover{background:rgba(255,255,255,0.2);transform:translateX(2px)}
.qnre-vehicle-item.is-picked{background:rgba(255,255,255,0.24);border-color:rgba(187,247,208,0.6);color:#ffffff}

.qnre-vehicle-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
.qnre-vehicle-dot.road{background:#4ade80}
.qnre-vehicle-dot.off-road{background:#bef264}
.qnre-elec-check{margin-left:auto;font-weight:700;font-size:11px}

/* Cards, Forms & Tables */
.qnre-road-panel{position:relative;z-index:1;display:flex;flex-direction:column;gap:10px}
.qnre-card{background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 14px;
  box-shadow:0 2px 8px rgba(0,0,0,0.03)}
.qnre-card-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.qnre-card-head h2{font-size:13.5px;font-weight:600;line-height:1.2}
.qnre-head-right{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.qnre-show-select-wrap{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500;color:#4b6b4f}
.qnre-show-select{height:28px;padding:0 8px;border:1px solid #d1d5db;border-radius:999px;background:#ffffff;
  color:#133318;font-size:11px;font-weight:600;cursor:pointer}

/* Top Month / Filter Select (Above Table) */
.qnre-month-filter-select{height:28px;padding:0 28px 0 11px;border:1px solid #86efac;border-radius:999px;
  background-color:#f3fbf5;color:#14532d;font-size:11px;font-weight:600;cursor:pointer;appearance:none;-webkit-appearance:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%2314532d' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");
  background-repeat:no-repeat;background-position:right 10px center;background-size:10px 7px}
.qnre-month-filter-select:hover{background-color:#e6f6ec}

/* Bottom Calculated Total Fuel Bar (Below Table) */
.qnre-bottom-total-bar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;
  margin-top:10px;padding:9px 13px;border-radius:11px;background:#f3fbf5;border:1px solid #bbf7d0}
.qnre-bottom-total-left{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px}
.qnre-bottom-total-label{font-size:12px;font-weight:700;color:#112b14}
.qnre-bottom-total-period{font-size:11px;font-weight:600;color:#1f4d26}
.qnre-bottom-total-right{display:inline-flex;align-items:center;flex-wrap:wrap;gap:10px}
.qnre-bottom-total-count{font-size:11px;color:#4b6b4f;font-weight:500}
.qnre-bottom-fuel-chip{font-size:11px;padding:2.5px 10px;border-radius:999px;border:1px solid #d1d5db;background:#ffffff}
.qnre-bottom-fuel-chip.petrol{color:#8a5300;border-color:#fde68a;background:#fffbeb}
.qnre-bottom-fuel-chip.diesel{color:#14532d;border-color:#bbf7d0;background:#ecfdf5}
.qnre-bottom-total-cost{font-size:11px;color:#1f4d26;background:#ffffff;border:1px solid #d1d5db;
  padding:2.5px 10px;border-radius:999px}
.qnre-bottom-total-value{font-size:13px;font-weight:700;color:#ffffff;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  padding:3px 12px;border-radius:999px;box-shadow:0 2px 6px rgba(13,54,21,0.18)}

/* Compact Row Color Legend */
.qnre-row-legend{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:3px;font-size:10.5px;color:#4b6b4f}
.qnre-legend-item{display:inline-flex;align-items:center;gap:4px;font-weight:500}
.qnre-legend-swatch{width:11px;height:11px;border-radius:3px;display:inline-block}
.qnre-legend-swatch.is-tariff{background:#fff8e6;border:1px solid #e5e7eb}
.qnre-legend-swatch.is-non-tariff{background:#e6f6ec;border:1px solid #e5e7eb}

/* Electricity Form Layout */
.qnre-elec-form{display:flex;flex-direction:column;gap:12px}
.qnre-elec-meta-two{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px 12px}
.qnre-elec-blocks-grid{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px 12px}
.qnre-sub-box{border:1px solid #e5e7eb;background:#ffffff;border-radius:11px;padding:11px;
  transition:opacity 0.2s ease, background 0.2s ease, border-color 0.2s ease}
.qnre-sub-box.is-dimmed{opacity:0.52;background:#fafafa;border-color:#e5e7eb}
.qnre-sub-box.is-dimmed input{background:#f9fafb;color:#6b7280;cursor:not-allowed}
.qnre-sub-box-head{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px}
.qnre-sub-box-title{font-size:11.5px;font-weight:700;color:#112b14}
.qnre-dim-tag{background:#f3f4f6;color:#4b5563;font-size:9.5px;font-weight:600;
  padding:1.5px 6px;border-radius:999px}
.qnre-two-col{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px}
.qnre-three-col{display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:10px 12px}

/* Dedicated Compact Box for EV Chargers (kWh & Cost only) */
.qnre-ev-box{border:1.5px solid #86efac;background:#f9fefb;border-radius:12px;padding:12px}
.qnre-ev-box-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
.qnre-ev-box-title{font-size:12px;font-weight:700;color:#112b14}
.qnre-ev-badge{background:#dcfce7;color:#14532d;border:1px solid #86efac;font-size:10px;font-weight:600;
  padding:2px 8px;border-radius:999px}

.qnre-elec-summary-box{border:1px solid #e5e7eb;background:#ffffff;border-radius:11px;padding:11px;
  transition:all 0.2s ease}
.qnre-elec-summary-box.is-highlighted{border:1.5px solid #22a648;background:#ffffff;
  box-shadow:0 0 0 2px rgba(34,166,72,0.1)}
.qnre-summary-head{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px}
.qnre-summary-title{font-size:11.5px;font-weight:700;color:#133318}
.qnre-highlight-badge{background:#22a648;color:#ffffff;font-size:10px;font-weight:600;
  padding:1.5px 8px;border-radius:999px}

.qnre-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.qnre-field label{font-size:11px;font-weight:600;color:#1f4d26}
.qnre-req{color:#dc2626;font-weight:700}
.qnre-field input,.qnre-field select{width:100%;height:34px;padding:0 10px;border:1px solid #d1d5db;border-radius:9px;
  font-size:12px;color:#133318;background-color:#ffffff;transition:border-color 0.16s ease, box-shadow 0.16s ease}
.qnre-field input[readonly]{background-color:#f3fbf5;border-color:#86efac;font-weight:600;color:#14532d}
.qnre-field select{appearance:none;-webkit-appearance:none;padding-right:28px;cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%231f4d26' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");background-repeat:no-repeat;background-position:right 10px center;background-size:10px 7px}
.qnre-field input::placeholder{color:#9ca3af}
.qnre-field input:focus,.qnre-field select:focus{border-color:#22a648;outline:none;box-shadow:0 0 0 2.5px rgba(34,166,72,0.14)}

.qnre-btn-primary{position:relative;overflow:hidden;height:28px;padding:0 13px;
  border:1px solid rgba(134,239,172,0.52);border-bottom:2px solid #0d3615;border-radius:999px;
  background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  font-size:11px;font-weight:600;white-space:nowrap;line-height:1;
  box-shadow:0 3px 8px rgba(13,54,21,0.2), inset 0 1px 1px rgba(255,255,255,0.42)}
.qnre-btn-primary:hover{filter:brightness(1.05)}

.qnre-error{margin-top:2px;font-size:11px;font-weight:600;color:#b91c1c}

/* Table with Ash Header & Row Numbers */
.qnre-table-wrap{width:100%;overflow-x:auto;background:#ffffff}
.qnre-table{width:100%;border-collapse:separate;border-spacing:0;font-size:11px;background:#ffffff}
.qnre-table th,.qnre-table td{padding:7px 8px;border-bottom:1px solid #e5e7eb;white-space:nowrap;line-height:1.25}
.qnre-table td{background:#ffffff;text-align:center;font-size:11px}
.qnre-table th{background:#e6e5e0;color:#111827;font-weight:600;font-size:10.5px;text-align:center;border-bottom:1px solid #d4d3ce}
.qnre-table thead tr:first-child th:first-child{border-top-left-radius:10px}
.qnre-table thead tr:first-child th:last-child{border-top-right-radius:10px}

.qnre-table tbody tr.qnre-row-tariff td{background:#fffdf7}
.qnre-table tbody tr.qnre-row-tariff:hover td{background:#fff8e6}
.qnre-table tbody tr.qnre-row-non-tariff td{background:#f3fbf5}
.qnre-table tbody tr.qnre-row-non-tariff:hover td{background:#e6f6ec}
.qnre-table tbody tr:hover td{background:#fafafa}

.qnre-row-num{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;
  border-radius:999px;background:#ffffff;color:#166534;border:1px solid #d1d5db;font-weight:700;font-size:11px}

.qnre-empty{text-align:center !important;color:#6b7280;padding:14px 10px !important;font-size:11px !important;background:#ffffff !important}

.qnre-tariff-pill{display:inline-block;padding:1.5px 7px;border-radius:999px;font-size:10px;font-weight:600}
.qnre-tariff-pill.is-tariff{background:#ffffff;color:#93370d;border:1px solid #e5e7eb}
.qnre-tariff-pill.is-non-tariff{background:#ffffff;color:#14532d;border:1px solid #e5e7eb}

.qnre-fuel-tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:600;border:1px solid #e5e7eb;background:#ffffff}
.qnre-fuel-tag.petrol{color:#8a5300}
.qnre-fuel-tag.diesel{color:#14532d}

.qnre-btn-remove{border:1px solid #fecaca;background:#ffffff;color:#b91c1c;border-radius:999px;
  padding:4px 11px;font-size:10.5px;font-weight:600;white-space:nowrap;transition:background 0.15s ease}
.qnre-btn-remove:hover{background:#fef2f2}

/* Pagination */
.qnre-pagination{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px;padding-top:8px;border-top:1px solid #e5e7eb}
.qnre-page-info{font-size:11px;color:#4b6b4f;font-weight:500}
.qnre-page-controls{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.qnre-page-btn{min-width:30px;height:28px;padding:0 9px;border-radius:999px;border:1px solid #d1d5db;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600;transition:all 0.15s ease}
.qnre-page-btn:hover:not(:disabled){background:#f9fafb}
.qnre-page-btn:disabled{opacity:0.45;cursor:not-allowed}
.qnre-page-btn.is-active{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);
  border-color:rgba(134,239,172,0.52);color:#ffffff}

/* Modal */
.qnre-modal-backdrop{position:fixed;inset:0;z-index:200;background:rgba(15,23,42,0.35);
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}
.qnre-modal-card{width:100%;max-width:680px;max-height:90vh;background:#ffffff;
  border:1px solid #e5e7eb;border-radius:18px;
  box-shadow:0 20px 48px rgba(0,0,0,0.16);display:flex;flex-direction:column;overflow:hidden}
.qnre-modal-header{background:linear-gradient(180deg, #2d8f40 0%, #1e6c2e 52%, #134b1e 100%);color:#ffffff;
  border-bottom:1px solid rgba(134,239,172,0.45);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.qnre-modal-header h2{color:#ffffff;font-size:14.5px;font-weight:600}
.qnre-modal-sub{font-size:11px;color:#effbe0;display:inline-block;margin-top:1px}
.qnre-modal-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);
  background:rgba(255,255,255,0.2);color:#ffffff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.qnre-modal-close:hover{background:rgba(255,255,255,0.34)}
.qnre-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:#ffffff}
.qnre-modal-footer{display:flex;justify-content:flex-end;gap:8px;padding-top:12px;margin-top:2px;border-top:1px solid #e5e7eb}
.qnre-btn-cancel{height:31px;padding:0 14px;border:1px solid #d1d5db;border-radius:999px;
  background:#ffffff;color:#1f4d26;font-size:11px;font-weight:600}
.qnre-btn-cancel:hover{background:#f9fafb}
.qnre-modal-body .qnre-field input:not(:focus):not([readonly]),.qnre-modal-body .qnre-field select:not(:focus){background-color:#ffffff;border-color:#d1d5db}
.qnre-modal-body .qnre-error{margin:0}

@media (max-width:1024px){
  .qnre-form,.qnre-form-employee{grid-template-columns:repeat(2, minmax(0, 1fr))}
  .qnre-form-actions{grid-column:1 / -1}
}

@media (max-width:760px){
  .qnre-root{position:static;width:100%;height:auto;min-height:100vh;overflow:auto}
  .qnre-shell,.qnre-shell.nav-expanded{height:auto;min-height:100vh;grid-template-columns:minmax(0,1fr);overflow:visible}
  .qnre-left-rail{width:100%;height:auto;padding:10px 12px 0}
  .qnre-main{height:auto;padding:12px 12px}
  .qnre-pill-bar{border-radius:16px}
  .qnre-form,.qnre-form-offroad,.qnre-form-employee,.qnre-elec-meta-two,.qnre-elec-blocks-grid,.qnre-two-col,.qnre-three-col{grid-template-columns:1fr}
  .qnre-modal-footer{flex-direction:column-reverse}
}
`;