'use client';

import { useEffect, useRef, useState } from 'react';
import { accountRequest } from '../account-api';
import styles from './dashboard.module.css';
import account from './account-settings.module.css';
import catalog from './catalog.module.css';
import { CatalogActions, CatalogIdentity } from './catalog-controls';
import Icon from './workspace-icon';
import DataState from './data-state';
import TableLoading from './table-loading';

type Session = { id: string; client_name: string; created_at: string; last_seen_at: string; expires_at: string; current: boolean };
type Sessions = { items: Session[]; idle_minutes: number };

export default function AccountSessions({ request = accountRequest }: { request?: typeof accountRequest }) {
  const [data, setData] = useState<Sessions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const pending = useRef(false);
  const refresh = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { if (confirm) cancel.current?.focus({ preventScroll: true }); }, [confirm]);
  function cancelConfirmation() {
    setConfirm(null);
    requestAnimationFrame(() => refresh.current?.focus({ preventScroll: true }));
  }
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setConfirm(null);
    request('/sessions', 'GET', undefined, controller.signal)
      .then(value => { if (!controller.signal.aborted) setData(value); })
      .catch(err => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [request, version]);

  async function revoke(target: string) {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError(''); setNotice('');
    try {
      await request(target === 'others' ? '/sessions/revoke-others' : `/sessions/${target}`, target === 'others' ? 'POST' : 'DELETE');
      if (!alive.current) return;
      setData(previous => previous ? { ...previous, items: previous.items.filter(item => target === 'others' ? item.current : item.id !== target) } : previous);
      setConfirm(null);
      setNotice(target === 'others' ? 'Other sessions signed out. This session stays open.' : 'Session signed out.');
    } catch (err) {
      if (alive.current) setError(err instanceof Error ? err.message : 'Could not sign out the session. Try again.');
    } finally {
      pending.current = false;
      if (alive.current) {
        setBusy(false);
        requestAnimationFrame(() => refresh.current?.focus({ preventScroll: true }));
      }
    }
  }

  const columns = <thead><tr><th scope="col">Device</th><th scope="col">Last active</th><th scope="col">Signed in</th><th scope="col"><span className={styles.visuallyHidden}>Actions</span></th></tr></thead>;
  const when = (value: string) => new Date(value).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  return <section className={`${account.sessions} ${catalog.directory}`} aria-label="Signed-in sessions" aria-busy={loading || busy}>
    <header className={account.sessionHeader}><div><h2>Login activity</h2><p>Check the devices signed in to your account.</p></div><div><button ref={refresh} type="button" className={account.button} disabled={loading||busy} onClick={()=>{setNotice('');setVersion(value=>value+1);}}>Refresh</button>{data?.items.some(item=>!item.current)&&<button disabled={loading||busy} className={account.button} onClick={()=>setConfirm('others')}>Sign out other sessions</button>}</div></header>
    {error && <p className={`${styles.inlineError} ${account.sessionMessage}`} role="alert">{error} Use Refresh to check the latest state.</p>}
    {notice && <p className={account.sessionMessage} role="status">{notice}</p>}
    {confirm && <div className={account.sessionConfirmation} role="alert"><p>{confirm==='others'?'Sign out every other session? This one stays open.':`Sign out ${data?.items.find(item=>item.id===confirm)?.client_name || 'this session'}?`}</p><div><button ref={cancel} disabled={busy} className={account.button} onClick={cancelConfirmation}>Cancel</button><button disabled={busy} className={account.button} onClick={()=>void revoke(confirm)}>{busy?'Signing out…':confirm==='others'?'Confirm sign out others':'Confirm sign out'}</button></div></div>}
    {loading&&!data ? <TableLoading columns={columns} title="Loading sessions…"/> : data?.items.length ? <div className={catalog.scroll} role="region" aria-label="Login sessions" tabIndex={0}><table className={`${catalog.table} ${catalog.recordsTable}`}><caption className={styles.visuallyHidden}>Active account sessions</caption>{columns}<tbody>{data.items.map(item=><tr key={item.id}>
      <td><CatalogIdentity name={item.client_name} secondary={item.current?'Current session':undefined} summary={<><span>{item.current?'Current session':`Signed in ${when(item.created_at)}`}</span><span>Active {when(item.last_seen_at)}</span></>}><span className={catalog.thumbnail} aria-hidden="true"><Icon kind="account" size={18}/></span></CatalogIdentity></td>
      <td><time dateTime={item.last_seen_at}>{when(item.last_seen_at)}</time></td><td><time dateTime={item.created_at}>{when(item.created_at)}</time></td>
      <td>{!item.current&&<CatalogActions name={`${item.client_name}, ${when(item.created_at)}`} disabled={busy||loading} actions={[{label:'Sign out session',icon:'account',onSelect:()=>setConfirm(item.id)}]}/>}</td>
    </tr>)}</tbody></table></div> : !loading&&!error ? <DataState state="empty" title="No active sessions returned" description="Refresh to check your latest sessions."/> : null}
    <p className={account.sessionFootnote}>Sessions expire after {data?.idle_minutes??30} minutes of inactivity or eight hours after sign-in. Device labels are approximate.</p>
  </section>;
}
