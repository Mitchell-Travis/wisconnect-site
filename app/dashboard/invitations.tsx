"use client";
import catalog from "./catalog.module.css";
import { CatalogToolbar, CatalogActions, CatalogIdentity } from "./catalog-controls";
import LocalInboxLink from '../local-inbox-link';

import { useEffect, useRef, useState } from "react";
import Icon from "./workspace-icon";
import DataState from "./data-state";
import TableLoading from "./table-loading";
import styles from "./dashboard.module.css";
import accessStyles from './invitation-access.module.css';
import { staffPermissions, invitationRoleLabel, type InvitationAccess } from './invitation-access';

export type Invitation = { id: number; email: string; expires_at: string; status: string; role?: InvitationAccess['role']; capabilities?: string[]; source_application_id?: number | null };

export function InviteDialog({ sendInvitation, onSent, onClose }: {
  sendInvitation: (email: string, access: InvitationAccess) => Promise<{ message: string }>; onSent: () => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [role, setRole] = useState<InvitationAccess['role']>('member');
  const [grants, setGrants] = useState<string[]>([]);
  const [password, setPassword] = useState('');
  function togglePermission(key:string, enabled:boolean) {
    setGrants(old => {
      let next = enabled ? [...old, key] : old.filter(value => value !== key);
      if (key === 'businesses.publish' && enabled) next.push('businesses.edit');
      if (key === 'businesses.edit' && !enabled) next = next.filter(value => value !== 'businesses.publish');
      return [...new Set(next)].sort();
    });
  }
  const doneButton = useRef<HTMLButtonElement>(null);

  useEffect(() => { if (success) doneButton.current?.focus(); }, [success]);

  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement as HTMLElement | null;
    element?.showModal();
    element?.querySelector<HTMLInputElement>("input")?.focus();
    return () => { element?.close(); if (trigger?.isConnected) trigger.focus(); };
  }, []);

  return <dialog ref={dialog} className={`${styles.inviteDialog} ${styles.inviteMemberDialog}`} aria-labelledby="invite-dialog-title" aria-describedby="invite-dialog-description" onCancel={event => { event.preventDefault(); if (!submitting.current) onClose(); }} onClick={event => {
    if (event.target !== event.currentTarget || submitting.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }}>
    <header className={styles.inviteMemberHeader}>
      <div className={styles.inviteDialogHeading}><h2 id="invite-dialog-title">Invite member</h2><button type="button" aria-label="Close invitation" disabled={pending} onClick={onClose}><Icon kind="close" /></button></div>
      <p id="invite-dialog-description">Invite someone to create a workspace account. Cooperative membership is decided separately.</p>
    </header>
    {success ? <>
      <div className={styles.inviteMemberBody}>
        <div className={styles.inviteMemberSuccess} role="status"><span><Icon kind="email" /></span><div><h3>Invitation sent</h3><p>{success}</p></div></div>
        <p className={styles.inviteMemberHint}>The link can be used once and expires after 24 hours.</p>
        <p className={styles.inviteMemberHint}>Account role: <strong>{invitationRoleLabel(role)}</strong>{role === 'staff' && ` · ${staffPermissions.filter(item=>grants.includes(item.key)).map(item=>item.label).join(', ')}`}</p>
      </div>
      <footer className={styles.inviteMemberFooter}><LocalInboxLink className={styles.textButton}>Local email inbox <Icon kind="external" /></LocalInboxLink><button ref={doneButton} className={styles.primaryAction} type="button" onClick={onClose}>Done</button></footer>
    </> : <form aria-label="Invite a workspace account" aria-busy={pending} onSubmit={async event => {
      event.preventDefault();
      if (submitting.current) return;
      const email = String(new FormData(event.currentTarget).get("email") || "").trim();
      submitting.current = true; setPending(true); setError("");
      try { const result = await sendInvitation(email, {role, capabilities:role === 'staff' ? grants : [], ...(role !== 'member' ? {password} : {})}); setSuccess(result.message); onSent(); }
      catch (err) { setError(err instanceof Error ? err.message : "Could not send the invitation. Try again."); }
      finally { submitting.current = false; setPending(false); setPassword(''); }
    }}>
      <div className={styles.inviteMemberBody}>
        <label htmlFor="invite-email">Email address<input autoFocus id="invite-email" name="email" type="email" placeholder="name@example.com" autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={254} disabled={pending} aria-describedby="invite-link-help" /></label>
        <p id="invite-link-help" className={styles.inviteMemberHint}>The invitation link can be used once and expires after 24 hours.</p>
        <fieldset className={accessStyles.access} disabled={pending}>
          <legend className={styles.visuallyHidden}>Invitation access</legend>
          <label htmlFor="invite-role">Account role<select id="invite-role" value={role} onChange={event=>{setRole(event.target.value as InvitationAccess['role']);setPassword('');setError('');}} aria-describedby="invite-role-help"><option value="member">Member</option><option value="staff">Staff — choose permissions</option><option value="admin">Administrator — full access</option></select></label>
          <p id="invite-role-help">{role === 'member' ? 'Access to their own account and member workspace.' : role === 'admin' ? 'Full access to every dashboard area, including private records, invitations, accounts and team permissions.' : 'Choose the areas this person can manage from their first sign-in.'}</p>
          {role === 'staff' && <>
            <div className={accessStyles.grants}>{staffPermissions.map(item=><label key={item.key}><input type="checkbox" checked={grants.includes(item.key)} onChange={event=>togglePermission(item.key,event.target.checked)}/><span><strong>{item.label}</strong><small>{item.description}</small></span></label>)}</div>
            {!grants.length && <p>Select at least one permission.</p>}
          </>}
          {role !== 'member' && <>
            <label htmlFor="invite-password">Your current password<input id="invite-password" type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={event=>setPassword(event.target.value)} aria-describedby="invite-password-help"/></label>
            <p id="invite-password-help">Confirm your password to grant {role === 'admin' ? 'administrator' : 'staff'} access.</p>
          </>}
        </fieldset>
        <div className={styles.inviteMemberDelivery}><Icon kind="email" /><div><strong>{process.env.NEXT_PUBLIC_APP_ORIGIN ? 'Email delivery' : 'Local email delivery'}</strong><p>{process.env.NEXT_PUBLIC_APP_ORIGIN ? 'The invitation will be emailed to the address above.' : 'Invitations go to the local test inbox. No real email is sent.'}</p></div></div>
        {error && <div className={`${styles.inlineError} ${styles.inviteMemberError}`} role="alert"><strong>Invitation not sent</strong><p>{error}</p></div>}
      </div>
      <footer className={styles.inviteMemberFooter}><button className={styles.secondaryAction} type="button" disabled={pending} onClick={onClose}>Cancel</button><button className={styles.primaryAction} type="submit" disabled={pending || (role === 'staff' && !grants.length) || (role !== 'member' && !password)}>{pending && <span className={styles.spinner} aria-hidden="true" />}{pending ? "Sending…" : "Send invitation"}</button></footer>
    </form>}
    <span className={styles.visuallyHidden} role="status">{pending ? "Sending invitation…" : ""}</span>
  </dialog>;
}

export function InvitationsList({ loadInvitations, revokeInvitation, version, onInvite }: {
  loadInvitations: (signal: AbortSignal) => Promise<Invitation[]>; revokeInvitation: (id: number) => Promise<void>; version: number; onInvite: () => void;
}) {
  const records = useRef<HTMLDivElement>(null);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [revoking, setRevoking] = useState<number | null>(null);
  const revokeInFlight = useRef(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(""); setActionError(""); setNotice("");
    loadInvitations(controller.signal).then(rows => { if (!controller.signal.aborted) {setInvitations(rows);setLoaded(true);} })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Could not load invitations."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [loadInvitations, version, attempt]);

  const searchInput = useRef<HTMLInputElement>(null);
  const [query,setQuery] = useState('');
  const [status,setStatus] = useState('all');
  const [loaded,setLoaded] = useState(false);
  const visible = invitations.filter(row => (status==='all'||row.status===status)&&row.email.toLowerCase().includes(query.trim().toLowerCase()));
  const labels: Record<string,string> = {pending:'Pending',used:'Accepted',revoked:'Revoked',expired:'Expired'};
  const ready = !error && loaded;
  async function revoke(invitation: Invitation) {
    if (revokeInFlight.current) return;
    revokeInFlight.current=true;setRevoking(invitation.id);setActionError('');setNotice('');
    try {
      await revokeInvitation(invitation.id);
      setInvitations(rows=>rows.map(row=>row.id===invitation.id?{...row,status:'revoked'}:row));
      setNotice('Invitation revoked. Its link can no longer be used.');
      requestAnimationFrame(()=>{const row=records.current?.querySelector<HTMLElement>(`[data-invitation-id="${invitation.id}"]`);(row||searchInput.current)?.focus({preventScroll:true});});
    } catch(err) {setActionError(err instanceof Error?err.message:'Could not revoke the invitation. Try again.');}
    finally {revokeInFlight.current=false;setRevoking(null);}
  }

  return <section className={catalog.directory} aria-label="Recent invitations">
    <div className={catalog.panel}>
      <CatalogToolbar name="invitations" query={query} onQuery={setQuery} onSearch={()=>{}} filters={[{key:'status',label:'Invitation status',allLabel:'All invitations',options:Object.entries(labels)}]} values={{status}} onFilter={values=>setStatus(values.status)} loading={loading||revoking!==null} updating={loading&&loaded} onRefresh={()=>setAttempt(value=>value+1)} searchInput={searchInput}/>
      <div ref={records} className={styles.directoryResults} aria-busy={loading}>
        {loading&&!loaded ? <InvitationsLoading/> : error ? <DataState state="error" title="Could not load invitations" description={error}><button className={styles.secondaryAction} type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></DataState> : visible.length === 0 ? <DataState state="empty" icon="email" title={query||status!=='all'?'No matching invitations':'No invitations yet'} description={query||status!=='all'?'Search covers the 50 most recent invitations. Try another email or clear your filters.':'Invite someone to create a workspace account. Membership is decided separately.'}>{query||status!=='all'?<button className={styles.secondaryAction} type="button" onClick={()=>{setQuery('');setStatus('all');searchInput.current?.focus();}}>Clear filters</button>:<button className={styles.primaryAction} type="button" onClick={onInvite}>Invite member</button>}</DataState> : <div className={catalog.scroll} role="region" aria-label="Invitation records" tabIndex={0}>
          <table className={`${catalog.table} ${catalog.recordsTable}`}><caption className={styles.visuallyHidden}>Up to 50 most recent invitations</caption><InvitationColumns/>
            <tbody>{visible.map(invitation => <tr key={invitation.id} tabIndex={-1} data-invitation-id={invitation.id}>
              <td><CatalogIdentity name={invitation.email} secondary={invitation.source_application_id?`Introduction #${invitation.source_application_id}`:undefined} summary={<><span>{invitationRoleLabel(invitation.role)} · {labels[invitation.status]||invitation.status}</span><span>Expires {new Date(invitation.expires_at).toLocaleDateString()}</span></>}><span className={catalog.thumbnail} aria-hidden="true"><Icon kind="email" size={18}/></span></CatalogIdentity></td>
              <td><span title={staffPermissions.filter(item=>invitation.capabilities?.includes(item.key)).map(item=>item.label).join(', ')}>{invitationRoleLabel(invitation.role)}</span></td>
              <td><span className={catalog.status} data-status={invitation.status}>{labels[invitation.status]||invitation.status}</span></td>
              <td><time dateTime={invitation.expires_at}>{new Date(invitation.expires_at).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</time></td>
              <td>{invitation.status==='pending'&&<CatalogActions name={invitation.email} disabled={loading||revoking!==null} actions={[{label:revoking===invitation.id?'Revoking…':'Revoke invitation',icon:'trash',onSelect:()=>void revoke(invitation)}]}/>}</td>
            </tr>)}</tbody>
          </table>
        </div>}
      </div>
      {ready && <div className={catalog.pagination}><p>{invitations.length === 50 ? "Showing the 50 most recent invitations" : `${visible.length} of ${invitations.length} invitations`}<span>New invitations appear first</span></p><LocalInboxLink className={styles.textButton}>Local email inbox<Icon kind="external"/></LocalInboxLink></div>}
      {actionError && <p className={`${styles.inlineError} ${styles.invitationNotice}`} role="alert">{actionError}</p>}
      {notice && <p className={`${styles.directoryMessage} ${styles.invitationNotice}`} role="status">{notice}</p>}
    </div>
    <p className={styles.profileExplanation}>Invitation links can be used once and expire after 24 hours.</p>
  </section>;
}
function InvitationColumns() {
  return <thead><tr><th scope="col">Recipient</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col">Expires</th><th scope="col"><span className={styles.visuallyHidden}>Actions</span></th></tr></thead>;
}
function InvitationsLoading() {
  return <TableLoading columns={<InvitationColumns/>} title="Loading invitations…"/>;
}
