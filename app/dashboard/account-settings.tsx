'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import type { WorkspaceUser } from '../workspace-access';
import { accessLabel } from '../workspace-access';
import Icon from './workspace-icon';
import MemberProfile from './member-profile';
import AccountSessions from './account-sessions';
import account from './account-settings.module.css';

export default function AccountSettings({ user, busy, onSignOut, onProfileSaved, onHelp, onBack }: {user: WorkspaceUser; busy: boolean; onSignOut: () => void; onProfileSaved: (name: string) => void; onHelp: () => void; onBack: () => void}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {title.current?.focus({preventScroll: true});}, []);
  return <div className={account.settings}>
    <header id="account-top" className={account.heading}><button type="button" className={account.backButton} onClick={onBack}><Icon kind="arrow" size={14}/>Back to workspace</button><h1 ref={title} tabIndex={-1}>Account Settings</h1><p>View and update your account details, profile and access.</p></header>
    <div className={account.summary}>
      <section id="account-information" className={account.profileSection} aria-label="Account information"><MemberProfile accountLayout onSaved={member => onProfileSaved(member.name)}/></section>
      <aside className={`${account.card} ${account.security}`} aria-labelledby="account-security-title">
        <h2 id="account-security-title">Account security</h2>
        <div><Icon kind="shield" size={16}/><section><h3>Account access</h3><p>{accessLabel(user)}</p><small>Access is managed by WisConnect.</small></section></div>
        <div><Icon kind="key" size={16}/><section><h3>Email-code sign-in</h3><p>Log in with a one-time code sent to your account email.</p></section></div>
        <div><Icon kind="account" size={16}/><section><h3>Signed-in devices</h3><p>Review the sessions using your account.</p><a href="#account-sessions">See login activity</a></section></div>
      </aside>
    </div>
    <section id="account-access" className={account.card} aria-labelledby="login-info-title">
      <h2 id="login-info-title">Login info</h2>
      <div className={account.loginRow}><label>Account email<input type="email" value={user.email} readOnly/><small>Contact your administrator to change your sign-in email.</small></label><span className={account.accessNote}><Icon kind="shield" size={14}/>Invitation-only access</span></div>
      <div className={account.loginRow}><div><h3>How you log in</h3><p>Enter your email, then the six-digit code from WisConnect. Each code expires in 10 minutes.</p></div></div>
      {user.role === "admin" && <div className={account.loginRow}><div><h3>Administrator confirmation password</h3><p>Used to confirm sensitive access and invitation changes.</p></div><Link className={account.button} href="/reset-password">Reset Password</Link></div>}
    </section>
    <section id="account-sessions" aria-label="Login activity"><AccountSessions/></section>
    <section id="account-support" className={`${account.card} ${account.support}`} aria-labelledby="account-support-title"><div><h2 id="account-support-title">Account support</h2><p>Get help with your profile, sign-in access or cooperative membership.</p></div><button type="button" className={account.button} onClick={onHelp}>Get Support</button></section>
    <section className={`${account.card} ${account.support}`} aria-labelledby="account-signout-title"><div><h2 id="account-signout-title">Sign out of WisConnect</h2><p>End your session on this device.</p></div><button type="button" className={account.button} disabled={busy} onClick={onSignOut}>{busy?'Signing out…':'Sign Out'}</button></section>
  </div>;
}
