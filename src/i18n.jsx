import { createContext, useContext, useEffect, useState } from 'react';
import { SKILLS, RATING_LABELS } from './data';

/* Lightweight i18n: nested dictionaries, {param} interpolation, count-aware
   entries ({one, other}), and lookup tables for translating seed-data values
   (titles, departments, roles…). Audit/toast entries store {key, params} so
   the activity log re-renders in the active language. */

const dicts = {
  en: {
    nav: {
      views: 'Views',
      workspace: 'Workspace',
      people: 'People Ops',
      matrix: 'Staffing Matrix',
      dashboard: 'Dashboard',
      directory: 'Directory',
      timeoff: 'Time Off',
      org: 'Org Chart',
      language: 'Language',
    },
    topbar: {
      headline: '{emp} employees · {proj} projects · {roles} roles',
      searchPlaceholder: 'Search employees…',
      allProjects: 'All projects',
      allRoles: 'All roles',
      expandedCards: 'Expanded cards',
      compactCards: 'Compact cards',
      toggleDensity: 'Toggle card detail',
      activity: 'Activity',
      recentChanges: 'Recent changes',
      overCapacity: 'over capacity',
    },
    matrix: {
      aria: 'Team matrix',
      corner: 'Role / Project',
      colSummary: '{n} people · {fte} FTE',
      addProject: '+ Add project',
      addRole: '+ Add role',
      assigned: '{n} assigned',
      members: { one: '{n} MEMBER', other: '{n} MEMBERS' },
      noMatches: 'No matches',
      noOneAssigned: 'No one assigned',
      activeAssignments: '{n} active assignments',
      overAllocated: 'Over 100% allocated',
    },
    emp: {
      aria: 'Employee details',
      close: 'Close',
      email: 'Email',
      manager: 'Manager',
      experience: 'Experience',
      years: '{n} years',
      atCompany: 'At company',
      since: 'Since {y}',
      department: 'Department',
      location: 'Location',
      assignments: 'Assignments',
      allocated: '{tot}% allocated',
      overWarn: 'Total allocation exceeds 100% — consider rebalancing.',
      ends: 'ends {d}',
      primary: 'PRIMARY',
      endAssignment: 'End assignment',
      addAssignment: '+ Add assignment',
      skillProfile: 'Skill profile',
      reviewed: 'Reviewed {d}',
      setSkillTitle: 'Set {skill} to {k} · {label}',
      setSkillAria: 'Set {skill} to {k}',
    },
    team: {
      aria: 'Team details',
      teamOf: '{role} team',
      members: 'members',
      capacity: 'capacity',
      avgExp: 'avg exp',
      avgSkill: 'avg skill',
      overWarn: { one: '{n} member is allocated above 100% across projects.', other: '{n} members are allocated above 100% across projects.' },
      membersLabel: 'Members',
      sortAlloc: 'Allocation',
      sortExp: 'Experience',
      sortName: 'Name',
      empty: 'No one assigned to this team yet.',
      endsBadge: 'ends {d}',
      remove: 'Remove from team',
      addMember: '+ Add member',
      coverage: 'Team skill coverage',
      aggAverage: 'Average',
      aggMax: 'Max',
      gap: 'GAP',
    },
    auditPanel: {
      title: 'Activity',
      subtitle: 'Changes made in this session',
      empty: 'No changes yet. Drag a card, end an assignment, or edit a skill rating to see the log fill in.',
    },
    dialog: {
      moveTitle: 'Move {name}',
      addTitle: 'Add {name}',
      addForTitle: 'Add assignment for {name}',
      addMemberTitle: 'Add member',
      pickSubtitle: 'Pick a project and role',
      toSubtitle: 'To {project} as {role}',
      dupNote: 'Already assigned to this team — saving will update the existing assignment.',
      move: 'Move',
      leave: 'Leave {project}',
      addAssignment: 'Add assignment',
      keepTeam: 'Keep current team too',
      project: 'Project',
      role: 'Role',
      employee: 'Employee',
      empOption: '{name} — {title} ({tot}% allocated)',
      allocation: 'Allocation',
      totalAfter: 'Total after save: {pred}%',
      overNote: 'This takes {name} over 100%. You can still save — the change will be recorded.',
      cancel: 'Cancel',
      confirmMove: 'Move assignment',
      confirmUpdate: 'Update assignment',
      confirmAdd: 'Add assignment',
    },
    create: {
      addProject: 'Add project',
      addRole: 'Add role',
      subtitleProject: 'Appears as a new column in the matrix',
      subtitleRole: 'Appears as a new row in the matrix',
      name: 'Name',
      placeholderProject: 'e.g. Mobile App',
      placeholderRole: 'e.g. Data Scientist',
    },
    dash: {
      title: 'Dashboard',
      subtitle: 'Staffing and capacity at a glance',
      employees: 'employees',
      totalFte: 'total FTE',
      avgUtil: 'avg utilization',
      overCap: 'over capacity',
      openCells: 'open positions',
      pendingPto: 'pending requests',
      staffing: 'Staffing by project',
      staffingMeta: '{n} people · {fte} FTE',
      utilization: 'Utilization',
      utilUnder: 'Under 80%',
      utilFull: '80–100%',
      utilOver: 'Over 100%',
      skillCoverage: 'Org-wide skill coverage',
      recent: 'Recent activity',
      noActivity: 'No activity yet this session.',
    },
    dir: {
      title: 'Employee Directory',
      searchPlaceholder: 'Search name or title…',
      allDepts: 'All departments',
      name: 'Name',
      titleCol: 'Title',
      dept: 'Department',
      loc: 'Location',
      exp: 'Experience',
      alloc: 'Allocation',
      skill: 'Avg skill',
      showing: 'Showing {n} of {total} employees',
      years: '{n}y',
    },
    to: {
      title: 'Time Off',
      outToday: 'Out today',
      nobodyOut: 'Nobody is out today.',
      pending: 'Pending requests',
      noPending: 'No pending requests.',
      approve: 'Approve',
      deny: 'Deny',
      days: { one: '{n} day', other: '{n} days' },
      today: 'Today',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      types: { vacation: 'Vacation', sick: 'Sick leave', personal: 'Personal', parental: 'Parental leave' },
      statuses: { approved: 'Approved', pending: 'Pending' },
      legend: 'Approved requests are colored by type; pending are outlined.',
    },
    org: {
      title: 'Organization',
      subtitle: 'Reporting lines',
      manager: 'Manager',
      reports: { one: '{n} report', other: '{n} reports' },
    },
    audit: {
      assignmentEnded: 'Assignment ended — {name}, {project} · {role} (was {alloc}%)',
      skillChanged: 'Skill rating changed — {name}, {skill}: {prev} → {val} ({label})',
      assignmentMoved: 'Assignment moved — {name} → {project} · {role} at {alloc}%{over}',
      assignmentUpdated: 'Assignment updated — {name} → {project} · {role} at {alloc}%{over}',
      assignmentAdded: 'Assignment added — {name} → {project} · {role} at {alloc}%{over}',
      overSuffix: ' — total now {total}% (over capacity, recorded)',
      projectCreated: 'Project created — {name}',
      roleCreated: 'Role created — {name}',
      timeoffApproved: 'Time off approved — {name}, {type}, {range}',
      timeoffDenied: 'Time off denied — {name}, {type}, {range}',
    },
    toast: {
      assignmentEnded: "Ended {first}'s assignment on {project}",
      skillChanged: '{skill} for {first} set to {val} · {label}',
      assignmentMoved: 'Moved {name} to {project} · {role} ({alloc}%)',
      assignmentUpdated: 'Updated {name} on {project} · {role} ({alloc}%)',
      assignmentAdded: 'Added {name} to {project} · {role} ({alloc}%)',
      projectAdded: 'Added project {name}',
      roleAdded: 'Added role {name}',
      timeoffApproved: "Approved {first}'s {type} request",
      timeoffDenied: "Denied {first}'s {type} request",
    },
  },

  ja: {
    nav: {
      views: 'ビュー',
      workspace: 'ワークスペース',
      people: 'ピープル',
      matrix: '配置マトリクス',
      dashboard: 'ダッシュボード',
      directory: '従業員名簿',
      timeoff: '休暇管理',
      org: '組織図',
      language: '言語',
    },
    topbar: {
      headline: '従業員 {emp}名 · プロジェクト {proj}件 · ロール {roles}種',
      searchPlaceholder: '従業員を検索…',
      allProjects: 'すべてのプロジェクト',
      allRoles: 'すべてのロール',
      expandedCards: '詳細カード',
      compactCards: '簡易カード',
      toggleDensity: 'カードの詳細表示を切替',
      activity: 'アクティビティ',
      recentChanges: '最近の変更',
      overCapacity: '稼働超過',
    },
    matrix: {
      aria: 'チームマトリクス',
      corner: 'ロール / プロジェクト',
      colSummary: '{n}名 · {fte} FTE',
      addProject: '+ プロジェクト追加',
      addRole: '+ ロール追加',
      assigned: '{n}名 配属',
      members: { other: 'メンバー {n}名' },
      noMatches: '該当なし',
      noOneAssigned: '未配属',
      activeAssignments: '{n}件のアサイン',
      overAllocated: '稼働率100%超',
    },
    emp: {
      aria: '従業員の詳細',
      close: '閉じる',
      email: 'メール',
      manager: '上司',
      experience: '経験',
      years: '{n}年',
      atCompany: '在籍',
      since: '{y}年から',
      department: '部署',
      location: '勤務地',
      assignments: 'アサイン',
      allocated: '稼働率 {tot}%',
      overWarn: '合計稼働率が100%を超えています。調整を検討してください。',
      ends: '{d}まで',
      primary: '主担当',
      endAssignment: 'アサインを終了',
      addAssignment: '+ アサイン追加',
      skillProfile: 'スキルプロフィール',
      reviewed: '{d} 評価',
      setSkillTitle: '{skill}を{k}に設定 · {label}',
      setSkillAria: '{skill}を{k}に設定',
    },
    team: {
      aria: 'チームの詳細',
      teamOf: '{role}チーム',
      members: 'メンバー',
      capacity: 'キャパシティ',
      avgExp: '平均経験',
      avgSkill: '平均スキル',
      overWarn: { other: '{n}名がプロジェクト横断で稼働率100%を超えています。' },
      membersLabel: 'メンバー',
      sortAlloc: '稼働率',
      sortExp: '経験',
      sortName: '名前',
      empty: 'まだ誰も配属されていません。',
      endsBadge: '{d}まで',
      remove: 'チームから外す',
      addMember: '+ メンバー追加',
      coverage: 'チームスキルカバレッジ',
      aggAverage: '平均',
      aggMax: '最大',
      gap: '不足',
    },
    auditPanel: {
      title: 'アクティビティ',
      subtitle: 'このセッションでの変更履歴',
      empty: 'まだ変更はありません。カードのドラッグ、アサインの終了、スキル評価の編集でログが記録されます。',
    },
    dialog: {
      moveTitle: '{name}を移動',
      addTitle: '{name}を追加',
      addForTitle: '{name}のアサインを追加',
      addMemberTitle: 'メンバーを追加',
      pickSubtitle: 'プロジェクトとロールを選択',
      toSubtitle: '{project}の{role}として',
      dupNote: 'このチームに配属済みです。保存すると既存のアサインが更新されます。',
      move: '移動',
      leave: '{project}を離れる',
      addAssignment: 'アサイン追加',
      keepTeam: '現在のチームも継続',
      project: 'プロジェクト',
      role: 'ロール',
      employee: '従業員',
      empOption: '{name} — {title}(稼働率 {tot}%)',
      allocation: '稼働率',
      totalAfter: '保存後の合計: {pred}%',
      overNote: '{name}の稼働率が100%を超えます。保存は可能で、変更は記録されます。',
      cancel: 'キャンセル',
      confirmMove: 'アサインを移動',
      confirmUpdate: 'アサインを更新',
      confirmAdd: 'アサインを追加',
    },
    create: {
      addProject: 'プロジェクトを追加',
      addRole: 'ロールを追加',
      subtitleProject: 'マトリクスに新しい列として表示されます',
      subtitleRole: 'マトリクスに新しい行として表示されます',
      name: '名前',
      placeholderProject: '例: モバイルアプリ',
      placeholderRole: '例: データサイエンティスト',
    },
    dash: {
      title: 'ダッシュボード',
      subtitle: '人員配置とキャパシティの概要',
      employees: '従業員数',
      totalFte: '合計FTE',
      avgUtil: '平均稼働率',
      overCap: '稼働超過',
      openCells: '空きポジション',
      pendingPto: '承認待ち申請',
      staffing: 'プロジェクト別人員',
      staffingMeta: '{n}名 · {fte} FTE',
      utilization: '稼働状況',
      utilUnder: '80%未満',
      utilFull: '80–100%',
      utilOver: '100%超',
      skillCoverage: '全社スキルカバレッジ',
      recent: '最近のアクティビティ',
      noActivity: 'このセッションのアクティビティはまだありません。',
    },
    dir: {
      title: '従業員名簿',
      searchPlaceholder: '名前・役職で検索…',
      allDepts: 'すべての部署',
      name: '名前',
      titleCol: '役職',
      dept: '部署',
      loc: '勤務地',
      exp: '経験',
      alloc: '稼働率',
      skill: '平均スキル',
      showing: '{total}名中{n}名を表示',
      years: '{n}年',
    },
    to: {
      title: '休暇管理',
      outToday: '本日休暇',
      nobodyOut: '本日休暇の人はいません。',
      pending: '承認待ちの申請',
      noPending: '承認待ちの申請はありません。',
      approve: '承認',
      deny: '却下',
      days: { other: '{n}日間' },
      today: '今日',
      weekdays: ['日', '月', '火', '水', '木', '金', '土'],
      types: { vacation: '有給休暇', sick: '病気休暇', personal: '私用休暇', parental: '育児休暇' },
      statuses: { approved: '承認済', pending: '承認待ち' },
      legend: '承認済みは種類別の色、承認待ちは枠線で表示されます。',
    },
    org: {
      title: '組織図',
      subtitle: 'レポートライン',
      manager: 'マネージャー',
      reports: { other: '直属 {n}名' },
    },
    audit: {
      assignmentEnded: 'アサイン終了 — {name}、{project}・{role}(旧 {alloc}%)',
      skillChanged: 'スキル評価変更 — {name}、{skill}: {prev} → {val}({label})',
      assignmentMoved: 'アサイン移動 — {name} → {project}・{role}({alloc}%){over}',
      assignmentUpdated: 'アサイン更新 — {name} → {project}・{role}({alloc}%){over}',
      assignmentAdded: 'アサイン追加 — {name} → {project}・{role}({alloc}%){over}',
      overSuffix: ' — 合計 {total}%(稼働超過、記録済み)',
      projectCreated: 'プロジェクト作成 — {name}',
      roleCreated: 'ロール作成 — {name}',
      timeoffApproved: '休暇承認 — {name}、{type}、{range}',
      timeoffDenied: '休暇却下 — {name}、{type}、{range}',
    },
    toast: {
      assignmentEnded: '{first}の{project}のアサインを終了しました',
      skillChanged: '{first}の{skill}を{val}({label})に設定しました',
      assignmentMoved: '{name}を{project}・{role}に移動しました({alloc}%)',
      assignmentUpdated: '{name}の{project}・{role}のアサインを更新しました({alloc}%)',
      assignmentAdded: '{name}を{project}・{role}に追加しました({alloc}%)',
      projectAdded: 'プロジェクト「{name}」を追加しました',
      roleAdded: 'ロール「{name}」を追加しました',
      timeoffApproved: '{first}の{type}申請を承認しました',
      timeoffDenied: '{first}の{type}申請を却下しました',
    },

    /* Translations for seed-data values, looked up by English value with
       fallback to the original (covers user-created projects/roles). */
    data: {
      titles: {
        'Senior Software Engineer': 'シニアソフトウェアエンジニア',
        'Software Engineer': 'ソフトウェアエンジニア',
        'Staff Software Engineer': 'スタッフソフトウェアエンジニア',
        'Senior Project Manager': 'シニアプロジェクトマネージャー',
        'Project Manager': 'プロジェクトマネージャー',
        'Senior Product Designer': 'シニアプロダクトデザイナー',
        'Product Designer': 'プロダクトデザイナー',
        'Senior QA Engineer': 'シニアQAエンジニア',
        'QA Engineer': 'QAエンジニア',
        'Director of Engineering': 'エンジニアリング部長',
        'VP of Delivery': 'デリバリー統括VP',
      },
      depts: {
        Engineering: 'エンジニアリング',
        'Program Office': 'プログラムオフィス',
        Design: 'デザイン',
        Quality: '品質保証',
        Leadership: '経営',
      },
      locs: {
        Remote: 'リモート',
        NYC: 'ニューヨーク',
        Berlin: 'ベルリン',
        Tokyo: '東京',
      },
      roles: {
        'Project Manager': 'プロジェクトマネージャー',
        'Software Engineer': 'ソフトウェアエンジニア',
        Designer: 'デザイナー',
        'QA Engineer': 'QAエンジニア',
      },
      projects: {
        'Project Alpha': 'プロジェクト・アルファ',
        'Project Beta': 'プロジェクト・ベータ',
        'Project Gamma': 'プロジェクト・ガンマ',
        'Internal Platform': '社内プラットフォーム',
      },
      skills: ['技術力', 'システム設計', 'ドメイン知識', 'コミュニケーション', 'リーダーシップ', '実行力'],
      skillAxis: ['技術', '設計', 'ドメイン', '対話', '統率', '実行'],
      ratings: ['初級', '成長中', '実務レベル', '上級', 'エキスパート'],
    },
  },
};

const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);

const LocaleContext = createContext(null);

export function LocaleProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('rolemap-lang') === 'ja' ? 'ja' : 'en'; } catch { return 'en'; }
  });

  useEffect(() => {
    try { localStorage.setItem('rolemap-lang', lang); } catch { /* private mode */ }
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key, params) => {
    let v = get(dicts[lang], key);
    if (v === undefined) v = get(dicts.en, key);
    if (v === undefined) return key;
    if (v && typeof v === 'object' && !Array.isArray(v) && ('one' in v || 'other' in v)) {
      v = (params?.count === 1 && v.one !== undefined) ? v.one : (v.other ?? v.one);
    }
    if (typeof v === 'string' && params) {
      v = v.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? params[k] : `{${k}}`));
    }
    return v;
  };

  /* Translate a seed-data value (title, dept, role name…) with fallback. */
  const tData = (category, value) =>
    lang === 'en' ? value : (dicts.ja.data[category]?.[value] ?? value);

  /* Localized skill/rating arrays (index-aligned with data.js constants). */
  const skills = lang === 'ja' ? dicts.ja.data.skills : null;
  const skillAxis = lang === 'ja' ? dicts.ja.data.skillAxis : null;
  const ratings = lang === 'ja' ? dicts.ja.data.ratings : null;

  const dateLocale = lang === 'ja' ? 'ja-JP' : 'en-US';
  const parseISO = (iso) => new Date(iso + 'T00:00:00');
  const fmtDate = (date, opts) => new Intl.DateTimeFormat(dateLocale, opts).format(date);
  /* Formatters for ISO 'YYYY-MM-DD' seed and time-off dates. */
  const fmtDay = (iso) => fmtDate(parseISO(iso), { month: 'short', day: 'numeric' });
  const fmtMonth = (iso) => fmtDate(parseISO(iso), { year: 'numeric', month: 'short' });

  /* Render a stored {key, params} message (audit log, toasts). Params carry
     locale-neutral values (English project/role names, type ids, skill index,
     ISO dates) and are translated here, so past entries re-render in the
     active language when the toggle flips. */
  const tMsg = (key, params) => {
    if (!params) return t(key);
    const p = { ...params };
    if (p.project !== undefined) p.project = tData('projects', p.project);
    if (p.role !== undefined) p.role = tData('roles', p.role);
    if (p.type !== undefined) p.type = t('to.types.' + p.type);
    if (p.skillIdx !== undefined) p.skill = (skills ?? SKILLS)[p.skillIdx];
    if (p.val !== undefined && p.label === undefined) p.label = (ratings ?? RATING_LABELS)[p.val - 1];
    if (p.total !== undefined && p.over === undefined) {
      p.over = p.total > 100 ? t('audit.overSuffix', { total: p.total }) : '';
    }
    if (p.range === undefined && p.start && p.end) p.range = `${fmtDay(p.start)} – ${fmtDay(p.end)}`;
    return t(key, p);
  };

  const value = { lang, setLang, t, tData, tMsg, fmtDate, fmtDay, fmtMonth, dateLocale, skills, skillAxis, ratings };
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export const useI18n = () => useContext(LocaleContext);
