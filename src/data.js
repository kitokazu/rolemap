/* Seed data. The model mirrors the PRD: employees, projects, roles, and
   assignments as a separate many-to-many entity. */

export const SEED_PROJECTS = [
  { id: 'alpha', name: 'Project Alpha', code: 'ALP', color: '#4b5bd0' },
  { id: 'beta',  name: 'Project Beta',  code: 'BET', color: '#0f9488' },
  { id: 'gamma', name: 'Project Gamma', code: 'GAM', color: '#c14f78' },
  { id: 'plat',  name: 'Internal Platform', code: 'PLT', color: '#64748b' },
];

export const SEED_ROLES = [
  { id: 'pm',  name: 'Project Manager' },
  { id: 'se',  name: 'Software Engineer' },
  { id: 'des', name: 'Designer' },
  { id: 'qa',  name: 'QA Engineer' },
];

/* Colors assigned to newly created projects, first unused wins */
export const PROJECT_PALETTE = [
  '#4b5bd0', '#0f9488', '#c14f78', '#64748b',
  '#b3762e', '#5b8def', '#7c5bd0', '#2e8f5b',
];

export const SKILLS = ['Technical', 'System design', 'Domain', 'Communication', 'Leadership', 'Execution'];
export const SKILL_AXIS = ['Technical', 'Sys design', 'Domain', 'Comm', 'Leadership', 'Execution'];
export const RATING_LABELS = ['Beginner', 'Developing', 'Proficient', 'Advanced', 'Expert'];

/* Dates are ISO 'YYYY-MM-DD' strings, formatted per-locale at render time. */
export const SEED_EMPLOYEES = [
  { id: 'e1',  name: 'Shohei Ohtani',     title: 'Senior Software Engineer', dept: 'Engineering', loc: 'Remote', exp: 5,  since: 2022, mgr: 'Michael Jordan',  skills: [4, 4, 3, 4, 2, 4], reviewed: '2026-06-01' },
  { id: 'e2',  name: 'LeBron James',    title: 'Software Engineer',        dept: 'Engineering', loc: 'NYC',    exp: 3,  since: 2024, mgr: 'Michael Jordan',  skills: [3, 2, 3, 3, 2, 3], reviewed: '2026-06-01' },
  { id: 'e3',  name: 'Taylor Swift',    title: 'Senior Project Manager',   dept: 'Program Office', loc: 'NYC', exp: 9,  since: 2020, mgr: 'Oprah Winfrey', skills: [2, 3, 5, 5, 4, 5], reviewed: '2026-05-01' },
  { id: 'e4',  name: 'Serena Williams',   title: 'Project Manager',          dept: 'Program Office', loc: 'Remote', exp: 6, since: 2022, mgr: 'Oprah Winfrey', skills: [2, 2, 4, 5, 3, 4], reviewed: '2026-06-01' },
  { id: 'e5',  name: 'Beyonce Knowles',   title: 'Senior Product Designer',  dept: 'Design',      loc: 'Berlin', exp: 7,  since: 2021, mgr: 'Oprah Winfrey', skills: [3, 4, 4, 4, 3, 4], reviewed: '2026-04-01' },
  { id: 'e6',  name: 'Tom Holland',   title: 'Product Designer',         dept: 'Design',      loc: 'Remote', exp: 4,  since: 2023, mgr: 'Oprah Winfrey', skills: [3, 3, 3, 4, 2, 3], reviewed: '2026-06-01' },
  { id: 'e7',  name: 'Naomi Osaka',   title: 'QA Engineer',              dept: 'Quality',     loc: 'Tokyo',  exp: 5,  since: 2022, mgr: 'Michael Jordan',  skills: [4, 3, 3, 3, 2, 4], reviewed: '2026-05-01' },
  { id: 'e8',  name: 'Meryl Streep', title: 'Staff Software Engineer',  dept: 'Engineering', loc: 'Remote', exp: 11, since: 2019, mgr: 'Michael Jordan',  skills: [5, 5, 4, 3, 4, 4], reviewed: '2026-06-01' },
  { id: 'e9',  name: 'Olivia Rodrigo',      title: 'Software Engineer',        dept: 'Engineering', loc: 'NYC',    exp: 2,  since: 2025, mgr: 'Michael Jordan',  skills: [3, 2, 2, 3, 1, 3], reviewed: '2026-06-01' },
  { id: 'e10', name: 'Cristiano Ronaldo',     title: 'Senior Software Engineer', dept: 'Engineering', loc: 'Berlin', exp: 8,  since: 2021, mgr: 'Michael Jordan',  skills: [5, 4, 3, 3, 3, 4], reviewed: '2026-03-01' },
  { id: 'e11', name: 'Mohamed Salah',    title: 'Senior QA Engineer',       dept: 'Quality',     loc: 'Remote', exp: 7,  since: 2020, mgr: 'Michael Jordan',  skills: [4, 3, 4, 3, 3, 5], reviewed: '2026-06-01' },
  { id: 'e12', name: 'Emma Watson',      title: 'Project Manager',          dept: 'Program Office', loc: 'Remote', exp: 5, since: 2023, mgr: 'Oprah Winfrey', skills: [2, 2, 4, 4, 3, 4], reviewed: '2026-05-01' },
  { id: 'e13', name: 'Harry Styles',     title: 'Software Engineer',        dept: 'Engineering', loc: 'NYC',    exp: 4,  since: 2023, mgr: 'Michael Jordan',  skills: [4, 3, 2, 2, 2, 3], reviewed: '2026-06-01' },
  { id: 'e14', name: 'Ariana Grande',   title: 'Product Designer',         dept: 'Design',      loc: 'Remote', exp: 3,  since: 2024, mgr: 'Oprah Winfrey', skills: [3, 3, 2, 4, 2, 3], reviewed: '2026-06-01' },
  { id: 'e15', name: 'Roger Federer',      title: 'QA Engineer',              dept: 'Quality',     loc: 'Berlin', exp: 6,  since: 2021, mgr: 'Michael Jordan',  skills: [4, 3, 4, 3, 2, 4], reviewed: '2026-04-01' },
  /* Managers — org chart roots, clickable like everyone else */
  { id: 'e16', name: 'Michael Jordan', title: 'Director of Engineering', dept: 'Engineering', loc: 'NYC', exp: 15, since: 2018, mgr: 'Oprah Winfrey', skills: [4, 5, 4, 4, 5, 5], reviewed: '2026-05-01' },
  { id: 'e17', name: 'Oprah Winfrey', title: 'VP of Delivery', dept: 'Leadership', loc: 'NYC', exp: 20, since: 2017, mgr: null, skills: [3, 4, 5, 5, 5, 5], reviewed: '2026-04-01' },
];

export const SEED_ASSIGNMENTS = [
  { id: 'a1',  emp: 'e1',  p: 'alpha', r: 'se',  alloc: 60,  primary: true },
  { id: 'a2',  emp: 'e1',  p: 'beta',  r: 'se',  alloc: 40 },
  { id: 'a3',  emp: 'e2',  p: 'beta',  r: 'se',  alloc: 100, primary: true },
  { id: 'a4',  emp: 'e3',  p: 'alpha', r: 'pm',  alloc: 80,  primary: true },
  { id: 'a5',  emp: 'e4',  p: 'beta',  r: 'pm',  alloc: 50,  primary: true },
  { id: 'a6',  emp: 'e4',  p: 'gamma', r: 'pm',  alloc: 50 },
  { id: 'a7',  emp: 'e5',  p: 'alpha', r: 'des', alloc: 100, primary: true },
  { id: 'a8',  emp: 'e6',  p: 'gamma', r: 'des', alloc: 60,  primary: true },
  { id: 'a9',  emp: 'e6',  p: 'plat',  r: 'des', alloc: 40 },
  { id: 'a10', emp: 'e7',  p: 'alpha', r: 'qa',  alloc: 50,  ends: '2026-08-15' },
  { id: 'a11', emp: 'e7',  p: 'beta',  r: 'qa',  alloc: 70,  primary: true },
  { id: 'a12', emp: 'e8',  p: 'alpha', r: 'se',  alloc: 100, primary: true },
  { id: 'a13', emp: 'e9',  p: 'gamma', r: 'se',  alloc: 100, primary: true },
  { id: 'a14', emp: 'e10', p: 'plat',  r: 'se',  alloc: 80,  primary: true },
  { id: 'a15', emp: 'e11', p: 'beta',  r: 'qa',  alloc: 100, primary: true },
  { id: 'a16', emp: 'e12', p: 'plat',  r: 'pm',  alloc: 60,  primary: true },
  { id: 'a17', emp: 'e13', p: 'alpha', r: 'se',  alloc: 40 },
  { id: 'a18', emp: 'e13', p: 'plat',  r: 'se',  alloc: 60,  primary: true },
  { id: 'a19', emp: 'e14', p: 'plat',  r: 'des', alloc: 100, primary: true },
  { id: 'a20', emp: 'e15', p: 'plat',  r: 'qa',  alloc: 50,  primary: true, ends: '2026-09-30' },
];

/* Time-off seed dates are generated relative to today so the calendar and
   "out today" list always look alive when the demo is opened. */
const iso = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/* TimeOffRequest { id, emp, type: 'vacation'|'sick'|'personal'|'parental',
   start: ISO, end: ISO, status: 'approved'|'pending'|'denied' } */
export const SEED_TIMEOFF = [
  { id: 't1',  emp: 'e3',  type: 'vacation', start: iso(-1), end: iso(3),  status: 'approved' },
  { id: 't2',  emp: 'e7',  type: 'vacation', start: iso(0),  end: iso(0),  status: 'approved' },
  { id: 't3',  emp: 'e10', type: 'sick',     start: iso(-3), end: iso(-2), status: 'approved' },
  { id: 't4',  emp: 'e5',  type: 'vacation', start: iso(6),  end: iso(13), status: 'pending'  },
  { id: 't5',  emp: 'e13', type: 'personal', start: iso(4),  end: iso(4),  status: 'pending'  },
  { id: 't6',  emp: 'e2',  type: 'vacation', start: iso(10), end: iso(14), status: 'approved' },
  { id: 't7',  emp: 'e11', type: 'parental', start: iso(20), end: iso(50), status: 'approved' },
  { id: 't8',  emp: 'e9',  type: 'vacation', start: iso(8),  end: iso(9),  status: 'pending'  },
  { id: 't9',  emp: 'e15', type: 'vacation', start: iso(17), end: iso(21), status: 'approved' },
  { id: 't10', emp: 'e14', type: 'sick',     start: iso(-7), end: iso(-6), status: 'approved' },
  { id: 't11', emp: 'e4',  type: 'vacation', start: iso(25), end: iso(29), status: 'pending'  },
  { id: 't12', emp: 'e8',  type: 'personal', start: iso(2),  end: iso(2),  status: 'approved' },
];

export const TIMEOFF_COLORS = {
  vacation: '#4b5bd0', sick: '#c04f4f', personal: '#0f9488', parental: '#7c5bd0',
};

export const DEPT_COLORS = {
  Leadership: '#64748b', Engineering: '#4b5bd0', 'Program Office': '#b3762e',
  Design: '#c14f78', Quality: '#0f9488',
};
