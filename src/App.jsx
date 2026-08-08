import { useEffect, useRef, useState } from 'react';
import { SEED_EMPLOYEES, SEED_ASSIGNMENTS, SEED_PROJECTS, SEED_ROLES, SEED_TIMEOFF, PROJECT_PALETTE } from './data';
import { first, isoDate, makeId, totalAlloc } from './lib';
import { useI18n } from './i18n';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Matrix from './components/Matrix';
import Dashboard from './components/Dashboard';
import Directory from './components/Directory';
import TimeOff from './components/TimeOff';
import OrgChart from './components/OrgChart';
import EmployeePanel from './components/EmployeePanel';
import TeamPanel from './components/TeamPanel';
import AuditPanel from './components/AuditPanel';
import AssignmentDialog from './components/AssignmentDialog';
import CreateDialog from './components/CreateDialog';

const VIEWS = ['matrix', 'dashboard', 'directory', 'timeoff', 'org'];

export default function App() {
  const { tMsg } = useI18n();
  const [employees, setEmployees] = useState(SEED_EMPLOYEES);
  const [projects, setProjects] = useState(SEED_PROJECTS);
  const [roles, setRoles] = useState(SEED_ROLES);
  const [assignments, setAssignments] = useState(SEED_ASSIGNMENTS);
  const [timeOff, setTimeOff] = useState(SEED_TIMEOFF);
  const [view, setView] = useState('matrix');
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [density, setDensity] = useState('compact');
  const [sort, setSort] = useState('alloc');
  const [agg, setAgg] = useState('average');
  const [panel, setPanel] = useState(null);           // {type:'emp'|'team'|'audit', ...}
  const [dialog, setDialog] = useState(null);         // {kind:'drop'|'add-emp'|'add-team', ...}
  const [createDialog, setCreateDialog] = useState(null); // 'project' | 'role' | null
  const [audit, setAudit] = useState([]);             // [{time, key, params}] — rendered via tMsg
  const [toast, setToast] = useState(null);           // {msgKey, params, key}
  const dragRef = useRef(null);

  // Latest lists for handlers registered once (deep links)
  const listsRef = useRef(null);
  listsRef.current = { employees, projects, roles };

  const empById = (id) => employees.find((e) => e.id === id);
  const projById = (id) => projects.find((p) => p.id === id);
  const roleById = (id) => roles.find((r) => r.id === id);

  const pushAudit = (key, params) => {
    const t = new Date();
    const time = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    setAudit((prev) => [{ time, key, params }, ...prev]);
  };

  const showToast = (msgKey, params) => setToast({ msgKey, params, key: Date.now() });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Escape closes dialogs first, then panel
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (dialog) setDialog(null);
      else if (createDialog) setCreateDialog(null);
      else if (panel) setPanel(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog, createDialog, panel]);

  // Deep links: #dashboard etc. switch views; #emp/e1, #team/alpha/se, #audit open panels
  useEffect(() => {
    const applyHash = () => {
      const { employees, projects, roles } = listsRef.current;
      const h = location.hash.slice(1).split('/');
      if (h[0] === '') {
        setView('matrix');
      } else if (VIEWS.includes(h[0])) {
        setView(h[0]);
      } else if (h[0] === 'emp' && employees.some((e) => e.id === h[1])) {
        setPanel({ type: 'emp', id: h[1] });
      } else if (h[0] === 'team'
        && projects.some((p) => p.id === h[1]) && roles.some((r) => r.id === h[2])) {
        setPanel({ type: 'team', p: h[1], r: h[2] });
      } else if (h[0] === 'audit') {
        setPanel({ type: 'audit' });
      }
    };
    window.addEventListener('hashchange', applyHash);
    applyHash();
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  // Test/debug handle for driving the app headlessly (this is a mockup)
  useEffect(() => {
    window.__rolemap = { employees, projects, roles, assignments, timeOff, audit, view, panel, dialog, setView, setPanel, setDialog };
  });

  const endAssignment = (id) => {
    const a = assignments.find((x) => x.id === id);
    if (!a) return;
    setAssignments(assignments.filter((x) => x.id !== id));
    const e = empById(a.emp);
    pushAudit('audit.assignmentEnded', { name: e.name, project: projById(a.p).name, role: roleById(a.r).name, alloc: a.alloc });
    showToast('toast.assignmentEnded', { name: e.name, first: first(e.name), project: projById(a.p).name });
  };

  const setSkill = (empId, skillIdx, val) => {
    const e = empById(empId);
    if (!e || e.skills[skillIdx] === val) return;
    const prev = e.skills[skillIdx];
    setEmployees(employees.map((x) => x.id === empId
      ? { ...x, skills: x.skills.map((s, i) => (i === skillIdx ? val : s)), reviewed: isoDate() }
      : x));
    pushAudit('audit.skillChanged', { name: e.name, skillIdx, prev, val });
    showToast('toast.skillChanged', { name: e.name, first: first(e.name), skillIdx, val });
  };

  const confirmDialog = () => {
    const d = dialog;
    if (!d || !d.emp || !d.to) return;
    const dup = assignments.find((a) => a.emp === d.emp && a.p === d.to.p && a.r === d.to.r);
    let list = assignments;
    if (d.mode === 'move' && d.from) {
      list = list.filter((a) => !(a.emp === d.emp && a.p === d.from.p && a.r === d.from.r));
    }
    if (dup) {
      list = list.map((a) => (a.id === dup.id ? { ...a, alloc: d.alloc } : a));
    } else {
      list = [...list, { id: 'a' + Date.now(), emp: d.emp, p: d.to.p, r: d.to.r, alloc: d.alloc }];
    }
    setAssignments(list);
    const e = empById(d.emp);
    const verb = d.mode === 'move' ? 'Moved' : dup ? 'Updated' : 'Added';
    const params = {
      name: e.name, project: projById(d.to.p).name, role: roleById(d.to.r).name,
      alloc: d.alloc, total: totalAlloc(list, d.emp),
    };
    pushAudit(`audit.assignment${verb}`, params);
    showToast(`toast.assignment${verb}`, params);
    setDialog(null);
  };

  const addProject = (name) => {
    const usedColors = new Set(projects.map((p) => p.color));
    const color = PROJECT_PALETTE.find((c) => !usedColors.has(c))
      ?? PROJECT_PALETTE[projects.length % PROJECT_PALETTE.length];
    const code = name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase() || 'PRJ';
    setProjects([...projects, { id: makeId(name, projects), name, code, color }]);
    pushAudit('audit.projectCreated', { name });
    showToast('toast.projectAdded', { name });
    setCreateDialog(null);
  };

  const addRole = (name) => {
    setRoles([...roles, { id: makeId(name, roles), name }]);
    pushAudit('audit.roleCreated', { name });
    showToast('toast.roleAdded', { name });
    setCreateDialog(null);
  };

  const resolveTimeOff = (id, status) => {
    const r = timeOff.find((x) => x.id === id);
    if (!r) return;
    setTimeOff(timeOff.map((x) => (x.id === id ? { ...x, status } : x)));
    const e = empById(r.emp);
    const params = { name: e.name, first: first(e.name), type: r.type, start: r.start, end: r.end };
    const suffix = status === 'approved' ? 'Approved' : 'Denied';
    pushAudit(`audit.timeoff${suffix}`, params);
    showToast(`toast.timeoff${suffix}`, params);
  };

  const onDropCard = (drag, to) =>
    setDialog({ kind: 'drop', emp: drag.emp, from: drag.from, to, mode: 'move', alloc: drag.alloc });

  const onNewAssignment = (empId) => {
    const taken = new Set(assignments.filter((a) => a.emp === empId).map((a) => `${a.p}|${a.r}`));
    let to = { p: projects[0].id, r: roles[0].id };
    outer: for (const p of projects) {
      for (const r of roles) {
        if (!taken.has(`${p.id}|${r.id}`)) { to = { p: p.id, r: r.id }; break outer; }
      }
    }
    setDialog({ kind: 'add-emp', emp: empId, to, mode: 'add', alloc: 50 });
  };

  const onAddMember = (p, r) => {
    const inCell = new Set(assignments.filter((a) => a.p === p && a.r === r).map((a) => a.emp));
    const candidate = employees.find((e) => !inCell.has(e.id));
    if (!candidate) return;
    setDialog({ kind: 'add-team', emp: candidate.id, to: { p, r }, mode: 'add', alloc: 50 });
  };

  const openEmp = (id) => setPanel({ type: 'emp', id });
  const openTeam = (p, r) => setPanel({ type: 'team', p, r });

  const pendingTimeOff = timeOff.filter((r) => r.status === 'pending').length;

  return (
    <div className="app">
      <Sidebar view={view} pendingTimeOff={pendingTimeOff} />

      <div className="app-main">
        <TopBar
          view={view}
          employeeCount={employees.length}
          projects={projects} roles={roles}
          search={search} onSearch={setSearch}
          projectFilter={projectFilter} onProjectFilter={setProjectFilter}
          roleFilter={roleFilter} onRoleFilter={setRoleFilter}
          density={density}
          onToggleDensity={() => setDensity(density === 'compact' ? 'expanded' : 'compact')}
          auditCount={audit.length}
          onOpenAudit={() => setPanel(panel?.type === 'audit' ? null : { type: 'audit' })}
        />

        {view === 'matrix' && (
          <Matrix
            employees={employees} projects={projects} roles={roles} assignments={assignments}
            search={search} projectFilter={projectFilter} roleFilter={roleFilter}
            density={density} dragRef={dragRef}
            onOpenEmp={openEmp} onOpenTeam={openTeam} onDropCard={onDropCard}
            onAddProject={() => setCreateDialog('project')}
            onAddRole={() => setCreateDialog('role')}
          />
        )}
        {view === 'dashboard' && (
          <Dashboard
            employees={employees} projects={projects} roles={roles} assignments={assignments}
            timeOff={timeOff} audit={audit} onOpenEmp={openEmp}
          />
        )}
        {view === 'directory' && (
          <Directory
            employees={employees} assignments={assignments}
            search={search} onOpenEmp={openEmp}
          />
        )}
        {view === 'timeoff' && (
          <TimeOff
            employees={employees} timeOff={timeOff}
            onResolve={resolveTimeOff} onOpenEmp={openEmp}
          />
        )}
        {view === 'org' && (
          <OrgChart
            employees={employees} assignments={assignments} onOpenEmp={openEmp}
          />
        )}
      </div>

      {panel?.type === 'emp' && (
        <EmployeePanel
          employee={empById(panel.id)} projects={projects} roles={roles} assignments={assignments}
          onClose={() => setPanel(null)}
          onEndAssignment={endAssignment}
          onSetSkill={setSkill}
          onNewAssignment={onNewAssignment}
        />
      )}
      {panel?.type === 'team' && (
        <TeamPanel
          projectId={panel.p} roleId={panel.r}
          employees={employees} projects={projects} roles={roles} assignments={assignments}
          sort={sort} onSort={setSort} agg={agg} onAgg={setAgg}
          onClose={() => setPanel(null)}
          onOpenEmp={openEmp}
          onEndAssignment={endAssignment}
          onAddMember={onAddMember}
        />
      )}
      {panel?.type === 'audit' && (
        <AuditPanel audit={audit} onClose={() => setPanel(null)} />
      )}

      {dialog && (
        <AssignmentDialog
          dialog={dialog}
          employees={employees} projects={projects} roles={roles} assignments={assignments}
          onPatch={(patch) => setDialog({ ...dialog, ...patch })}
          onCancel={() => setDialog(null)}
          onConfirm={confirmDialog}
        />
      )}
      {createDialog && (
        <CreateDialog
          kind={createDialog}
          onCancel={() => setCreateDialog(null)}
          onCreate={createDialog === 'project' ? addProject : addRole}
        />
      )}

      {toast && <div className="toast" key={toast.key}>{tMsg(toast.msgKey, toast.params)}</div>}
    </div>
  );
}
