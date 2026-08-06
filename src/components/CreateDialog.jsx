import { useState } from 'react';
import { useI18n } from '../i18n';

export default function CreateDialog({ kind, onCancel, onCreate }) {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const submit = () => {
    const n = name.trim();
    if (n) onCreate(n);
  };
  const label = kind === 'project' ? t('create.addProject') : t('create.addRole');
  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div className="dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-title">{label}</div>
        <div className="dialog-subtitle">
          {kind === 'project' ? t('create.subtitleProject') : t('create.subtitleRole')}
        </div>
        <div className="dialog-field">
          <div className="dialog-field-label">{t('create.name')}</div>
          <input
            id="createName" className="dialog-input" autoFocus
            placeholder={kind === 'project' ? t('create.placeholderProject') : t('create.placeholderRole')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          />
        </div>
        <div className="dialog-actions">
          <button className="btn" onClick={onCancel}>{t('dialog.cancel')}</button>
          <button className="btn btn-primary" data-action="create-confirm"
            disabled={!name.trim()} onClick={submit}>
            {label}
          </button>
        </div>
      </div>
    </div>
  );
}
