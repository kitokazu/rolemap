import { useI18n } from '../i18n';

export default function TopBar({
  view, employeeCount, projects, roles, search, onSearch, projectFilter, onProjectFilter,
  roleFilter, onRoleFilter, density, onToggleDensity, auditCount, onOpenAudit,
}) {
  const { t, tData } = useI18n();
  const showSearch = view === 'matrix' || view === 'directory';
  return (
    <header className="topbar">
      <div className="brand">
        <div className="view-title">{t(`nav.${view}`)}</div>
        <div className="headline">
          {t('topbar.headline', { emp: employeeCount, proj: projects.length, roles: roles.length })}
        </div>
      </div>
      <div className="spacer" />
      {showSearch && (
        <input
          id="searchInput" className="tb-input" type="search"
          placeholder={t(view === 'directory' ? 'dir.searchPlaceholder' : 'topbar.searchPlaceholder')} autoComplete="off"
          value={search} onChange={(e) => onSearch(e.target.value)}
        />
      )}
      {view === 'matrix' && (
        <>
          <select id="projectFilter" className="tb-select" value={projectFilter}
            onChange={(e) => onProjectFilter(e.target.value)}>
            <option value="all">{t('topbar.allProjects')}</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{tData('projects', p.name)}</option>)}
          </select>
          <select id="roleFilter" className="tb-select" value={roleFilter}
            onChange={(e) => onRoleFilter(e.target.value)}>
            <option value="all">{t('topbar.allRoles')}</option>
            {roles.map((r) => <option key={r.id} value={r.id}>{tData('roles', r.name)}</option>)}
          </select>
          <button id="densityBtn" className={`tb-btn ${density === 'expanded' ? 'active' : ''}`}
            title={t('topbar.toggleDensity')} onClick={onToggleDensity}>
            {density === 'compact' ? t('topbar.expandedCards') : t('topbar.compactCards')}
          </button>
        </>
      )}
      <button className="tb-btn" title={t('topbar.recentChanges')} onClick={onOpenAudit}>
        {t('topbar.activity')} <span className="count-badge">{auditCount}</span>
      </button>
      {view === 'matrix' && (
        <div className="legend">
          <span className="legend-dot" />
          <span>{t('topbar.overCapacity')}</span>
        </div>
      )}
    </header>
  );
}
