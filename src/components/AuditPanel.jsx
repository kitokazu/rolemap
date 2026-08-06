import { useI18n } from '../i18n';

export default function AuditPanel({ audit, onClose }) {
  const { t, tMsg } = useI18n();
  return (
    <aside className="panel" role="dialog" aria-label={t('auditPanel.title')}>
      <div className="panel-section head">
        <div className="panel-head-row">
          <div style={{ flex: 1 }}>
            <div className="panel-title" style={{ fontSize: 15 }}>{t('auditPanel.title')}</div>
            <div className="panel-subtitle">{t('auditPanel.subtitle')}</div>
          </div>
          <button className="close-btn" onClick={onClose} aria-label={t('emp.close')}>✕</button>
        </div>
        {audit.length ? (
          <div className="audit-list">
            {audit.map((a, i) => (
              <div className="audit-row" key={audit.length - i}>
                <div className="audit-time">{a.time}</div>
                <div className="audit-text">{tMsg(a.key, a.params)}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="audit-empty">{t('auditPanel.empty')}</div>
        )}
      </div>
    </aside>
  );
}
