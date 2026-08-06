import { DEPT_COLORS } from '../data';
import { initials, totalAlloc } from '../lib';
import { useI18n } from '../i18n';

function OrgCard({ e, reports, tot, root, onOpenEmp, t, tData }) {
  return (
    <button className={`org-card ${root ? 'org-card-root' : ''}`}
      style={{ borderLeftColor: DEPT_COLORS[e.dept] ?? 'var(--line)' }}
      onClick={() => onOpenEmp(e.id)}>
      <div className="avatar-sm">{initials(e.name)}</div>
      <div className="item-body">
        <div className="item-name">{e.name}</div>
        <div className="item-detail">{tData('titles', e.title)}</div>
      </div>
      {tot > 100 && <span className="badge-warn">{tot}%</span>}
      {reports > 0 && <span className="badge-neutral">{t('org.reports', { n: reports, count: reports })}</span>}
    </button>
  );
}

function OrgNode({ e, childMap, assignments, root, onOpenEmp, t, tData, dateLocale }) {
  const kids = childMap.get(e.id) ?? [];
  const byName = (a, b) => a.name.localeCompare(b.name, dateLocale);
  const mgrs = kids.filter((k) => (childMap.get(k.id) ?? []).length > 0).sort(byName);
  const leaves = kids.filter((k) => (childMap.get(k.id) ?? []).length === 0).sort(byName);
  const card = (emp, reports, isRoot = false) => (
    <OrgCard e={emp} reports={reports} tot={totalAlloc(assignments, emp.id)}
      root={isRoot} onOpenEmp={onOpenEmp} t={t} tData={tData} />
  );

  // Leaf reports grouped into labeled department columns
  const leafGroups = [...new Set(leaves.map((l) => l.dept))].sort()
    .map((dept) => ({ dept, members: leaves.filter((l) => l.dept === dept) }));

  return (
    <div className="org-node">
      {card(e, kids.length, root)}
      {kids.length > 0 && (
        <>
          <div className="org-connector" />
          <div className="org-children">
            {mgrs.map((m) => (
              <OrgNode key={m.id} e={m} childMap={childMap} assignments={assignments}
                onOpenEmp={onOpenEmp} t={t} tData={tData} dateLocale={dateLocale} />
            ))}
            {leafGroups.map((g) => (
              <div className="org-node" key={g.dept}>
                <div className="org-group">
                  <div className="org-group-label">
                    <span className="proj-dot" style={{ background: DEPT_COLORS[g.dept] ?? 'var(--muted)' }} />
                    {tData('depts', g.dept)}
                    <span className="org-group-count">{g.members.length}</span>
                  </div>
                  <div className="org-stack">
                    {g.members.map((l) => <div key={l.id}>{card(l, 0)}</div>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function OrgChart({ employees, assignments, onOpenEmp }) {
  const { t, tData, dateLocale } = useI18n();

  const byName = new Map(employees.map((e) => [e.name, e]));
  const childMap = new Map(employees.map((e) => [e.id, []]));
  const roots = [];
  for (const e of employees) {
    const m = e.mgr ? byName.get(e.mgr) : null;
    if (m && m.id !== e.id) childMap.get(m.id).push(e);
    else roots.push(e);
  }

  const depts = [...new Set(employees.map((e) => e.dept))].sort();

  return (
    <main className="org-view" aria-label={t('org.title')}>
      <div className="org-toolbar">
        <div className="section-note">{t('org.subtitle')}</div>
        <div className="spacer" />
        <div className="org-legend">
          {depts.map((d) => (
            <span className="org-legend-item" key={d}>
              <span className="proj-dot" style={{ background: DEPT_COLORS[d] ?? 'var(--muted)' }} />
              {tData('depts', d)}
            </span>
          ))}
        </div>
      </div>
      <div className="org-scroll">
        <div className="org-root">
          {roots.map((r) => (
            <OrgNode key={r.id} e={r} childMap={childMap} assignments={assignments} root
              onOpenEmp={onOpenEmp} t={t} tData={tData} dateLocale={dateLocale} />
          ))}
        </div>
      </div>
    </main>
  );
}
