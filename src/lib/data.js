export const base = import.meta.env.BASE_URL;
export const RESUME = `${base}assets/Ismaeel_Ibrahim_Resume.pdf`;
export const EMAIL = 'ismaeelibrahim.dps@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/ismaeelibrahim';
export const GITHUB = 'https://github.com/ISMAEEL-IBRAHIM';

export const SCREENS = [
  { id: 'sap', label: 'Order to cash' },
  { id: 'gauge', label: 'Gauge Money' },
  { id: 'work', label: 'Work manifest' },
  { id: 'skills', label: 'Skills yard' },
  { id: 'about', label: 'Profile' },
  { id: 'contact', label: 'Contact' },
];

export const O2C = [
  { step: 'Set up', status: 'Configured', title: 'Build the company first.',
    body: 'Nothing ships until the structure exists. I create and configure companies, enterprise structure, and customer and material master data in SAP S/4HANA.',
    tags: ['Enterprise structure', 'Customer master', 'Material master'] },
  { step: 'Order', status: 'Order created', title: 'One order leaves the stack.',
    body: 'I enter sales orders using the different SD sales document types, and follow what each one triggers downstream.',
    tags: ['SAP SD', 'Sales documents'] },
  { step: 'Delivery', status: 'In transit', title: 'The goods move.',
    body: 'The order becomes a delivery. During two internships at Technoval, an SAP Partner, I saw how SD, MM, FI and PP connect inside a client’s business.',
    tags: ['Delivery', 'Technoval 2023, 2024'] },
  { step: 'Billing', status: 'Billed', title: 'The invoice closes the loop.',
    body: 'I take the order through to billing, the last document in my order-to-cash practice.',
    tags: ['Billing', 'Order-to-cash'] },
  { step: 'Next', status: 'In progress', title: 'The rest of the yard.',
    body: 'SAP SD certification is in progress. I am learning pricing and how SD integrates with finance (FI) and materials management (MM). Warehouse management (EWM) is next.',
    tags: ['SD certification', 'Pricing', 'FI', 'MM', 'EWM'] },
];

export const SCOPE = [
  { name: 'Bank linking', r: 92, speed: 0.20, a: 0.4 },
  { name: 'Categorisation', r: 128, speed: -0.14, a: 2.3 },
  { name: 'Cash-flow forecast', r: 164, speed: 0.11, a: 4.1 },
  { name: 'Budgets', r: 200, speed: -0.085, a: 5.4 },
  { name: 'AI financial coach', r: 236, speed: 0.065, a: 1.2 },
];

export const WORK = [
  { kind: 'Company', name: 'IZZZ Systems', role: 'Founder', place: 'Halifax, NS', date: '2026 – now', status: 'Active',
    points: ['Founded IZZZ Systems to build AI software and automation for businesses.', 'Gauge Money, an AI personal finance app, is its first product.'], jump: 'gauge' },
  { kind: 'Job', name: 'Best Buy Canada', role: 'Sales Advisor, Computing', place: 'Halifax, NS', date: 'Oct 2026 – now', status: 'Active',
    points: ['Ask customers how they will use a device and what they want to spend, then recommend computers and tablets that fit.', 'Explain technical specs in plain language and compare models side by side, so customers understand what they are paying for.'] },
  { kind: 'Project', name: 'International M&A consulting', role: 'MBA consulting team of 4', place: 'Mexico', date: '2026', status: 'Complete',
    points: ['Advised a Mexican company on M&A as part of its plan to expand into the U.S. The client is confidential.', 'Screened potential U.S. acquisition targets against the selection criteria our team developed.'] },
  { kind: 'Project', name: 'Bell Island Co-operative', role: 'MBA case competition, team of 5', place: 'Newfoundland', date: '2025', status: 'Complete',
    points: ['Built a 3-phase, 5-year revitalization plan for a rural co-op facing population decline.', 'Owned the implementation planning across all three phases, from foundational issues to tourism and agriculture-led growth.'] },
  { kind: 'Job', name: 'Technoval Information Systems', role: 'Intern, SAP Partner firm', place: 'Hyderabad', date: '2023, 2024', status: 'Complete',
    points: ['Watched an SAP Partner deliver ERP projects end to end, three months each year.', 'Learned from module leads how business requirements become ERP configuration and workflows.'] },
  { kind: 'Company', name: 'Rabih Trades', role: 'Seasonal dry fruits venture', place: 'Hyderabad', date: '2023', status: 'Closed',
    points: ['Found and negotiated with suppliers, managed stock, pricing and accounts, and sold the first 48 kg order at a profit.', 'A second order of 128 kg arrived in poor quality. Sold it wholesale at cost, recovered the money, and closed the business.'] },
  { kind: 'Project', name: 'SEWA Project', role: 'Led a team of 6', place: 'Hyderabad', date: '2020', status: 'Complete',
    points: ['Delivered educational workshops to 100+ underprivileged students within a 10-day program.', 'Coordinated scheduling, delegation and stakeholders so every planned session ran on time.'] },
  { kind: 'Project', name: 'Reckoning with Jemima', role: 'Brand strategy case study', place: 'MBA', date: 'Case', status: 'Complete',
    points: ['Can a brand with roots in racial stereotypes be remade? Weighed four options: full rebrand, derived brand, migration to Quaker, or discontinuing the line.', 'Recommended a full new brand, with a six-phase implementation plan.'],
    file: `${base}assets/Reckoning_With_Jemima.pdf` },
];

export const YARD = [
  { bay: 'SAP & ERP', items: ['SAP S/4HANA', 'SAP SD', 'Order-to-cash cycle', 'Enterprise structure', 'Customer master data', 'Material master data', 'Sales documents', 'Delivery & billing'], learning: ['Pricing', 'SD–FI integration', 'SD–MM integration'] },
  { bay: 'Analysis', items: ['Requirements gathering', 'User stories', 'Acceptance criteria', 'Process improvement', 'M&A screening'] },
  { bay: 'Delivery', items: ['Agile release planning', 'Implementation planning', 'Acceptance testing', 'Cutover planning', 'Rollback planning', 'Linear'] },
  { bay: 'Client', items: ['Needs assessment', 'Consultative selling', 'Stakeholder communication', 'Documentation'] },
  { bay: 'Data & AI', items: ['Excel pivot tables', 'Financial modelling', 'Data tracking', 'Data migration', 'Claude Code', 'Codex'] },
];
