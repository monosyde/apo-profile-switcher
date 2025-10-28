import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/tauri';
import EqualizerTab from './tabs/EqualizerTab';
import { t } from './i18n';

interface ConfigItem { fileName:string; displayName:string; active:boolean }
interface AppStatus { allowMultiple:boolean; configs: ConfigItem[] }

export default function App(){
  const [status, setStatus] = useState<AppStatus|null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);
  const [profilesDir, setProfilesDir] = useState<string|null>(()=>{ try{ return localStorage.getItem('apoProfilesDir'); }catch{ return null; } });

  const refresh = async ()=>{
    setLoading(true);
    try{ const s = await invoke<AppStatus>('get_status'); setStatus(s); setError(null); }
    catch(e:any){ setError(e?.message ?? String(e)); }
    finally{ setLoading(false); }
  };

  useEffect(()=>{ refresh(); },[]);

  if(loading || !status){
    return (
      <main>
        <header className="section-heading"><h1>{t('app_title')}</h1><span className="status-pill">{t('loading_label')}:</span></header>
        <div className="card empty">{t('loading_label')}:</div>
      </main>
    );
  }

  return (
    <main>
      <header className="section-heading"><h1>{t('app_title')}</h1></header>
      {error && <div className="card" style={{ color:'#dc2626' }}>{error}</div>}
      <EqualizerTab status={status} setStatus={setStatus as any} refresh={refresh} profilesDir={profilesDir} setProfilesDir={(s)=> setProfilesDir(s)} />
      <footer></footer>
    </main>
  );
}

