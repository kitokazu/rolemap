import { useState } from 'react';
import { TIMEOFF_COLORS } from '../data';
import { first, initials, isoDate } from '../lib';
import { useI18n } from '../i18n';

const dayCount = (r) =>
  Math.round((new Date(r.end + 'T00:00:00') - new Date(r.start + 'T00:00:00')) / 86400000) + 1;

export default function TimeOff({ employees, timeOff, onResolve, onOpenEmp }) {
  const { t, fmtDate, fmtDay, fmtRange } = useI18n();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const empById = (id) => employees.find((e) => e.id === id);
  const today = isoDate();
  const visible = timeOff.filter((r) => r.status !== 'denied');
  const outToday = visible.filter((r) => r.status === 'approved' && r.start <= today && today <= r.end);
  const pending = timeOff.filter((r) => r.status === 'pending');

  // 6-week grid starting on the Sunday of the week containing the 1st
  const gridStart = new Date(month);
  gridStart.setDate(1 - gridStart.getDay());
  const days = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return d;
  });

  const shiftMonth = (delta) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));

  return (
    <main className="to-layout" aria-label={t('to.title')}>
      <section className="cal">
        <div className="cal-head">
          <div className="cal-title">{fmtDate(month, { year: 'numeric', month: 'long' })}</div>
          <div className="sort-group">
            <button className="sort-btn" onClick={() => shiftMonth(-1)} aria-label={t('to.prevMonth')}>‹</button>
            <button className="sort-btn" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
              {t('to.today')}
            </button>
            <button className="sort-btn" onClick={() => shiftMonth(1)} aria-label={t('to.nextMonth')}>›</button>
          </div>
        </div>
        <div className="cal-weekdays">
          {t('to.weekdays').map((w) => <div className="cal-weekday" key={w}>{w}</div>)}
        </div>
        <div className="cal-grid">
          {days.map((d) => {
            const dISO = isoDate(d);
            const inMonth = d.getMonth() === month.getMonth();
            const dayReqs = visible.filter((r) => r.start <= dISO && dISO <= r.end);
            return (
              <div key={dISO} className={`cal-day ${inMonth ? '' : 'dim'} ${dISO === today ? 'today' : ''}`}>
                <div className="cal-date">{d.getDate()}</div>
                {dayReqs.map((r) => {
                  const e = empById(r.emp);
                  return (
                    <button key={r.id}
                      className={`tochip ${r.status === 'pending' ? 'pending' : ''}`}
                      style={{ background: r.status === 'pending' ? 'transparent' : TIMEOFF_COLORS[r.type], borderColor: TIMEOFF_COLORS[r.type], color: r.status === 'pending' ? TIMEOFF_COLORS[r.type] : '#fff' }}
                      title={`${e.name} — ${t('to.types.' + r.type)} (${t('to.statuses.' + r.status)})`}
                      onClick={() => onOpenEmp(e.id)}>
                      {first(e.name)}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
        <div className="section-note cal-legend">{t('to.legend')}</div>
      </section>

      <aside className="to-side">
        <section className="dash-card">
          <div className="section-label">{t('to.outToday')}</div>
          {outToday.length === 0 && <div className="audit-empty">{t('to.nobodyOut')}</div>}
          <div className="item-list">
            {outToday.map((r) => {
              const e = empById(r.emp);
              return (
                <div className="item-row linked" key={r.id} onClick={() => onOpenEmp(e.id)}>
                  <div className="avatar-sm">{initials(e.name)}</div>
                  <div className="item-body">
                    <div className="item-name">{e.name}</div>
                    <div className="item-detail">
                      {t('to.types.' + r.type)} · {t('emp.ends', { d: fmtDay(r.end) })}
                    </div>
                  </div>
                  <span className="proj-dot" style={{ background: TIMEOFF_COLORS[r.type] }} />
                </div>
              );
            })}
          </div>
        </section>

        <section className="dash-card">
          <div className="section-label">{t('to.pending')}</div>
          {pending.length === 0 && <div className="audit-empty">{t('to.noPending')}</div>}
          <div className="item-list">
            {pending.map((r) => {
              const e = empById(r.emp);
              const n = dayCount(r);
              return (
                <div className="item-row to-pending-row" key={r.id}>
                  <div className="avatar-sm">{initials(e.name)}</div>
                  <div className="item-body">
                    <div className="item-name">{e.name}</div>
                    <div className="item-detail">
                      {t('to.types.' + r.type)} · {fmtRange(r.start, r.end)} · {t('to.days', { n, count: n })}
                    </div>
                  </div>
                  <div className="to-actions">
                    <button className="btn btn-primary to-btn" onClick={() => onResolve(r.id, 'approved')}>
                      {t('to.approve')}
                    </button>
                    <button className="btn to-btn" onClick={() => onResolve(r.id, 'denied')}>
                      {t('to.deny')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </aside>
    </main>
  );
}
