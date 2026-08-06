import { SKILLS } from '../data';
import { initials, totalAlloc, radarPoints } from '../lib';
import { useI18n } from '../i18n';
import RadarChart from './RadarChart';

export default function Dashboard({ employees, projects, roles, assignments, timeOff, audit, onOpenEmp }) {
  const { t, tMsg, tData, skills } = useI18n();
  const skillNames = skills ?? SKILLS;

  const allocSum = assignments.reduce((s, a) => s + a.alloc, 0);
  const totalFte = (allocSum / 100).toFixed(1);
  const avgUtil = Math.round(allocSum / employees.length);
  const overEmps = employees.filter((e) => totalAlloc(assignments, e.id) > 100);
  const filledCells = new Set(assignments.map((a) => `${a.p}|${a.r}`)).size;
  const openCells = projects.length * roles.length - filledCells;
  const pending = timeOff.filter((r) => r.status === 'pending').length;

  const utilBuckets = [
    { key: 'utilUnder', test: (tot) => tot < 80 },
    { key: 'utilFull', test: (tot) => tot >= 80 && tot <= 100 },
    { key: 'utilOver', test: (tot) => tot > 100 },
  ].map((b) => ({
    ...b,
    count: employees.filter((e) => b.test(totalAlloc(assignments, e.id))).length,
  }));
  const maxBucket = Math.max(...utilBuckets.map((b) => b.count), 1);

  const projStats = projects.map((p) => {
    const as = assignments.filter((a) => a.p === p.id);
    return {
      ...p,
      ppl: new Set(as.map((a) => a.emp)).size,
      fte: as.reduce((s, a) => s + a.alloc, 0) / 100,
    };
  });
  const maxFte = Math.max(...projStats.map((p) => p.fte), 1);

  const avgSkills = SKILLS.map((_, i) =>
    employees.reduce((s, e) => s + e.skills[i], 0) / employees.length);

  const tiles = [
    { label: t('dash.employees'), value: employees.length },
    { label: t('dash.totalFte'), value: totalFte },
    { label: t('dash.avgUtil'), value: `${avgUtil}%` },
    { label: t('dash.overCap'), value: overEmps.length, warn: overEmps.length > 0 },
    { label: t('dash.openCells'), value: openCells },
    { label: t('dash.pendingPto'), value: pending, href: '#timeoff' },
  ];

  return (
    <main className="dash" aria-label={t('dash.title')}>
      <div className="dash-stats">
        {tiles.map((tile) => (
          <div key={tile.label}
            className={`dash-stat ${tile.href ? 'linked' : ''}`}
            onClick={tile.href ? () => { location.hash = tile.href.slice(1); } : undefined}>
            <div className={`dash-stat-value ${tile.warn ? 'warn' : ''}`}>{tile.value}</div>
            <div className="stat-label">{tile.label}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <section className="dash-card">
          <div className="section-label">{t('dash.staffing')}</div>
          <div className="proj-bars">
            {projStats.map((p) => (
              <div className="proj-bar-row" key={p.id}>
                <div className="proj-bar-label">
                  <span className="proj-dot" style={{ background: p.color }} />
                  <span className="proj-bar-name">{tData('projects', p.name)}</span>
                </div>
                <div className="proj-bar-track">
                  <div className="proj-bar-fill" style={{ width: `${(p.fte / maxFte) * 100}%`, background: p.color }} />
                </div>
                <div className="proj-bar-meta">{t('dash.staffingMeta', { n: p.ppl, fte: p.fte.toFixed(1) })}</div>
              </div>
            ))}
          </div>

          <div className="section-label" style={{ marginTop: 20 }}>{t('dash.utilization')}</div>
          <div className="proj-bars">
            {utilBuckets.map((b) => (
              <div className="proj-bar-row" key={b.key}>
                <div className="proj-bar-label"><span className="proj-bar-name">{t(`dash.${b.key}`)}</span></div>
                <div className="proj-bar-track">
                  <div className="proj-bar-fill"
                    style={{ width: `${(b.count / maxBucket) * 100}%`, background: b.key === 'utilOver' ? 'var(--gap)' : 'var(--accent)' }} />
                </div>
                <div className="proj-bar-meta">{b.count}</div>
              </div>
            ))}
          </div>

          {overEmps.length > 0 && (
            <div className="item-list">
              {overEmps.map((e) => (
                <div className="item-row linked" key={e.id} onClick={() => onOpenEmp(e.id)}>
                  <div className="avatar-sm">{initials(e.name)}</div>
                  <div className="item-body">
                    <div className="item-name">{e.name}</div>
                    <div className="item-detail">{tData('titles', e.title)}</div>
                  </div>
                  <span className="badge-warn">{totalAlloc(assignments, e.id)}%</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dash-card">
          <div className="section-label">{t('dash.skillCoverage')}</div>
          <RadarChart points={radarPoints(avgSkills)} gridLevels={[1, 0.6, 0.2]} />
          <div className="skill-list">
            {skillNames.map((name, i) => {
              const v = avgSkills[i];
              const gap = v < 3;
              return (
                <div className="skill-row" key={name}>
                  <div className="skill-name">{name}</div>
                  <div className="skill-bar">
                    <div className="skill-bar-fill"
                      style={{ width: `${(v / 5) * 100}%`, background: gap ? 'var(--gap)' : 'var(--accent)' }} />
                  </div>
                  <div className="coverage-value">{v.toFixed(1)}</div>
                  {gap && <span className="badge-gap">{t('team.gap')}</span>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="dash-card dash-card-wide">
          <div className="section-label">{t('dash.recent')}</div>
          {audit.length ? (
            <div className="audit-list">
              {audit.slice(0, 6).map((a, i) => (
                <div className="audit-row" key={audit.length - i}>
                  <div className="audit-time">{a.time}</div>
                  <div className="audit-text">{tMsg(a.key, a.params)}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="audit-empty">{t('dash.noActivity')}</div>
          )}
        </section>
      </div>
    </main>
  );
}
