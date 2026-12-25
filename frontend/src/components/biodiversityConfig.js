export const PERFORMANCE_SECTIONS = [
  {
    id: 'tree-planting',
    number: '1',
    title: 'Tree Planting Activities',
    question: 'Have any tree planting or restoration activities been conducted during reporting period?',
    fields: [
      { key: 'projectSiteName', label: 'Project / Site Name' },
      { key: 'plantSpecies', label: 'Name of Plant Species' },
      { key: 'plantsPlanted', label: 'Number of Plant Planted' },
      { key: 'purposeOfPlanting', label: 'Purpose of Planting' }
    ]
  },
  {
    id: 'awareness-programmes',
    number: '2',
    title: 'Environmental Awareness Programmes',
    question: 'Have any environmental awareness programmes or educational sessions been conducted during the reporting period?',
    fields: [
      { key: 'programmeName', label: 'Project / Name of Programme' },
      { key: 'awarenessTopic', label: 'Awareness Topic' },
      { key: 'targetAudience', label: 'Target Audience' },
      { key: 'participantsCount', label: 'Number of Participants' },
      { key: 'volunteeringHours', label: 'Employee Volunteering Hours' }
    ]
  },
  {
    id: 'other-initiatives',
    number: '3',
    title: 'Other Environmental Projects / Initiatives',
    question: 'Have any other environmental projects or initiatives been implemented during reporting period?',
    fields: [
      { key: 'initiativeName', label: 'Name of Environmental Initiative' },
      { key: 'initiativeDescription', label: 'Description of Initiative' },
      { key: 'beneficiariesCount', label: 'Number of Beneficiaries (If Applicable)' }
    ]
  },
  {
    id: 'impact-assessment',
    number: '4',
    title: 'Biodiversity Impact Assessment',
    question: 'Have site operations resulted in any actual or potential impact on biodiversity or natural habitats during the reporting period?',
    fields: [
      { key: 'projectSiteName', label: 'Name of project site' },
      { key: 'impactDescription', label: 'Description of Biodiversity Impact' },
      { key: 'speciesHabitatAffected', label: 'Species / Habitat Affected' },
      { key: 'estimatedAreaAffected', label: 'Estimated Area Affected (If Applicable)' },
      { key: 'mitigationMeasures', label: 'Mitigation Measures Implemented' }
    ]
  }
];

export function getRecordYearMonth(row) {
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
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}