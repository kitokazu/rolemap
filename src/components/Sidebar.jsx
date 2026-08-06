import { useI18n } from '../i18n';

const Icon = ({ d }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
    strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d.map((p, i) => <path key={i} d={p} />)}
  </svg>
);

const ICONS = {
  matrix: ['M2 2h5v5H2z', 'M9 2h5v5H9z', 'M2 9h5v5H2z', 'M9 9h5v5H9z'],
  dashboard: ['M2 13.5V9', 'M6 13.5V5', 'M10 13.5V7.5', 'M14 13.5V2.5'],
  directory: ['M5.5 7a2.25 2.25 0 100-4.5A2.25 2.25 0 005.5 7z', 'M1.5 13.5c0-2.2 1.8-4 4-4s4 1.8 4 4', 'M10.5 2.7a2.25 2.25 0 010 4.3', 'M11.5 9.7c1.7.5 3 2 3 3.8'],
  timeoff: ['M2.5 3.5h11v10h-11z', 'M2.5 6.5h11', 'M5 1.5v3', 'M11 1.5v3'],
  org: ['M6 2h4v3.5H6z', 'M2 10.5h4V14H2z', 'M10 10.5h4V14h-4z', 'M8 5.5V8', 'M4 10.5V8h8v2.5'],
};

const GROUPS = [
  { label: 'nav.workspace', items: ['matrix', 'dashboard', 'directory'] },
  { label: 'nav.people', items: ['timeoff', 'org'] },
];

export default function Sidebar({ view, pendingTimeOff }) {
  const { t, lang, setLang } = useI18n();
  return (
    <nav className="sidebar" aria-label="Main navigation">
      <div className="side-brand">
        <div className="brand-mark">R</div>
        <div className="brand-name">RoleMap</div>
      </div>
      {GROUPS.map((g) => (
        <div className="side-group" key={g.label}>
          <div className="side-group-label">{t(g.label)}</div>
          {g.items.map((item) => (
            <button key={item}
              className={`side-item ${view === item ? 'active' : ''}`}
              onClick={() => { location.hash = item; }}>
              <Icon d={ICONS[item]} />
              <span className="side-item-label">{t(`nav.${item}`)}</span>
              {item === 'timeoff' && pendingTimeOff > 0 && (
                <span className="count-badge">{pendingTimeOff}</span>
              )}
            </button>
          ))}
        </div>
      ))}
      <div className="side-footer">
        <div className="side-group-label">{t('nav.language')}</div>
        <div className="lang-toggle" role="group" aria-label={t('nav.language')}>
          <button className={`sort-btn ${lang === 'en' ? 'active' : ''}`}
            onClick={() => setLang('en')}>English</button>
          <button className={`sort-btn ${lang === 'ja' ? 'active' : ''}`}
            onClick={() => setLang('ja')}>日本語</button>
        </div>
      </div>
    </nav>
  );
}
