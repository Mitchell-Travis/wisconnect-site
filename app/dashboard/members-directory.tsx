'use client';
import catalog from './catalog.module.css';
import { CatalogToolbar, CatalogActions, CatalogIdentity } from './catalog-controls';
import {accessLabel} from '../workspace-access';
import { useEffect, useRef, useState } from 'react';
import { accountRequest } from '../account-api';
import styles from './dashboard.module.css';
import DataState from './data-state';
import TableLoading from './table-loading';
import Icon from './workspace-icon';
import MemberProfile, { MemberRecord } from './member-profile';
export type { MemberRecord } from './member-profile';
type Directory = {items: MemberRecord[]; total: number; page: number; page_size: number};

export default function MembersDirectory({ onInvite }: { onInvite: () => void }) {
  const searchInput = useRef<HTMLInputElement>(null);
  const restoreFocus = useRef<number | null>(null);
  const directoryElement = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<MemberRecord | null>(null);
  const [directory, setDirectory] = useState<Directory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    const params = new URLSearchParams({q: search, status, page: String(page)});
    accountRequest(`/member-directory?${params}`, 'GET', undefined, controller.signal).then(data => { if (!controller.signal.aborted) setDirectory(data); })
      .catch(err => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [search, status, page, attempt]);
  useEffect(() => {
    if (loading || selected || restoreFocus.current === null) return;
    const button = directoryElement.current?.querySelector<HTMLButtonElement>(`button[data-member-id="${restoreFocus.current}"]`);
    (button || directoryElement.current)?.focus({preventScroll: true});
    restoreFocus.current = null;
  }, [loading, selected, directory]);
  useEffect(() => {const timer = window.setTimeout(() => {setSearch(query.trim());setPage(1);}, 300);return () => clearTimeout(timer);}, [query]);
  const filtered = Boolean(search || status !== 'all');
  const clearFilters = () => {setQuery('');setSearch('');setStatus('all');setPage(1);requestAnimationFrame(() => searchInput.current?.focus({preventScroll: true}));};
  return <section ref={directoryElement} tabIndex={-1} className={catalog.directory} aria-label="Member directory">
    <div className={catalog.panel}>
    <header className={styles.visuallyHidden}><h2>Member accounts</h2></header>
    <CatalogToolbar name="members" query={query} onQuery={setQuery} onSearch={()=>{setSearch(query.trim());setPage(1);}} filters={[{key:'status',label:'Account status',allLabel:'All accounts',options:[['active','Active'],['inactive','Inactive']]}]} values={{status}} onFilter={values=>{setStatus(values.status);setPage(1);}} loading={loading} updating={loading&&Boolean(directory)} onRefresh={()=>setAttempt(value=>value+1)} searchInput={searchInput}/>
    <div className={styles.directoryResults} aria-busy={loading}>
    {loading && !directory ? <DirectoryLoading/> : error ? <DataState state="error" title="Could not load members" description={error}><button className={styles.secondaryAction} onClick={() => setAttempt(value => value + 1)}>Try again</button></DataState> : <>
      {directory?.items.length ? <div className={catalog.scroll} role="region" aria-label="Members" tabIndex={0}><table className={`${catalog.table} ${catalog.recordsTable}`}><caption className={styles.visuallyHidden}>Cooperative accounts</caption>
        <DirectoryColumns/>
        <tbody>{directory.items.map(member => <tr key={member.id}>
          <td><CatalogIdentity name={member.name} secondary={member.email} summary={<><span>{member.email}</span><span>{accessLabel(member)} · {member.active?'Active':'Inactive'}</span></>} onOpen={()=>setSelected(member)} data-member-id={member.id}/></td>
          <td>{accessLabel(member)}</td><td><span className={catalog.status} data-status={member.active?'active':'inactive'}>{member.active?'Active':'Inactive'}</span></td>
          <td><CatalogActions name={member.name} actions={[{label:'View profile',icon:'account',onSelect:()=>setSelected(member)}]}/></td>
        </tr>)}</tbody>
      </table></div> : <DirectoryEmpty filtered={filtered} page={page} onClear={clearFilters} onInvite={onInvite} onFirstPage={() => setPage(1)}/> }
      <div className={catalog.pagination}><p role="status">{directory?.total || 0} {directory?.total === 1 ? 'account' : 'accounts'}{Boolean(directory?.total) && <> · Page {page} of {Math.max(1, Math.ceil((directory?.total || 0) / (directory?.page_size || 25)))}</>}</p>{(Boolean(directory?.total) || page > 1) && <div className={styles.paginationActions}><button className={styles.secondaryAction} disabled={loading || page === 1} onClick={() => setPage(value => value - 1)}>Previous</button><button className={styles.secondaryAction} disabled={loading || !directory || page * directory.page_size >= directory.total} onClick={() => setPage(value => value + 1)}>Next</button></div>}</div>
    </>}
    </div>
    </div>
    <p className={styles.profileExplanation}>Account access is separate from membership approval and dues.</p>
    {selected && <ProfileDialog member={selected} onClose={() => {restoreFocus.current = selected.id;setLoading(true);setSelected(null);setAttempt(value => value + 1);}}/>}
  </section>;
}
function DirectoryColumns() {
  return <thead><tr><th scope="col">Member</th><th scope="col">Role</th><th scope="col">Account status</th><th scope="col"><span className={styles.visuallyHidden}>Actions</span></th></tr></thead>;
}
export function DirectoryLoading() {
  return <TableLoading columns={<DirectoryColumns/>} title="Loading members…"/>;
}
export function DirectoryEmpty({filtered, page, onClear, onInvite, onFirstPage}: {filtered: boolean; page: number; onClear: () => void; onInvite: () => void; onFirstPage: () => void}) {
  const pastEnd = page > 1;
  return <DataState state="empty" icon={filtered ? 'search' : 'people'} title={pastEnd ? 'No accounts on this page' : filtered ? 'No matching accounts' : 'No accounts yet'} description={pastEnd ? 'The directory has changed. Return to the first page to see current accounts.' : filtered ? 'Try another name or email, or clear your filters to see all accounts.' : 'Invite an approved member to give them access to the workspace.'}>
    <button className={filtered || pastEnd ? styles.secondaryAction : styles.primaryAction} type="button" onClick={pastEnd ? onFirstPage : filtered ? onClear : onInvite}>{pastEnd ? 'Back to first page' : filtered ? 'Clear filters' : 'Invite member'}</button>
  </DataState>;
}
function ProfileDialog({member, onClose}: {member: MemberRecord; onClose: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {const element = dialog.current; const trigger = document.activeElement as HTMLElement; element?.showModal(); return () => {element?.close(); if (trigger?.isConnected) trigger.focus();};}, []);
  return <dialog ref={dialog} className={`${styles.inviteDialog} ${styles.profileDialog}`} aria-labelledby="member-profile-title" onCancel={event => {event.preventDefault();onClose();}}>
    <header className={styles.inviteMemberHeader}><div className={styles.inviteDialogHeading}><h2 id="member-profile-title">Member profile</h2><button autoFocus type="button" aria-label="Close member profile" onClick={onClose}><Icon kind="close"/></button></div><p>Personal details and account access.</p></header>
    <MemberProfile memberId={member.id}/>
  </dialog>;
}
