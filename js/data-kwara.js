/* FarmGov AI — Kwara State sample opportunities (FICTIONAL, inspired by real schemes) */
const KWARA_OPPS = [
  {
    id: 'kw-input-subsidy', type: 'SUBSIDY', level: 'Kwara',
    title: 'Kwara Smallholder Input Subsidy Scheme',
    provider: 'Kwara State Ministry of Agriculture (fictional)',
    description: 'Discounted improved seeds and fertilizer for smallholder farmers resident in Kwara State.',
    details: 'Registered smallholders receive an input voucher redeemable at accredited agro-dealers for maize, rice, cassava and vegetable inputs during the main planting season.',
    benefits: 'Up to 50% off certified seeds and NPK fertilizer (max 10 bags).',
    deadline: daysFromNow(12),
    howToApply: 'Visit your LGA agriculture office with a valid ID and complete the voucher registration form.',
    documents: ['Valid ID', 'Passport photograph', 'Farm location description'],
    rules: [
      { field: 'state', op: '==', value: 'Kwara', label: 'residence in Kwara State', why: 'you farm in Kwara State' },
      { field: 'farmSize', op: '<=', value: 5, label: 'a farm of 5 hectares or less', why: 'you are a smallholder with 5 hectares or less' }
    ]
  },
  {
    id: 'kw-irrigation', type: 'PROGRAM', level: 'Kwara',
    title: 'Kwara Dry-Season Irrigation Support Programme',
    provider: 'Kwara State Ministry of Agriculture (fictional)',
    description: 'Shared solar-pump irrigation access and training for crop farmers organised in cooperatives.',
    details: 'Cooperatives are allocated pump-hours on community irrigation schemes to grow vegetables, rice and maize during the dry season.',
    benefits: 'Free pump access for one dry season plus irrigation training.',
    deadline: daysFromNow(45),
    howToApply: 'Your cooperative secretary submits a group application through the state agricultural office.',
    documents: ['Cooperative registration certificate', 'List of members', 'Farm plot map'],
    rules: [
      { field: 'state', op: '==', value: 'Kwara', label: 'residence in Kwara State', why: 'you farm in Kwara State' },
      { field: 'farmType', op: 'in', value: ['crop', 'mixed'], label: 'crop or mixed farming', why: 'you grow crops' },
      { field: 'cooperative', op: '==', value: 'yes', label: 'registered cooperative membership', why: 'you belong to a registered cooperative' }
    ]
  },
  {
    id: 'kw-youth-grant', type: 'GRANT', level: 'Kwara',
    title: 'Kwara Youth Agripreneur Grant',
    provider: 'Kwara State Youth & Agribusiness Office (fictional)',
    description: 'Start-up grant for young farmers aged 18–35 starting or growing an agribusiness.',
    details: 'A one-off grant for equipment, inputs or processing tools, with mentoring from experienced agribusiness owners.',
    benefits: '₦150,000 – ₦300,000 start-up grant plus 6 months of mentoring.',
    deadline: daysFromNow(21),
    howToApply: 'Submit a one-page business plan through the state youth portal.',
    documents: ['NIN', 'One-page business plan', 'Passport photograph'],
    rules: [
      { field: 'state', op: '==', value: 'Kwara', label: 'residence in Kwara State', why: 'you farm in Kwara State' },
      { field: 'age', op: '>=', value: 18, label: 'age 18 or above', why: 'you are at least 18' },
      { field: 'age', op: '<=', value: 35, label: 'age 35 or below', why: 'you are 35 or younger' }
    ]
  },
  {
    id: 'kw-extension', type: 'PROGRAM', level: 'Kwara',
    title: 'Kwara Farmer Extension Services Enrolment',
    provider: 'Kwara Agricultural Development Project (fictional)',
    description: 'Free advice, soil testing and field visits from extension officers. Open to all Kwara farmers.',
    details: 'Enrolled farmers get seasonal planting advice, pest alerts and access to farmer field schools in their LGA.',
    benefits: 'Free extension visits, soil test and training days.',
    deadline: daysFromNow(90),
    howToApply: 'Register with the extension officer in your LGA or at any agricultural office.',
    documents: ['Any valid ID'],
    rules: [
      { field: 'state', op: '==', value: 'Kwara', label: 'residence in Kwara State', why: 'this programme is open to all farmers in Kwara State, and you farm there' }
    ]
  },
  {
    id: 'kw-livestock-support', type: 'SUBSIDY', level: 'Kwara',
    title: 'Kwara Livestock Vaccination & Feed Support',
    provider: 'Kwara State Veterinary Services (fictional)',
    description: 'Subsidised vaccines and feed supplements for poultry, goat and cattle keepers.',
    details: 'Covers routine vaccination (e.g. Newcastle disease, PPR) and discounted feed during the dry season.',
    benefits: 'Free routine vaccination and 30% off supplementary feed.',
    deadline: daysFromNow(28),
    howToApply: 'Register your animals at the nearest veterinary clinic.',
    documents: ['Valid ID', 'Estimate of livestock numbers'],
    rules: [
      { field: 'state', op: '==', value: 'Kwara', label: 'residence in Kwara State', why: 'you farm in Kwara State' },
      { field: 'farmType', op: 'in', value: ['livestock', 'mixed'], label: 'livestock or mixed farming', why: 'you keep livestock' }
    ]
  }
];
