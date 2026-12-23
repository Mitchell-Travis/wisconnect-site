"use client";

import Applications from './applications';
import Businesses from './businesses';
import Reports from './reports';
import Team from './team';
import {can, staff, accessLabel, type WorkspaceUser} from '../workspace-access';
import Link from "next/link";
import { createPortal } from "react-dom";
import localFont from "next/font/local";
import { useEffect, useRef, useState } from "react";
import { assetPath } from "../assets";
import MemberNavigation from "./member-navigation";
import styles from "./dashboard.module.css";
import SectionPreview from "./section-preview";
import WorkspaceHome from "./workspace-home";
import Icon from "./workspace-icon";
import DataState from "./data-state";
import WorkspaceSearch from "./workspace-search";
import ThemeToggle from "./theme-toggle";
import { InviteDialog, InvitationsList, Invitation } from "./invitations";
import MembersDirectory from "./members-directory";
import MemberProfile from "./member-profile";
import AccountSessions from "./account-sessions";
import ContactInbox, { Inquiry, InquiryPage } from "./contact-inbox";
import { memberItems, sections, SectionKey, View } from "./sections";

const madefor = localFont({ src: "./fonts/WixMadeforText.ttf", weight: "400 800", style: "normal", display: "swap" });
const madeforDisplay = localFont({ src: "./fonts/WixMadeforDisplay.ttf", weight: "400 800", style: "normal", display: "swap", variable: "--workspace-display" });

export type { View } from "./sections";
type User = WorkspaceUser;
const adminCoreItems = ["applications", "inquiries", "members", "businesses", "reports", "team"] as const;
const adminDevelopmentItems = ["payments", "projects", "documents"] as const;
const adminItemLabel = (key: View) => key === "payments" ? "Finance" : key === "team" ? "Team & access" : key === "applications" ? "Applications" : sections[key as SectionKey].title;
const adminItemIcon = (key: View) => key === "team" ? "shield" : sections[key as SectionKey].icon;

export default function DashboardView({ user, busy, error, onSignOut, view, onViewChange, onProfileSaved, loadInvitations, sendInvitation, revokeInvitation, loadInquiries, retryInquiryEmail }: {
  user: User; busy: boolean; error: string; onSignOut: () => void;
  view: View; onViewChange: (view: View) => void;
  onProfileSaved: (name: string) => void;
  loadInvitations: (signal: AbortSignal) => Promise<Invitation[]>;
  sendInvitation: (email: string) => Promise<{ message: string }>;
  revokeInvitation: (id: number) => Promise<void>;
  loadInquiries: (signal: AbortSignal, before?: number) => Promise<InquiryPage>;
  retryInquiryEmail: (id: number) => Promise<Inquiry>;
}) {
  const [applicationStatus, setApplicationStatus] = useState<"all" | "new">("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invitationsVersion, setInvitationsVersion] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const workspace = useRef<HTMLElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);
  const accountMenu = useRef<HTMLDivElement>(null);
  const notificationsButton = useRef<HTMLButtonElement>(null);
  const notificationsPanel = useRef<HTMLDivElement>(null);
  const mobileNotificationsButton = useRef<HTMLButtonElement>(null);
  const mobileMenu = useRef<HTMLDialogElement>(null);
  const mobileMenuButton = useRef<HTMLButtonElement>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [memberNavigationOpen, setMemberNavigationOpen] = useState(["members", "invitations"].includes(view));
  const [searchOpen, setSearchOpen] = useState(false);
  const [adminDevelopmentOpen, setAdminDevelopmentOpen] = useState(() => ["payments", "investments", "projects", "documents"].includes(view));
  const [navTooltip, setNavTooltip] = useState<{label: string; top: number; left: number} | null>(null);
  const [openPanel, setOpenPanel] = useState<"account" | "notifications" | null>(null);
  const panelTrigger = useRef<HTMLButtonElement | null>(null);
  const isStaff = staff(user);
  const staffItems: View[] = ([["businesses", "businesses.edit"], ["applications", "applications.review"], ["inquiries", "inquiries.manage"], ["invitations", "invitations.manage"], ["reports", "reports.view"]] as const).filter(([, permission]) => can(user, permission)).map(([key]) => key);
  const navInfo = (key: View) => key === "invitations" ? {title: "Invitations", icon: "email" as const} : sections[key as SectionKey];
  const mobileSections: readonly View[] = isStaff ? staffItems : memberItems;
  const firstName = user.name.trim().split(/\s+/)[0];
  const preview = view in sections ? sections[view as SectionKey] : null;
  const memberArea = ["members", "invitations"].includes(view);
  const financeArea = ["payments", "investments"].includes(view);
  const developmentArea = ["payments", "investments", "projects", "documents"].includes(view);
  const activeItem = user.role === "admin" && memberArea ? "members" : financeArea ? "payments" : view;
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join("").toUpperCase();
  const role = accessLabel(user);
  const pageTitle = preview ? preview.title : view === "home" ? "Overview" : view === "account" ? "Settings" : view === "invitations" ? "Invitations" : "Support";

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) {
        event.preventDefault(); setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  useEffect(() => {
    const close = () => { setOpenPanel(null); mobileMenu.current?.close(); };
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, []);

  useEffect(() => {
    if (!openPanel) return;
    const panel = openPanel === "account" ? accountMenu.current : notificationsPanel.current;
    panel?.querySelector<HTMLElement>(openPanel === "account" ? "button" : "h2")?.focus({ preventScroll: true });
    const dismissOutside = (event: Event) => {
      if (event.target instanceof Node && !panel?.contains(event.target) && !panelTrigger.current?.contains(event.target)) setOpenPanel(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenPanel(null);
        panelTrigger.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [openPanel]);

  function togglePanel(next: "account" | "notifications", trigger: HTMLButtonElement) {
    if (openPanel === next) { setOpenPanel(null); return; }
    panelTrigger.current = trigger;
    const panel = next === "account" ? accountMenu.current : notificationsPanel.current;
    if (!panel) return;
    const rect = trigger.getBoundingClientRect();
    if (next === "account") {
      panel.style.left = `${Math.max(8, Math.min(rect.right - 280, innerWidth - 288))}px`;
      panel.style.top = `${rect.bottom + 8}px`;
      panel.style.bottom = "auto";
      panel.style.maxHeight = `${Math.max(120, innerHeight - rect.bottom - 24)}px`;
    } else {
      panel.style.top = `${rect.bottom + 8}px`;
      panel.style.right = `${Math.max(16, innerWidth - rect.right)}px`;
      panel.style.maxHeight = `${Math.max(0, innerHeight - rect.bottom - 24)}px`;
    }
    setOpenPanel(next);
  }

  function selectView(next: View, status: "all" | "new" = "all") {
    setApplicationStatus(status);
    if (["members", "invitations"].includes(next)) setMemberNavigationOpen(true);
    if (["payments", "investments", "projects", "documents"].includes(next)) setAdminDevelopmentOpen(true);
    setOpenPanel(null);
    setNavTooltip(null);
    mobileMenu.current?.close();
    onViewChange(next);
    requestAnimationFrame(() => { workspace.current?.scrollTo(0, 0); if (innerWidth < 640) window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }); });
  }

  function showNavTooltip(target: EventTarget | null) {
    if (!sidebarCollapsed || !(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("button[data-tooltip]");
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const label = button.dataset.tooltip;
    if (label) setNavTooltip(current => current?.label === label && current.top === rect.top + rect.height / 2 ? current : {label, top: rect.top + rect.height / 2, left: rect.right + 8});
  }

  return <div className={`${madefor.className} ${madeforDisplay.variable} ${styles.dashboard}`} data-dashboard-view={view} data-sidebar-collapsed={sidebarCollapsed} data-workspace-style="wix">
    <a className={styles.skip} href="#dashboard-content">Skip to dashboard</a>
    <aside className={styles.sidebar} aria-label="Member workspace">
      <div className={styles.sidebarTools}><span className={styles.navText}>Workspace</span>
        <button className={styles.sidebarToggle} type="button" aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!sidebarCollapsed} aria-controls="dashboard-navigation" onClick={() => { setNavTooltip(null); setSidebarCollapsed(value => !value); }}><Icon kind="sidebar"/></button>
      </div>
      <div className={styles.workspaceIdentity}><span className={styles.workspaceMark} aria-hidden="true">W</span><span className={styles.navText}><strong>{user.role === "admin" || isStaff ? "Cooperative workspace" : "Your member workspace"}</strong><small>{role}</small></span></div>
      <nav id="dashboard-navigation" className={styles.navigation} aria-label="Dashboard navigation" onPointerOver={event => showNavTooltip(event.target)} onPointerLeave={() => setNavTooltip(null)} onFocus={event => showNavTooltip(event.target)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setNavTooltip(null); }} onScroll={() => setNavTooltip(null)}>
        <button type="button" data-tooltip="Overview" aria-label="Overview" aria-current={view === "home" ? "page" : undefined} onClick={() => selectView("home")}><Icon kind="home" /><span className={styles.navText}>Overview</span></button>
        {user.role === "admin" ? <>
          <p className={`${styles.navigationLabel} ${styles.navText}`}>Cooperative</p>
          <div role="group" aria-label="Core admin menu">
            {adminCoreItems.map(key => key === "members" ? <div key={key}>
              <button type="button" className={styles.navigationMore} data-tooltip="Members" aria-label="Members" aria-expanded={memberNavigationOpen} aria-controls="member-navigation" data-active={memberArea || undefined} onClick={() => { if (sidebarCollapsed) { setSidebarCollapsed(false); selectView("members"); return; } setMemberNavigationOpen(value => !value); if (!memberNavigationOpen) selectView("members"); }}><Icon kind="people"/><span className={styles.navText}>Members</span><Icon className={styles.moreChevron} kind="chevron"/></button>
              <div id="member-navigation" className={styles.navigationSubmenu} role="group" aria-label="Member management" hidden={!memberNavigationOpen || sidebarCollapsed}>
                <button type="button" aria-current={view === "members" ? "page" : undefined} onClick={() => selectView("members")}>Member directory</button>
                <button type="button" aria-current={view === "invitations" ? "page" : undefined} onClick={() => selectView("invitations")}>Invitations</button>
              </div>
            </div> : <button key={key} type="button" data-tooltip={adminItemLabel(key)} aria-label={adminItemLabel(key)} aria-current={activeItem === key ? "page" : undefined} onClick={() => selectView(key)}><Icon kind={adminItemIcon(key)} /><span className={styles.navText}>{adminItemLabel(key)}</span></button>)}
          </div>
          <button className={styles.navigationMore} type="button" data-tooltip="In development" aria-label="In development" aria-expanded={adminDevelopmentOpen} aria-controls="admin-development-navigation" data-active={developmentArea || undefined} onClick={() => setAdminDevelopmentOpen(open => !open)}><Icon kind="more"/><span className={styles.navText}>In development</span><Icon className={styles.moreChevron} kind="chevron"/></button>
          <div id="admin-development-navigation" className={styles.navigationSubmenu} role="group" aria-label="In development" hidden={!adminDevelopmentOpen}>
            {adminDevelopmentItems.map(key => <button key={key} type="button" data-tooltip={`${adminItemLabel(key)} · In development`} aria-label={`${adminItemLabel(key)}, in development`} aria-current={activeItem === key ? "page" : undefined} onClick={() => selectView(key)}><Icon kind={adminItemIcon(key)} /><span className={styles.navText}>{adminItemLabel(key)}</span></button>)}
          </div>
        </> : isStaff ? <>{staffItems.map(key => <button key={key} type="button" data-tooltip={navInfo(key).title} aria-label={navInfo(key).title} aria-current={view === key ? "page" : undefined} onClick={() => selectView(key)}><Icon kind={navInfo(key).icon}/><span className={styles.navText}>{navInfo(key).title}</span></button>)}</> : <><p className={`${styles.navigationLabel} ${styles.navText}`}>In development</p>{memberItems.map(key => <button key={key} type="button" data-tooltip={sections[key].title} aria-label={sections[key].title} aria-current={activeItem === key ? "page" : undefined} onClick={() => selectView(key)}><Icon kind={sections[key].icon} /><span className={styles.navText}>{sections[key].title}</span></button>)}</>}
        <div className={styles.navigationDivider}/>
        <button type="button" data-tooltip="Help & support" aria-label="Help & support" aria-current={view === "help" ? "page" : undefined} onClick={() => selectView("help")}><Icon kind="help" /><span className={styles.navText}>Help & support</span></button>
      </nav>
      <div className={styles.sidebarBottom}>
        <button type="button" onClick={() => selectView("account")} aria-label="Account settings" aria-current={view === "account" ? "page" : undefined} title={sidebarCollapsed ? "Account settings" : undefined}><Icon kind="settings"/><span className={styles.navText}>Account settings</span></button>
        <Link href="/" target="_blank" rel="noopener noreferrer" aria-label="View website (opens in a new tab)" title={sidebarCollapsed ? "View website" : undefined}><Icon kind="external"/><span className={styles.navText}>View website</span></Link>
      </div>
    </aside>

    <header className={styles.workspaceHeader} aria-label="Workspace context">
      <Link className={styles.headerBrand} href="/" aria-label="WisConnect home"><img src={assetPath("logo-nav.webp")} alt="WisConnect" width="120" height="40"/></Link>
      <button className={styles.workspaceHomeButton} type="button" onClick={() => selectView("home")} title="Open workspace overview">WisConnect <span>{role}</span></button>
      <button type="button" className={styles.workspaceSearch} onClick={() => setSearchOpen(true)}><Icon kind="search"/><span>Search workspace</span><kbd>⌘ K</kbd></button>
      <button className={styles.headerHelp} type="button" onClick={() => selectView("help")} aria-label="Help & support"><Icon kind="help"/></button>
      <button ref={notificationsButton} className={styles.notificationsButton} type="button" aria-controls="notifications-panel" onClick={event => togglePanel("notifications", event.currentTarget)} aria-label="Notifications" aria-haspopup="dialog" aria-expanded={openPanel === "notifications"}><Icon kind="bell" /></button>
      <div className={`${styles.sidebarAccount} ${styles.headerAccount}`}>
        <button ref={accountButton} className={styles.identity} type="button" aria-controls="account-menu" onClick={event => togglePanel("account", event.currentTarget)} aria-label={`Account menu for ${user.name}`} aria-haspopup="menu" aria-expanded={openPanel === "account"} onKeyDown={event => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); if (openPanel !== "account") togglePanel("account", event.currentTarget); }
        }}>
          <span className={styles.avatar} aria-hidden="true">{initials}</span>
          <span className={styles.identityText}><strong title={user.name}>{user.name}</strong></span>
          <Icon kind="more" />
        </button>
        <div ref={accountMenu} id="account-menu" className={styles.accountMenu} hidden={openPanel !== "account"} role="menu" aria-label="Account" onKeyDown={event => {
          const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
          const index = items.indexOf(document.activeElement as HTMLButtonElement);
          const next = event.key === "ArrowDown" ? (index + 1) % items.length : event.key === "ArrowUp" ? (index - 1 + items.length) % items.length : event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : -1;
          if (next >= 0) { event.preventDefault(); items[next]?.focus(); }
        }}>
          <div className={styles.accountMenuIdentity} role="presentation"><span className={styles.accountBadge}>{role}</span><span className={styles.avatar} aria-hidden="true">{initials}</span><strong>{user.name}</strong><small>{user.email}</small></div>
          <div className={styles.accountMenuGroup} role="group" aria-label="Settings">
            <button type="button" role="menuitem" tabIndex={-1} onClick={() => selectView("account")}><Icon kind="settings" />Account settings</button>
            {user.role === "admin" && <button type="button" role="menuitem" tabIndex={-1} onClick={() => selectView("team")}><Icon kind="shield" />Team & access</button>}
          </div>
          <div className={styles.accountMenuGroup} role="group" aria-label="Workspace">
            <button type="button" role="menuitem" tabIndex={-1} onClick={() => selectView("home")}><span className={styles.workspaceMark}>W</span>WisConnect<small>Workspace</small></button>
          </div>
          <div className={styles.accountMenuGroup} role="group" aria-label="Resources">
            <button type="button" role="menuitem" tabIndex={-1} onClick={() => selectView("documents")}><Icon kind="book" />Documents</button>
            <button type="button" role="menuitem" tabIndex={-1} onClick={() => selectView("help")}><Icon kind="help" />Support</button>
          </div>
          <div className={styles.accountMenuFooter}><ThemeToggle onSelect={() => { setOpenPanel(null); accountButton.current?.focus(); }} /><button type="button" role="menuitem" tabIndex={-1} disabled={busy} onClick={onSignOut}>{busy ? <span className={styles.spinner} aria-hidden="true" /> : <Icon kind="logout" />}{busy ? "Signing out…" : "Sign out"}</button></div>
        </div>
      </div>
    </header>
    <header className={styles.mobileHeader}>
      <button ref={mobileMenuButton} type="button" className={styles.mobileBack} aria-label="Open workspace menu" aria-haspopup="dialog" aria-expanded="false" onClick={() => { mobileMenu.current?.showModal(); mobileMenu.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true }); mobileMenuButton.current?.setAttribute("aria-expanded", "true"); }}><Icon kind="menu"/></button>
      <span>{pageTitle}</span><button ref={mobileNotificationsButton} type="button" className={styles.mobileNotification} aria-controls="notifications-panel" onClick={event => togglePanel("notifications", event.currentTarget)} aria-label="Notifications" aria-haspopup="dialog" aria-expanded={openPanel === "notifications"}><Icon kind="bell"/></button>
    </header>
    <dialog ref={mobileMenu} className={styles.mobileMenuDialog} aria-label="Workspace menu" onClose={() => mobileMenuButton.current?.setAttribute("aria-expanded", "false")}>
      <div className={styles.mobileMenuTop}><Link href="/" aria-label="WisConnect home"><img src={assetPath("logo-horizontal.webp")} alt="WisConnect" width="154" height="36"/></Link><button type="button" autoFocus aria-label="Close workspace menu" onClick={() => mobileMenu.current?.close()}><Icon kind="close"/></button></div>
      <div className={styles.mobileMenuIdentity}><span className={styles.avatar} aria-hidden="true">{initials}</span><h2>{user.name}</h2><p>{user.email}</p></div>
      <nav className={styles.mobileMenuLinks} aria-label="Mobile workspace navigation">
        <button type="button" aria-current={view === "home" ? "page" : undefined} onClick={() => selectView("home")}><Icon kind="home"/><span>Overview</span><Icon kind="chevron"/></button>
        {user.role === "admin" ? <>
          <div role="group" aria-label="Core admin menu">
            {adminCoreItems.map(key => <button key={key} type="button" aria-label={adminItemLabel(key)} aria-current={activeItem === key ? "page" : undefined} onClick={() => selectView(key)}><Icon kind={adminItemIcon(key)}/><span>{adminItemLabel(key)}</span><Icon kind="chevron"/></button>)}
          </div>
          <button className={styles.mobileDevelopmentToggle} type="button" aria-label="In development" aria-expanded={adminDevelopmentOpen} aria-controls="mobile-admin-development-navigation" data-active={developmentArea || undefined} onClick={() => setAdminDevelopmentOpen(open => !open)}><Icon kind="more"/><span>In development</span><Icon className={styles.moreChevron} kind="chevron"/></button>
          <div id="mobile-admin-development-navigation" className={styles.mobileDevelopmentItems} role="group" aria-label="In development" hidden={!adminDevelopmentOpen}>{adminDevelopmentItems.map(key => <button key={key} type="button" aria-label={`${adminItemLabel(key)}, in development`} aria-current={activeItem === key ? "page" : undefined} onClick={() => selectView(key)}><Icon kind={adminItemIcon(key)}/><span>{adminItemLabel(key)}</span><Icon kind="chevron"/></button>)}</div>
        </> : mobileSections.map((key, index) => <div key={key} className={styles.mobileNavItem}>{!isStaff && index === 0 && <p className={styles.mobileNavigationLabel}>In development</p>}<button type="button" aria-current={activeItem === key ? "page" : undefined} onClick={() => selectView(key)}><Icon kind={navInfo(key).icon}/><span>{navInfo(key).title}</span><Icon kind="chevron"/></button></div>)}
        <p className={styles.mobileNavigationLabel}>Your account</p>
        <button type="button" aria-current={view === "account" ? "page" : undefined} onClick={() => selectView("account")}><Icon kind="settings"/><span>Account settings</span><Icon kind="chevron"/></button>
      </nav>
      <div className={styles.mobileMenuFooter}><button type="button" onClick={() => selectView("help")}>Help & support</button><ThemeToggle menu={false} onSelect={() => {}}/><button type="button" disabled={busy} onClick={onSignOut}>{busy ? "Signing out…" : "Sign out"}</button></div>
    </dialog>
    <div ref={notificationsPanel} id="notifications-panel" className={styles.notificationsPanel} hidden={openPanel !== "notifications"} role="dialog" aria-labelledby="notifications-title" aria-describedby="notifications-availability">
      <div className={styles.notificationsHeading}><h2 id="notifications-title" tabIndex={-1}>Notifications</h2><button type="button" onClick={() => { setOpenPanel(null); panelTrigger.current?.focus({ preventScroll: true }); }} aria-label="Close notifications"><Icon kind="close" /></button></div>
      <div className={styles.notificationsEmpty}><span className={styles.stateIcon}><Icon kind="bell" /></span><h3>No notifications yet</h3><p>Cooperative updates and account alerts will appear here once notifications are connected.</p></div>
      <p id="notifications-availability" className={styles.notificationsFooter}>Notification feed not connected yet</p>
    </div>
    <main ref={workspace} id="dashboard-content" className={styles.workspace} tabIndex={-1}>
      <div className={styles.content}>
        {view === "account" && <div className={styles.settingsNavigation}>
          <h2>Account</h2>
          <div role="group" aria-label="Account sections">
            <a href="#account-information"><Icon kind="account" />Account information</a>
            <a href="#account-access"><Icon kind="shield" />Account access</a>
            <a href="#account-sessions"><Icon kind="shield" />Session security</a>
            <a href="#account-support"><Icon kind="help" />Support</a>
          </div>
        </div>}
        {!(view === "businesses" && can(user,"businesses.edit")) && <header className={`${styles.heading} ${view === "home" ? styles.overviewHero : ""}`}>
          <div className={styles.overviewWelcome}><h1 ref={heading} tabIndex={-1}><span className={styles.desktopPageTitle}>{view === "account" ? "Account settings" : view === "home" ? `Welcome, ${firstName}` : pageTitle}</span><span className={styles.mobilePageTitle}>{view === "home" ? `Hi, ${firstName}` : view === "account" ? "Account settings" : pageTitle}</span></h1>
            {view !== "account" && view !== "home" && <p>{preview?.subtitle || (view === "invitations" ? "Manage access invitations." : "Account help and cooperative information.")}</p>}
          </div>
          {view === "home" && <>
            <button type="button" className={styles.overviewSearch} onClick={() => setSearchOpen(true)}><Icon kind="search"/><span>What would you like to work on?</span><Icon kind="arrow"/></button>
            <div className={styles.overviewShortcuts} aria-label="Workspace shortcuts">
              {(user.role === "admin" ? ["applications", "members", "inquiries"] as const : isStaff ? staffItems.slice(0, 3) : memberItems).map(key => <button key={key} type="button" onClick={() => selectView(key)}>{navInfo(key).title}</button>)}
            </div>
          </>}
          {can(user,"invitations.manage") && (view === "home" || memberArea) && <button className={styles.primaryAction} type="button" onClick={() => setInviteOpen(true)}>Invite member <Icon kind="plus" /></button>}
        </header>}
        {error && <p className={styles.error} role="alert">{error}</p>}
        {user.role === "admin" && memberArea && <MemberNavigation view={view} onViewChange={selectView}/>}
        {user.role === "admin" && financeArea && <div className={styles.areaNavigation} role="group" aria-label="Finance">
          {([['payments', 'Payments'], ['investments', 'Investments']] as const).map(([key, label]) => <button key={key} type="button" aria-current={view === key ? "page" : undefined} onClick={() => selectView(key)}>{label}</button>)}
        </div>}

        {view === "team" ? (user.role === "admin" ? <Team/> : <p>You do not have permission to access this area. Contact an administrator.</p>) : view === "reports" ? (can(user,"reports.view") ? <Reports/> : <p>You do not have permission to access this area. Contact an administrator.</p>) : view === "businesses" ? (can(user,"businesses.edit") ? <Businesses canPublish={can(user,"businesses.publish")}/> : <p>You do not have permission to access this area. Contact an administrator.</p>) : view === "inquiries" ? (can(user,"inquiries.manage") ? <ContactInbox loadInquiries={loadInquiries} retryInquiryEmail={retryInquiryEmail}/> : <p>You do not have permission to access this area. Contact an administrator.</p>) : view === "members" ? (user.role === "admin" ? <MembersDirectory onInvite={() => setInviteOpen(true)} /> : <p>You do not have permission to access this area. Contact an administrator.</p>) : view === "applications" ? (can(user,"applications.review") ? <Applications canInvite={can(user,"invitations.manage")} key={applicationStatus} initialStatus={applicationStatus}/> : <p>You do not have permission to access this area. Contact an administrator.</p>) : preview ? (preview.adminOnly && user.role !== "admin" ? <p>You do not have permission to access this area. Contact an administrator.</p> : <SectionPreview key={view} section={view as SectionKey} />) : view === "invitations" ? (can(user,"invitations.manage") ? <InvitationsList loadInvitations={loadInvitations} revokeInvitation={revokeInvitation} version={invitationsVersion} onInvite={() => setInviteOpen(true)} /> : <p>Invitation permission is required. Contact an administrator.</p>) : view === "home" ? (isStaff ? <section className={styles.personalWorkspace} aria-label="Your staff workspace"><h2>Your work</h2>{staffItems.map(key=><button key={key} type="button" onClick={()=>selectView(key)}><Icon kind={navInfo(key).icon}/><span><strong>{navInfo(key).title}</strong></span><Icon kind="chevron"/></button>)}<p className={styles.availabilityNote}>Your administrator manages your workspace permissions.</p></section> : <WorkspaceHome admin={user.role === "admin"} onViewChange={selectView} onReviewApplications={() => selectView("applications", "new")} loadInvitations={loadInvitations} loadInquiries={loadInquiries} invitationVersion={invitationsVersion}/>) : view === "account" ? <div className={styles.settings}>
          <p className={styles.settingsIntro}>Manage your personal information and access to WisConnect.</p>
          <section id="account-information" className={styles.accountSection} aria-labelledby="account-information-title">
            <h2 id="account-information-title">Account information</h2>
            <MemberProfile onSaved={member => onProfileSaved(member.name)}/>
          </section>
          <section id="account-access" className={styles.accountSection} aria-labelledby="account-access-title">
            <h2 id="account-access-title">Account access</h2>
            <p>Your access is managed by the cooperative. Use password recovery to choose a new password; contact your administrator for permission changes.</p>
            <Link className={styles.textButton} href="/reset-password">Reset your password</Link>
            <dl className={styles.accessDetails}><div><dt>Account type</dt><dd>{role}</dd></div><div><dt>Membership access</dt><dd>Invitation-only</dd></div></dl>
            <button className={styles.secondaryAction} type="button" disabled={busy} onClick={onSignOut}><Icon kind="logout" />{busy ? "Signing out…" : "Sign out"}</button>
          </section>
          <section id="account-sessions" className={styles.accountSection} aria-labelledby="account-sessions-title">
            <h2 id="account-sessions-title">Session security</h2>
            <AccountSessions/>
          </section>
          <section id="account-support" className={styles.accountSection} aria-labelledby="account-support-title">
            <h2 id="account-support-title">Support</h2>
            <p>Find help with your account and cooperative membership.</p>
            <button className={styles.secondaryAction} type="button" onClick={() => selectView("help")}><Icon kind="help" />Get support</button>
          </section>
        </div> : <section className={`${styles.card} ${styles.help}`} aria-labelledby="help-title">
          <h2 id="help-title">Member access & support</h2>
          <h3>Need help with your account?</h3><p>You can update your profile in Settings and recover your password from the sign-in page. Contact your administrator for sign-in email changes.</p>
          <h3>Looking for cooperative information?</h3><p>The public website introduces the cooperative, its visionaries, and member enterprises.</p>
          <Link className={styles.textButton} href="/">Visit the WisConnect website <Icon kind="arrow" /></Link>
          <h3>What’s available right now?</h3><p>Your account details and sign-in access are connected. Cooperative updates, business management, and marketplace tools are not connected yet.</p>
        </section>}
        <p className={styles.localNote}>WisConnect Holding Cooperative</p>
      </div>
    </main>
    {sidebarCollapsed && navTooltip && typeof document !== "undefined" ? createPortal(<div className={styles.navTooltip} role="tooltip" style={{top: navTooltip.top, left: navTooltip.left}}>{navTooltip.label}</div>, document.body) : null}
    {searchOpen && <WorkspaceSearch pages={[
      {key: "home", title: "Overview", icon: "home"},
      ...(user.role === "admin" ? [...adminCoreItems, "invitations" as const, ...adminDevelopmentItems] : isStaff ? staffItems : memberItems).map(key => ({key, title: navInfo(key).title, icon: navInfo(key).icon})),
      {key: "account", title: "Account settings", icon: "settings"}, {key: "help", title: "Help & support", icon: "help"},
    ]} onClose={() => setSearchOpen(false)} onSelect={selectView}/>}
    {inviteOpen && can(user,"invitations.manage") && <InviteDialog sendInvitation={sendInvitation} onSent={() => setInvitationsVersion(value => value + 1)} onClose={() => setInviteOpen(false)} />}
  </div>;
}

export function DashboardGate({ error, onRetry }: { error: string; onRetry: () => void }) {
  return <div className={`${madefor.className} ${madeforDisplay.variable} ${styles.dashboard}`} data-workspace-style="wix" data-workspace-gate="true">
    <header className={styles.workspaceHeader} aria-label="Workspace context"><Link className={styles.headerBrand} href="/"><img src={assetPath("logo-nav.webp")} alt="WisConnect" width="120" height="40"/></Link><span className={styles.gateContext}>Member workspace</span></header>
    <aside className={styles.sidebar} aria-hidden="true"><div className={styles.gateNavigation}>{[0,1,2,3,4,5].map(item => <span key={item}/>)}</div></aside>
    <main className={styles.workspace}><div className={styles.gateContent}><DataState state={error ? "error" : "loading"} title={error ? "Could not load your workspace" : "Loading your workspace…"} description={error || undefined}>{error && <button className={styles.secondaryAction} type="button" onClick={onRetry}>Try again</button>}</DataState></div></main>
  </div>;
}
