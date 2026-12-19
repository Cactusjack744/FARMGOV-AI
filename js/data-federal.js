/* FarmGov AI — Federal sample opportunities (FICTIONAL, inspired by real schemes) */
const NIN_RULE = { field: 'nin', op: 'exists', value: true, label: 'a National Identification Number (NIN)', why: 'you have provided your NIN' };

const FEDERAL_OPPS = [
  {
    id: 'fed-abp-style', type: 'PROGRAM', level: 'Federal',
    title: 'National Anchor Farmers Credit Programme (ABP-style)',
    provider: 'Federal Ministry of Agriculture (fictional, inspired by Anchor Borrowers\' Programme)',
    description: 'Low-interest input and cash credit for cooperative-registered farmers linked to produce buyers.',
    details: 'Farmers receive inputs on credit and repay in produce to an anchor company that guarantees a market.',
    benefits: 'Input credit up to ₦500,000 at single-digit interest.',
    deadline: daysFromNow(35),
    howToApply: 'Apply through your cooperative, which lodges applications with the participating bank.',
    documents: ['NIN', 'Cooperative membership letter', 'Bank account details'],
    rules: [
      { field: 'cooperative', op: '==', value: 'yes', label: 'registered cooperative membership', why: 'you belong to a registered cooperative' },
      NIN_RULE,
      { field: 'farmSize', op: '>=', value: 1, label: 'a farm of at least 1 hectare', why: 'your farm is at least 1 hectare' },
      { field: 'farmSize', op: '<=', value: 10, label: 'a farm of 10 hectares or less', why: 'your farm is within the 10 hectare limit' }
    ]
  },
  {
    id: 'cbn-agri-credit', type: 'GRANT', level: 'Federal',
    title: 'Agri-Business Small Farmer Credit Window (CBN-style)',
    provider: 'Central Bank of Nigeria initiative (fictional, inspired by CBN agri schemes)',
    description: 'Concessionary credit for experienced farmers expanding production or processing.',
    details: 'Funds are channelled through partner banks for working capital and small equipment purchases.',
    benefits: 'Credit up to ₦1,000,000 with a repayment grace period.',
    deadline: daysFromNow(60),
    howToApply: 'Apply at a participating bank branch with your NIN and farm records.',
    documents: ['NIN', 'Bank statement or farm records', 'Passport photograph'],
    rules: [
      { field: 'experience', op: '>=', value: 2, label: 'at least 2 years of farming experience', why: 'you have at least 2 years of experience' },
      NIN_RULE
    ]
  },
  {
    id: 'fed-fertilizer-subsidy', type: 'SUBSIDY', level: 'Federal',
    title: 'Federal Fertilizer Support Scheme',
    provider: 'Federal Ministry of Agriculture (fictional)',
    description: 'Subsidised fertilizer for verified farmers, delivered through NIN-based registration.',
    details: 'Verified farmers can buy subsidised fertilizer bags at designated outlets during the farming season.',
    benefits: 'Fertilizer at a reduced price for up to 10 hectares.',
    deadline: daysFromNow(8),
    howToApply: 'Register with your NIN at your LGA agriculture office.',
    documents: ['NIN', 'Phone number'],
    rules: [
      NIN_RULE,
      { field: 'farmSize', op: '<=', value: 10, label: 'a farm of 10 hectares or less', why: 'your farm is within the 10 hectare limit' }
    ]
  },
  {
    id: 'fed-livestock-dev', type: 'PROGRAM', level: 'Federal',
    title: 'National Livestock Development Programme',
    provider: 'Federal Ministry of Livestock Development (fictional)',
    description: 'Improved breeds, pasture support and training for livestock farmers.',
    details: 'Supports poultry, small ruminant and cattle farmers with breeding stock, training and market access.',
    benefits: 'Improved breeding stock and a starter feed pack.',
    deadline: daysFromNow(50),
    howToApply: 'Register through the state livestock office and attend an induction session.',
    documents: ['Valid ID', 'Proof of existing livestock'],
    rules: [
      { field: 'farmType', op: 'in', value: ['livestock', 'mixed'], label: 'livestock or mixed farming', why: 'you keep livestock' },
      { field: 'experience', op: '>=', value: 1, label: 'at least 1 year of farming experience', why: 'you have at least 1 year of experience' }
    ]
  },
  {
    id: 'fed-fisheries', type: 'GRANT', level: 'Federal',
    title: 'Fisheries & Aquaculture Starter Support',
    provider: 'Federal Department of Fisheries (fictional)',
    description: 'Fingerlings, feed and pond-setup support for fish farmers.',
    details: 'Helps new and existing fish farmers set up or rehabilitate ponds with quality fingerlings and training.',
    benefits: 'Starter pack of fingerlings and feed plus pond training.',
    deadline: daysFromNow(40),
    howToApply: 'Apply online or at the state fisheries office with your pond details.',
    documents: ['Valid ID', 'Pond location or plan'],
    rules: [
      { field: 'farmType', op: 'in', value: ['fish', 'mixed'], label: 'fish or mixed farming', why: 'you practise fish farming' }
    ]
  },
  {
    id: 'fed-large-commercial', type: 'GRANT', level: 'Federal',
    title: 'Large-Scale Commercial Farm Expansion Grant',
    provider: 'Federal Agribusiness Investment Office (fictional)',
    description: 'Co-funding for commercial farms of 20 hectares or more investing in mechanisation.',
    details: 'Matching grant for tractors, processing lines and storage for large commercial operations.',
    benefits: 'Matching grant up to ₦10,000,000.',
    deadline: daysFromNow(70),
    howToApply: 'Submit a full business plan and farm audit through the investment portal.',
    documents: ['NIN', 'Business plan', 'Land title or lease', 'Audited accounts'],
    rules: [
      { field: 'farmSize', op: '>=', value: 20, label: 'a farm of at least 20 hectares', why: 'your farm is at least 20 hectares' },
      NIN_RULE
    ]
  }
];

/** All opportunities combined (data.js, data-kwara.js and data-federal.js must load first). */
const OPPORTUNITIES = KWARA_OPPS.concat(FEDERAL_OPPS);
