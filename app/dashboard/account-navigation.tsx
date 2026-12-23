'use client';

import type { WorkspaceUser } from '../workspace-access';
import Icon from './workspace-icon';
import account from './account-settings.module.css';

export default function AccountNavigation({user, onBack, onNavigate}: {user: WorkspaceUser; onBack: () => void; onNavigate?: () => void}) {
  const initials = user.name.trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase();
  function jump(id: string) {
    onNavigate?.();
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      target?.scrollIntoView({block:'start'});
      const heading = target?.matches('h1,h2') ? target : target?.querySelector<HTMLElement>('h1,h2');
      if (heading) {heading.tabIndex=-1;heading.focus({preventScroll:true});}
    });
  }
  return <div className={account.navigation}>
    <div className={account.navigationIdentity}><span className={account.navigationAvatar} aria-hidden="true">{initials}</span><strong>{user.name}</strong><small>{user.email}</small></div>
    <nav aria-label="Account navigation">
      <a href="#account-top" aria-current="page" onClick={event=>{event.preventDefault();jump('account-top');}}>Account Settings</a>
      <hr/>
      {([['account-information','Account info'],['account-access','Login info'],['account-sessions','Login activity'],['account-support','Account support']] as const).map(([id,label])=><a key={id} href={`#${id}`} onClick={event=>{event.preventDefault();jump(id);}}>{label}</a>)}
      <hr/>
      <button type="button" onClick={onBack}><Icon kind="arrow" size={14}/>Back to workspace</button>
    </nav>
  </div>;
}
