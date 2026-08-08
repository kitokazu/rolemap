import { useState } from 'react';
import { initials, totalAlloc, countFor } from '../lib';
import { useI18n } from '../i18n';

function Card({ employee, assignment, project, role, density, assignments, dragRef, onOpenEmp }) {
  const { t, tData } = useI18n();
  const [dragging, setDragging] = useState(false);
  const tot = totalAlloc(assignments, employee.id);
  const n = countFor(assignments, employee.id);
  return (
    <div
      className={`card ${dragging ? 'dragging' : ''}`}
      draggable
      data-id={employee.id}
      onClick={(e) => { e.stopPropagation(); onOpenEmp(employee.id); }}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'copyMove';
        e.dataTransfer.setData('text/plain', employee.id);
        dragRef.current = {
          emp: employee.id,
          from: { p: project.id, r: role.id },
          alloc: assignment.alloc,
        };
        setDragging(true);
      }}
      onDragEnd={() => { dragRef.current = null; setDragging(false); }}
    >
      <div className="avatar">{initials(employee.name)}</div>
      <div className="card-body">
        <div className="card-name">{employee.name}</div>
        {density === 'expanded' && (
          <div className="card-sub">{tData('titles', employee.title)} · {t('common.yearsShort', { n: employee.exp })}</div>
        )}
      </div>
      {n > 1 && tot <= 100 && (
        <span className="badge-multi" title={t('matrix.activeAssignments', { n })}>×{n}</span>
      )}
      {tot > 100 && (
        <span className="badge-warn" title={t('matrix.overAllocated')}>{tot}%</span>
      )}
      <span className="card-alloc">{assignment.alloc}%</span>
    </div>
  );
}

function Cell({ project, role, cellAssignments, searching, employees, assignments, density, dragRef, onOpenEmp, onOpenTeam, onDropCard }) {
  const { t } = useI18n();
  const [over, setOver] = useState(false);
  const cap = cellAssignments.reduce((s, a) => s + a.alloc, 0);
  const sameCell = () =>
    dragRef.current && dragRef.current.from.p === project.id && dragRef.current.from.r === role.id;

  return (
    <div
      className={`cell ${over ? 'drop-target' : ''}`}
      data-p={project.id} data-r={role.id}
      onClick={() => onOpenTeam(project.id, role.id)}
      onDragOver={(e) => {
        if (!dragRef.current) return;
        e.preventDefault();
        if (!sameCell()) setOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!dragRef.current || sameCell()) { dragRef.current = null; return; }
        onDropCard(dragRef.current, { p: project.id, r: role.id });
        dragRef.current = null;
      }}
    >
      {cellAssignments.length > 0 && (
        <div className="cell-meta">
          <span className="cell-count">
            {t('matrix.members', { n: cellAssignments.length, count: cellAssignments.length })}
          </span>
          <span className="cell-capacity">{cap}%</span>
        </div>
      )}
      {cellAssignments.map((a) => (
        <Card key={a.id}
          employee={employees.find((e) => e.id === a.emp)}
          assignment={a} project={project} role={role} density={density}
          assignments={assignments} dragRef={dragRef} onOpenEmp={onOpenEmp}
        />
      ))}
      {cellAssignments.length === 0 && (
        <div className="cell-empty">{searching ? t('matrix.noMatches') : t('matrix.noOneAssigned')}</div>
      )}
    </div>
  );
}

export default function Matrix({ employees, projects, roles, assignments, search, projectFilter, roleFilter, density, dragRef, onOpenEmp, onOpenTeam, onDropCard, onAddProject, onAddRole }) {
  const { t, tData } = useI18n();
  const q = search.trim().toLowerCase();
  const visProjects = projects.filter((p) => projectFilter === 'all' || p.id === projectFilter);
  const visRoles = roles.filter((r) => roleFilter === 'all' || r.id === roleFilter);
  const gridCols = `176px ${visProjects.map(() => '272px').join(' ')} 150px`;
  const empName = (id) => employees.find((e) => e.id === id).name;

  return (
    <main className="matrix" aria-label={t('matrix.aria')}>
      <div className="mx-header" style={{ gridTemplateColumns: gridCols }}>
        <div className="mx-corner">{t('matrix.corner')}</div>
        {visProjects.map((p) => {
          const as = assignments.filter((a) => a.p === p.id);
          const ppl = new Set(as.map((a) => a.emp)).size;
          const fte = (as.reduce((s, a) => s + a.alloc, 0) / 100).toFixed(1);
          return (
            <div className="mx-col" key={p.id}>
              <div className="mx-col-title">
                <span className="proj-dot" style={{ background: p.color }} />
                <span className="mx-col-name">{tData('projects', p.name)}</span>
                <span className="mx-col-code">{p.code}</span>
              </div>
              <div className="mx-col-summary">{t('matrix.colSummary', { n: ppl, fte })}</div>
            </div>
          );
        })}
        <div className="mx-addcol">
          <button className="add-ghost" onClick={onAddProject}>{t('matrix.addProject')}</button>
        </div>
      </div>
      {visRoles.map((r) => {
        const roleCount = new Set(assignments.filter((a) => a.r === r.id).map((a) => a.emp)).size;
        return (
          <div className="mx-row" key={r.id} style={{ gridTemplateColumns: gridCols }}>
            <div className="mx-rowlabel">
              <div className="mx-rowlabel-name">{tData('roles', r.name)}</div>
              <div className="mx-rowlabel-count">{t('matrix.assigned', { n: roleCount })}</div>
            </div>
            {visProjects.map((p) => {
              let cellAs = assignments.filter((a) => a.p === p.id && a.r === r.id);
              if (q) cellAs = cellAs.filter((a) => empName(a.emp).toLowerCase().includes(q));
              return (
                <Cell key={p.id}
                  project={p} role={r} cellAssignments={cellAs} searching={!!q}
                  employees={employees} assignments={assignments} density={density}
                  dragRef={dragRef} onOpenEmp={onOpenEmp} onOpenTeam={onOpenTeam}
                  onDropCard={onDropCard}
                />
              );
            })}
            <div className="mx-filler" />
          </div>
        );
      })}
      <div className="mx-row mx-add-row" style={{ gridTemplateColumns: gridCols }}>
        <div className="mx-addrow-label">
          <button className="add-ghost" onClick={onAddRole}>{t('matrix.addRole')}</button>
        </div>
        {visProjects.map((p) => <div className="mx-filler" key={p.id} />)}
        <div className="mx-filler" />
      </div>
    </main>
  );
}
