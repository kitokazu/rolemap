import { SKILLS, RATING_LABELS } from '../data';
import { initials, totalAlloc, radarPoints } from '../lib';
import { useI18n } from '../i18n';
import RadarChart from './RadarChart';

export default function EmployeePanel({ employee: e, projects, roles, assignments, onClose, onEndAssignment, onSetSkill, onNewAssignment }) {
  const { t, tData, fmtDay, fmtMonth, skills, ratings } = useI18n();
  const skillNames = skills ?? SKILLS;
  const ratingLabels = ratings ?? RATING_LABELS;
  const projById = (id) => projects.find((p) => p.id === id);
  const roleById = (id) => roles.find((r) => r.id === id);
  const mine = assignments.filter((a) => a.emp === e.id);
  const tot = totalAlloc(assignments, e.id);
  const totColor = tot > 100 ? '#96650e' : tot < 100 ? '#8a8f9e' : '#0f9488';
  const email = e.name.toLowerCase().replace(/ /g, '.') + '@company.com';

  return (
    <aside className="panel" role="dialog" aria-label={t('emp.aria')}>
      <div className="panel-section head">
        <div className="panel-head-row">
          <div className="avatar-lg">{initials(e.name)}</div>
          <div style={{ flex: 1 }}>
            <div className="panel-title">{e.name}</div>
            <div className="panel-subtitle">{tData('titles', e.title)}</div>
            <div className="panel-meta">{tData('depts', e.dept)} · {tData('locs', e.loc)}</div>
          </div>
          <button className="close-btn" onClick={onClose} aria-label={t('emp.close')}>✕</button>
        </div>
        <div className="profile-grid">
          <div><span className="k">{t('emp.email')}</span><div className="v">{email}</div></div>
          <div><span className="k">{t('emp.manager')}</span><div className="v">{e.mgr ?? '—'}</div></div>
          <div><span className="k">{t('emp.experience')}</span><div className="v">{t('emp.years', { n: e.exp })}</div></div>
          <div><span className="k">{t('emp.atCompany')}</span><div className="v">{t('emp.since', { y: e.since })}</div></div>
          <div><span className="k">{t('emp.department')}</span><div className="v">{tData('depts', e.dept)}</div></div>
          <div><span className="k">{t('emp.location')}</span><div className="v">{tData('locs', e.loc)}</div></div>
        </div>
      </div>

      <div className="panel-section">
        <div className="section-label-row">
          <div className="section-label">{t('emp.assignments')}</div>
          <div className="total-label" style={{ color: totColor }}>{t('emp.allocated', { tot })}</div>
        </div>
        <div className="alloc-bar">
          {mine.map((a) => (
            <div key={a.id}
              title={`${tData('projects', projById(a.p).name)} ${a.alloc}%`}
              style={{ width: `${(a.alloc / Math.max(tot, 100)) * 100}%`, background: projById(a.p).color }}
            />
          ))}
        </div>
        {tot > 100 && (
          <div className="warn-note">{t('emp.overWarn')}</div>
        )}
        <div className="item-list">
          {mine.map((a) => (
            <div className="item-row" key={a.id}>
              <span className="proj-dot" style={{ background: projById(a.p).color, flex: 'none' }} />
              <div className="item-body">
                <div className="item-name">{tData('projects', projById(a.p).name)}</div>
                <div className="item-detail">
                  {tData('roles', roleById(a.r).name)}{a.ends ? ` · ${t('emp.ends', { d: fmtDay(a.ends) })}` : ''}
                </div>
              </div>
              {a.primary && <span className="badge-primary">{t('emp.primary')}</span>}
              <span className="item-alloc">{a.alloc}%</span>
              <button className="item-remove" title={t('emp.endAssignment')}
                onClick={() => onEndAssignment(a.id)}>✕</button>
            </div>
          ))}
        </div>
        <div className="panel-actions">
          <button className="btn" onClick={() => onNewAssignment(e.id)}>{t('emp.addAssignment')}</button>
        </div>
      </div>

      <div className="panel-section last">
        <div className="section-label-row">
          <div className="section-label">{t('emp.skillProfile')}</div>
          <div className="section-note">{t('emp.reviewed', { d: fmtMonth(e.reviewed) })}</div>
        </div>
        <RadarChart points={radarPoints(e.skills)} gridLevels={[1, 0.8, 0.6, 0.4, 0.2]} />
        <div className="skill-list">
          {skillNames.map((name, i) => {
            const v = e.skills[i];
            return (
              <div className="skill-row" key={name}>
                <div className="skill-name">{name}</div>
                <div className="skill-editor">
                  {[1, 2, 3, 4, 5].map((k) => (
                    <button key={k}
                      className={`skill-seg ${k <= v ? 'filled' : ''}`}
                      data-emp={e.id} data-skill={i} data-val={k}
                      title={t('emp.setSkillTitle', { skill: name, k, label: ratingLabels[k - 1] })}
                      aria-label={t('emp.setSkillAria', { skill: name, k })}
                      onClick={() => onSetSkill(e.id, i, k)}
                    />
                  ))}
                </div>
                <div className="skill-value"><b>{v}</b> · {ratingLabels[v - 1]}</div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
