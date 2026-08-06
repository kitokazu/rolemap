import { useState } from 'react';
import { initials, totalAlloc, countFor } from '../lib';
import { useI18n } from '../i18n';

const SORT_KEYS = [['name', 'dir.name'], ['alloc', 'dir.alloc'], ['exp', 'dir.exp']];

export default function Directory({ employees, assignments, search, onOpenEmp }) {
  const { t, tData, dateLocale } = useI18n();
  const [dept, setDept] = useState('all');
  const [sort, setSort] = useState('name');

  const depts = [...new Set(employees.map((e) => e.dept))];
  const q = search.trim().toLowerCase();

  const rows = employees
    .filter((e) => dept === 'all' || e.dept === dept)
    .filter((e) => !q || e.name.toLowerCase().includes(q) || e.title.toLowerCase().includes(q)
      || tData('titles', e.title).toLowerCase().includes(q))
    .sort((a, b) => {
      if (sort === 'alloc') return totalAlloc(assignments, b.id) - totalAlloc(assignments, a.id);
      if (sort === 'exp') return b.exp - a.exp;
      return a.name.localeCompare(b.name, dateLocale);
    });

  return (
    <main className="dir" aria-label={t('dir.title')}>
      <div className="dir-toolbar">
        <div className="section-note">{t('dir.showing', { n: rows.length, total: employees.length })}</div>
        <div className="spacer" />
        <select className="tb-select" value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="all">{t('dir.allDepts')}</option>
          {depts.map((d) => <option key={d} value={d}>{tData('depts', d)}</option>)}
        </select>
        <div className="sort-group">
          {SORT_KEYS.map(([k, label]) => (
            <button key={k} className={`sort-btn ${sort === k ? 'active' : ''}`}
              onClick={() => setSort(k)}>{t(label)}</button>
          ))}
        </div>
      </div>

      <div className="dir-table">
        <div className="dir-tr dir-head">
          <div className="dir-th dir-c-name">{t('dir.name')}</div>
          <div className="dir-th">{t('dir.dept')}</div>
          <div className="dir-th">{t('dir.loc')}</div>
          <div className="dir-th dir-c-num">{t('dir.exp')}</div>
          <div className="dir-th dir-c-skill">{t('dir.skill')}</div>
          <div className="dir-th dir-c-alloc">{t('dir.alloc')}</div>
        </div>
        {rows.map((e) => {
          const tot = totalAlloc(assignments, e.id);
          const n = countFor(assignments, e.id);
          const avgSkill = e.skills.reduce((s, v) => s + v, 0) / e.skills.length;
          return (
            <div className="dir-tr linked" key={e.id} onClick={() => onOpenEmp(e.id)}>
              <div className="dir-td dir-c-name">
                <div className="avatar-sm">{initials(e.name)}</div>
                <div className="item-body">
                  <div className="item-name">{e.name}</div>
                  <div className="item-detail">{tData('titles', e.title)}</div>
                </div>
              </div>
              <div className="dir-td">{tData('depts', e.dept)}</div>
              <div className="dir-td">{tData('locs', e.loc)}</div>
              <div className="dir-td dir-c-num">{t('dir.years', { n: e.exp })}</div>
              <div className="dir-td dir-c-skill">
                <div className="mini-skills">
                  {e.skills.map((v, i) => (
                    <span key={i} className="mini-skill" style={{ height: `${4 + v * 2.4}px` }} />
                  ))}
                </div>
                <span className="coverage-value">{avgSkill.toFixed(1)}</span>
              </div>
              <div className="dir-td dir-c-alloc">
                <div className="mini-alloc">
                  <div className="mini-alloc-fill"
                    style={{ width: `${Math.min(tot, 100)}%`, background: tot > 100 ? 'var(--gap)' : 'var(--accent)' }} />
                </div>
                <span className="item-alloc">{tot}%</span>
                {n > 1 && <span className="badge-multi">×{n}</span>}
                {tot > 100 && <span className="badge-warn">!</span>}
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
