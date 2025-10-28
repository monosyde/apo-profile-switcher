import { invoke } from "@tauri-apps/api/tauri";
import { open } from "@tauri-apps/api/dialog";
import { t } from "../i18n";

interface ConfigItem { fileName: string; displayName: string; active: boolean; }
interface AppStatus { allowMultiple: boolean; configs: ConfigItem[]; }

interface Props {
  status: AppStatus;
  setStatus: (s: AppStatus) => void;
  refresh: () => Promise<void>;
  profilesDir: string | null;
  setProfilesDir: (s: string | null) => void;
}

export default function EqualizerTab({ status, setStatus, refresh, profilesDir, setProfilesDir }: Props) {
  const toggleConfig = async (fileName: string) => {
    try { const updated = await invoke<AppStatus>("toggle_config", { fileName }); setStatus(updated); } catch(e){ console.error(e); }
  };
  const uncheckAll = async () => {
    try { const updated = await invoke<AppStatus>("uncheck_all"); setStatus(updated); } catch(e){ console.error(e); }
  };
  const setAllowMultiple = async (allow: boolean) => {
    try { const updated = await invoke<AppStatus>("set_allow_multiple", { allow }); setStatus(updated); } catch(e){ console.error(e); }
  };

  return (
    <section className="card">
      <div className="section-heading">
        <h2>{t('eq_title')}</h2>
        <label className={`toggle ${status.allowMultiple ? 'active' : ''}`} onClick={() => setAllowMultiple(!status.allowMultiple)}>
          <input type="checkbox" checked={status.allowMultiple} onChange={() => undefined} style={{ display: 'none' }} />
          {status.allowMultiple ? t('multiple_allowed') : t('single_selection')}
        </label>
      </div>
      <p style={{ marginTop: 0 }}>{t('eq_toggle_hint')}</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <button className="secondary" onClick={async ()=>{
          const result = await open({ directory: true, multiple: false });
          if (typeof result === 'string') {
            try { localStorage.setItem('apoProfilesDir', result); } catch {}
            setProfilesDir(result);
            try { await invoke<AppStatus>('set_profiles_dir', { dir: result }); } catch {}
            try { await refresh(); } catch {}
          }
        }}>{t('choose_profiles_folder')}</button>
        <small style={{ opacity: 0.8 }}>{profilesDir ? profilesDir : t('not_set_profiles_folder')}</small>
      </div>
      {status.configs.length === 0 ? (
        <div className="empty">{t('drop_txt_here')}</div>
      ) : (
        <ul className="config-list">
          {status.configs.map((cfg) => (
            <li key={cfg.fileName} className={`config-item ${cfg.active ? 'active' : ''}`} onClick={() => toggleConfig(cfg.fileName)}>
              <div className="name">
                <span>{cfg.displayName}</span>
                <small>{cfg.fileName}</small>
              </div>
              <div className="controls">
                <button className={cfg.active ? '' : 'secondary'}>{cfg.active ? t('active') : t('activate')}</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
        <button className="secondary" onClick={refresh}>{t('refresh_list')}</button>
        <button onClick={uncheckAll}>{t('uncheck_all')}</button>
      </div>
    </section>
  );
}

