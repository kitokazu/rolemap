import { SKILLS } from '../data';
import { initials, totalAlloc, radarPoints } from '../lib';
import { useI18n } from '../i18n';
import RadarChart from './RadarChart';

const SORTS = [['alloc', 'team.sortAlloc'], ['exp', 'team.sortExp'], ['name', 'team.sortName']];
const AGGS = [['average', 'team.aggAverage'], ['max', 'team.aggMax']];

export default function TeamPanel({ projectId, roleId, employees, projects, roles, assignments, sort, onSort, agg, onAgg, onClose, onOpenEmp, onEndAssignment, onAddMember }) {
  const { t, tData, fmtDay, dateLocale, skills } = useI18n();
  const skillNames = skills ?? SKILLS;
  const p = projects.find((x) => x.id === projectId);
  const r = roles.find((x) => x.id === roleId);
  const teamAs = assignments.filter((a) => a.p === p.id && a.r === r.id);
  const members = teamAs.map((a) => employees.find((e) => e.id === a.emp));
  const cap = teamAs.reduce((s, a) => s + a.alloc, 0);
  const avgExp = members.length ? members.reduce((s, e) => s + e.exp, 0) / members.length : 0;

  const teamSkills = SKILLS.map((_, i) => {
    if (!members.length) return 0;
    const vals = members.map((e) => e.skills[i]);
    return agg === 'max' ? Math.max(...vals) : vals.reduce((s, v) => s + v, 0) / vals.length;
  });
  const allAvg = teamSkills.reduce((s, v) => s + v, 0) / SKILLS.length;
  const overs = teamAs.filter((a) => totalAlloc(assignments, a.emp) > 100);

  const sorted = teamAs.slice().sort((a, b) => {
    const ea = employees.find((e) => e.id === a.emp);
    const eb = employees.find((e) => e.id === b.emp);
    if (sort === 'name') return ea.name.localeCompare(eb.name, dateLocale);
    if (sort === 'exp') return eb.exp - ea.exp;
    return b.alloc - a.alloc;
  });

  const addable = employees.filter((e) => !teamAs.some((a) => a.emp === e.id));

  return (
    <aside className="panel" role="dialog" aria-label={t('team.aria')}>
      <div className="panel-section head">
        <div className="panel-head-row">
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="proj-dot" style={{ width: 9, height: 9, background: p.color }} />
              <span className="panel-title" style={{ fontSize: 15 }}>{tData('projects', p.name)}</span>
            </div>
            <div className="panel-subtitle" style={{ marginTop: 3 }}>
              {t('team.teamOf', { role: tData('roles', r.name) })}
            </div>
          </div>
          <button className="close-btn" onClick={onClose} aria-label={t('emp.close')}>✕</button>
        </div>
        <div className="stat-grid">
          <div className="stat"><div className="stat-value">{teamAs.length}</div><div className="stat-label">{t('team.members')}</div></div>
          <div className="stat"><div className="stat-value">{(cap / 100).toFixed(1)} FTE</div><div className="stat-label">{t('team.capacity')}</div></div>
          <div className="stat"><div className="stat-value">{t('common.yearsShort', { n: avgExp.toFixed(1) })}</div><div className="stat-label">{t('team.avgExp')}</div></div>
          <div className="stat"><div className="stat-value">{members.length ? allAvg.toFixed(1) : '—'}</div><div className="stat-label">{t('team.avgSkill')}</div></div>
        </div>
        {overs.length > 0 && (
          <div className="warn-note">
            {t('team.overWarn', { n: overs.length, count: overs.length })}
          </div>
        )}
      </div>

      <div className="panel-section">
        <div className="section-label-row">
          <div className="section-label">{t('team.membersLabel')}</div>
          <div className="sort-group">
            {SORTS.map(([k, label]) => (
              <button key={k} data-sort={k}
                className={`sort-btn ${sort === k ? 'active' : ''}`}
                onClick={() => onSort(k)}>{t(label)}</button>
            ))}
          </div>
        </div>
        <div className="item-list">
          {sorted.length === 0 && (
            <div className="audit-empty">{t('team.empty')}</div>
          )}
          {sorted.map((a) => {
            const e = employees.find((x) => x.id === a.emp);
            const tot = totalAlloc(assignments, e.id);
            return (
              <div className="item-row" key={a.id}>
                <div className="avatar-sm">{initials(e.name)}</div>
                <div className="item-body">
                  <div className="item-name">
                    <a href="#" onClick={(ev) => { ev.preventDefault(); onOpenEmp(e.id); }}>{e.name}</a>
                  </div>
                  <div className="item-detail">{tData('titles', e.title)} · {t('common.yearsShort', { n: e.exp })}</div>
                </div>
                {a.ends && <span className="badge-neutral">{t('team.endsBadge', { d: fmtDay(a.ends) })}</span>}
                {tot > 100 && <span className="badge-warn">{tot}%</span>}
                <span className="item-alloc">{a.alloc}%</span>
                <button className="item-remove" title={t('team.remove')}
                  onClick={() => onEndAssignment(a.id)}>✕</button>
              </div>
            );
          })}
        </div>
        <div className="panel-actions">
          <button className="btn" disabled={!addable.length}
            onClick={() => onAddMember(p.id, r.id)}>{t('team.addMember')}</button>
        </div>
      </div>

      <div className="panel-section last">
        <div className="section-label-row">
          <div className="section-label">{t('team.coverage')}</div>
          <div className="sort-group">
            {AGGS.map(([k, label]) => (
              <button key={k} data-agg={k}
                className={`sort-btn ${agg === k ? 'active' : ''}`}
                onClick={() => onAgg(k)}>{t(label)}</button>
            ))}
          </div>
        </div>
        <RadarChart points={radarPoints(teamSkills)} gridLevels={[1, 0.6, 0.2]} />
        <div className="skill-list">
          {skillNames.map((name, i) => {
            const v = teamSkills[i];
            const gap = v > 0 && v < 3;
            return (
              <div className="skill-row" key={name}>
                <div className="skill-name">{name}</div>
                <div className="skill-bar">
                  <div className="skill-bar-fill"
                    style={{ width: `${(v / 5) * 100}%`, background: gap ? '#e8a13c' : '#4b5bd0' }} />
                </div>
                <div className="coverage-value">{v ? v.toFixed(1) : '—'}</div>
                {gap && <span className="badge-gap">{t('team.gap')}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
