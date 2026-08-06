import { totalAlloc } from '../lib';
import { useI18n } from '../i18n';

export default function AssignmentDialog({ dialog: d, employees, projects, roles, assignments, onPatch, onCancel, onConfirm }) {
  const { t, tData } = useI18n();
  const projById = (id) => projects.find((p) => p.id === id);
  const roleById = (id) => roles.find((r) => r.id === id);
  const e = employees.find((x) => x.id === d.emp);
  const dup = assignments.find((a) => a.emp === d.emp && a.p === d.to.p && a.r === d.to.r);

  let pred = totalAlloc(assignments, d.emp);
  if (d.mode === 'move' && d.from) {
    const fromA = assignments.find((a) => a.emp === d.emp && a.p === d.from.p && a.r === d.from.r);
    if (fromA) pred -= fromA.alloc;
  }
  if (dup) pred -= dup.alloc;
  pred += d.alloc;

  const title = d.kind === 'drop'
    ? t(d.mode === 'move' ? 'dialog.moveTitle' : 'dialog.addTitle', { name: e.name })
    : d.kind === 'add-emp'
      ? t('dialog.addForTitle', { name: e.name })
      : t('dialog.addMemberTitle');
  const subtitle = d.kind === 'add-emp'
    ? t('dialog.pickSubtitle')
    : t('dialog.toSubtitle', {
        project: tData('projects', projById(d.to.p).name),
        role: tData('roles', roleById(d.to.r).name),
      });

  const inCell = new Set(
    assignments.filter((a) => a.p === d.to.p && a.r === d.to.r && a.emp !== d.emp).map((a) => a.emp));

  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div className="dialog" role="dialog" aria-modal="true" onClick={(ev) => ev.stopPropagation()}>
        <div className="dialog-title">{title}</div>
        <div className="dialog-subtitle">{subtitle}</div>

        {dup && (
          <div className="info-note">{t('dialog.dupNote')}</div>
        )}

        {d.kind === 'drop' && (
          <div className="mode-grid">
            <div className={`mode-option ${d.mode === 'move' ? 'selected' : ''}`}
              data-mode="move" onClick={() => onPatch({ mode: 'move' })}>
              <div className="mode-option-title">{t('dialog.move')}</div>
              <div className="mode-option-desc">
                {t('dialog.leave', { project: tData('projects', projById(d.from.p).name) })}
              </div>
            </div>
            <div className={`mode-option ${d.mode === 'add' ? 'selected' : ''}`}
              data-mode="add" onClick={() => onPatch({ mode: 'add' })}>
              <div className="mode-option-title">{t('dialog.addAssignment')}</div>
              <div className="mode-option-desc">{t('dialog.keepTeam')}</div>
            </div>
          </div>
        )}

        {d.kind === 'add-emp' && (
          <>
            <div className="dialog-field">
              <div className="dialog-field-label">{t('dialog.project')}</div>
              <select className="dialog-select" value={d.to.p}
                onChange={(ev) => onPatch({ to: { ...d.to, p: ev.target.value } })}>
                {projects.map((p) => <option key={p.id} value={p.id}>{tData('projects', p.name)}</option>)}
              </select>
            </div>
            <div className="dialog-field">
              <div className="dialog-field-label">{t('dialog.role')}</div>
              <select className="dialog-select" value={d.to.r}
                onChange={(ev) => onPatch({ to: { ...d.to, r: ev.target.value } })}>
                {roles.map((r) => <option key={r.id} value={r.id}>{tData('roles', r.name)}</option>)}
              </select>
            </div>
          </>
        )}

        {d.kind === 'add-team' && (
          <div className="dialog-field">
            <div className="dialog-field-label">{t('dialog.employee')}</div>
            <select className="dialog-select" value={d.emp}
              onChange={(ev) => onPatch({ emp: ev.target.value })}>
              {employees.filter((x) => !inCell.has(x.id)).map((x) => (
                <option key={x.id} value={x.id}>
                  {t('dialog.empOption', { name: x.name, title: tData('titles', x.title), tot: totalAlloc(assignments, x.id) })}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="dialog-field">
          <div className="dialog-field-row">
            <span className="dialog-field-label">{t('dialog.allocation')}</span>
            <span id="predLabel" className={`dialog-pred ${pred > 100 ? 'over' : ''}`}>
              {t('dialog.totalAfter', { pred })}
            </span>
          </div>
          <div className="slider-row">
            <input type="range" id="allocRange" min="10" max="100" step="5"
              value={d.alloc}
              onChange={(ev) => onPatch({ alloc: Number(ev.target.value) })} />
            <span className="slider-value">{d.alloc}%</span>
          </div>
        </div>

        {pred > 100 ? (
          <div className="warn-note" id="overNote">
            {t('dialog.overNote', { name: e.name })}
          </div>
        ) : (
          <div id="overNote" />
        )}

        <div className="dialog-actions">
          <button className="btn" onClick={onCancel}>{t('dialog.cancel')}</button>
          <button className="btn btn-primary" data-action="dialog-confirm" onClick={onConfirm}>
            {t(d.mode === 'move' ? 'dialog.confirmMove' : dup ? 'dialog.confirmUpdate' : 'dialog.confirmAdd')}
          </button>
        </div>
      </div>
    </div>
  );
}
