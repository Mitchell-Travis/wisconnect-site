'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { accountRequest } from '../account-api';
import { newRequestId } from '../local-api';
import { CatalogActions } from './catalog-controls';
import DataState from './data-state';
import Icon from './workspace-icon';
import styles from './dashboard.module.css';
import inbox from './contact-inbox.module.css';
import catalog from './catalog.module.css';

export type Inquiry = {id:number;name:string;email:string;topic:string;message:string;created_at:string;email_status:'pending'|'failed'|'sent'|'dashboard';email_mode:string;email_sent_at:string|null;status:'open'|'in_progress'|'closed';assignee_id:number|null;assignee_name:string|null;follow_up_on:string|null;version:number;updated_at:string;is_read?:boolean};
export type InquiryPage = {items:Inquiry[];next_cursor:number|null;total?:number;today?:string};
type History = {items:{id:number;actor_name:string;summary:string;note:string;created_at:string}[];next_cursor:number|null};
const labels={open:'Open',in_progress:'In progress',closed:'Closed'};
const folders={active:'Inbox',all:'All messages',unread:'Unread',mine:'Assigned to me',unassigned:'Unassigned',open:'Open',in_progress:'In progress',closed:'Closed'};
const messageFilters=[
  {key:'assignment',label:'Assignment',options:[['all','All team members'],['mine','Assigned to me'],['unassigned','Unassigned']]},
  {key:'due',label:'Follow-up date',options:[['all','All dates'],['due','Due today or earlier'],['overdue','Overdue'],['unscheduled','No follow-up date']]},
  {key:'delivery',label:'Notification delivery',options:[['all','All notifications'],['failed','Failed'],['pending','Pending'],['sent','Sent']]},
] as const;
const delivery=(row:Inquiry)=>row.email_status==='dashboard'?'Saved in dashboard only':row.email_status==='sent'?(row.email_mode==='local'?'Captured in local test inbox':'Notification sent'):row.email_status==='failed'?'Notification failed':'Notification pending';
const initials=(name:string)=>name.trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase();
const received=(date:string)=>new Date(date).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});

export default function ContactInbox({request=accountRequest}:{request?:typeof accountRequest;loadInquiries?:(signal:AbortSignal,before?:number)=>Promise<InquiryPage>;retryInquiryEmail?:(id:number)=>Promise<Inquiry>}) {
  const [data,setData]=useState<InquiryPage|null>(null),[loading,setLoading]=useState(true),[more,setMore]=useState(false),[error,setError]=useState('');
  const [query,setQuery]=useState(''),[q,setQ]=useState(''),[folder,setFolder]=useState<keyof typeof folders>('active');
  const [filters,setFilters]=useState({assignment:'all',due:'all',delivery:'all'}),[filterDraft,setFilterDraft]=useState(filters);
  const [attempt,setAttempt]=useState(0),[selected,setSelected]=useState<number|null>(null),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false);
  const [navigation,setNavigation]=useState<{run:()=>void}|null>(null);
  const active=useRef<AbortController|null>(null),loadingMore=useRef(false),lastParams=useRef('');
  const search=useRef<HTMLInputElement>(null),filterDialog=useRef<HTMLDialogElement>(null),filterTrigger=useRef<HTMLButtonElement>(null),discardDialog=useRef<HTMLDialogElement>(null),list=useRef<HTMLUListElement>(null);
  const status=['active','open','in_progress','closed'].includes(folder)?folder:'all';
  const params=new URLSearchParams({q,status,...filters,assignment:folder==='mine'?'mine':folder==='unassigned'?'unassigned':filters.assignment,read:folder==='unread'?'unread':'all'}).toString();
  const filterCount=Object.values(filters).filter(value=>value!=='all').length;
  useEffect(()=>{const timer=setTimeout(()=>setQ(query.trim()),300);return()=>clearTimeout(timer);},[query]);
  useEffect(()=>{
    const controller=new AbortController();active.current=controller;loadingMore.current=false;setLoading(true);setError('');setMore(false);
    if(lastParams.current!==params)setData(null);lastParams.current=params;
    request(`/contact-inquiries?${params}`,'GET',undefined,controller.signal).then(value=>{if(!controller.signal.aborted)setData(value);}).catch(err=>{if(!controller.signal.aborted)setError(err instanceof Error?err.message:'Could not load messages.');}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
  },[params,attempt,request]);
  useEffect(()=>{if(navigation)discardDialog.current?.showModal();},[navigation]);
  const updateRow=useCallback((value:Partial<Inquiry>&{id:number})=>setData(old=>old?{...old,items:old.items.map(row=>row.id===value.id?{...row,...value}:row)}:old),[]);
  const refreshAfterChange=useCallback(()=>setAttempt(value=>value+1),[]);
  function navigate(run:()=>void){if(busy)return;if(dirty)setNavigation({run});else run();}
  function openMessage(id:number){if(id!==selected)navigate(()=>{setDirty(false);setSelected(id);});}
  function closeMessage(){const previous=selected;navigate(()=>{setDirty(false);setSelected(null);requestAnimationFrame(()=>(list.current?.querySelector<HTMLButtonElement>(`[data-inquiry="${previous}"]`)??search.current)?.focus());});}
  function resetFilters(){setFolder('active');setFilters({assignment:'all',due:'all',delivery:'all'});setQuery('');setQ('');search.current?.focus();}
  async function loadMore(){
    const controller=active.current;if(!controller||!data?.next_cursor||loadingMore.current||loading)return;
    loadingMore.current=true;setMore(true);setError('');
    try{const next:InquiryPage=await request(`/contact-inquiries?${params}&before=${data.next_cursor}`,'GET',undefined,controller.signal);if(!controller.signal.aborted)setData(old=>({...next,items:[...(old?.items??[]),...next.items]}));}
    catch(err){if(!controller.signal.aborted)setError(err instanceof Error?err.message:'Could not load older messages.');}
    finally{if(!controller.signal.aborted){loadingMore.current=false;setMore(false);}}
  }
  return <section className={inbox.shell} data-reading={selected!==null} aria-label="Contact inbox">
    <header className={inbox.heading}><div><h1>Inbox</h1><span>Contact inquiries</span></div><p>Messages from your website, all in one place.</p></header>
    <div className={inbox.workspace}>
      <aside className={inbox.messages} aria-label="Message list">
        <div className={inbox.listTools}>
          <div className={inbox.folderBar}><label><span className={styles.visuallyHidden}>Message folder</span><select value={folder} onChange={event=>setFolder(event.target.value as keyof typeof folders)}>{Object.entries(folders).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><button type="button" className={inbox.iconButton} disabled={loading||more} aria-label="Refresh inbox" onClick={()=>setAttempt(n=>n+1)}><Icon kind="rotate" size={17}/></button><button ref={filterTrigger} type="button" className={`${catalog.filterButton} ${inbox.filterTrigger}`} aria-label={`Filter messages${filterCount?`, ${filterCount} active`:''}`} aria-haspopup="dialog" onClick={()=>{setFilterDraft(filters);filterDialog.current?.showModal();}}><Icon kind="filter" size={16}/><span>Filter</span>{filterCount>0&&<span className={catalog.filterCount}>{filterCount}</span>}</button></div>
          <form role="search" aria-label="Search inbox" className={inbox.search} onSubmit={event=>{event.preventDefault();setQ(query.trim());}}><Icon kind="search" size={16}/><label className={styles.visuallyHidden} htmlFor="inbox-search">Search messages</label><input id="inbox-search" ref={search} type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search messages" maxLength={100}/>{query&&<button type="button" aria-label="Clear message search" onClick={()=>{setQuery('');setQ('');search.current?.focus();}}><Icon kind="close" size={14}/></button>}</form>
          {(filterCount>0||q)&&<button type="button" className={inbox.clearFilters} onClick={resetFilters}>Clear filters</button>}
        </div>
        <div className={inbox.listContent} aria-busy={loading||more}>
          {loading&&!data?<DataState state="loading" title="Loading messages…"/>:<>
            {loading&&<div className={inbox.refreshing} role="status"><span className={styles.spinner}/>Updating inbox…</div>}
            {error&&<div className={inbox.listError} role="alert"><p>{error}</p><button className={styles.textButton} onClick={()=>setAttempt(n=>n+1)}>Try again</button></div>}
            {data?.items.length?<ul ref={list} className={inbox.messageList}>{data.items.map(row=><li key={row.id}><button type="button" data-inquiry={row.id} data-unread={!row.is_read} aria-current={selected===row.id?'true':undefined} aria-label={`Open message from ${row.name}${!row.is_read?', unread':''}`} disabled={busy||loading} onClick={()=>openMessage(row.id)}>
              <span className={inbox.avatar} aria-hidden="true">{initials(row.name)}</span><span className={inbox.preview}><span className={inbox.sender}><strong>{row.name}</strong><time dateTime={row.created_at}>{new Date(row.created_at).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</time></span><span className={inbox.topic}>{row.topic}</span><span className={inbox.excerpt}>{row.message.replace(/\s+/g,' ')}</span><span className={inbox.rowMeta}>{labels[row.status]}{row.assignee_name?` · ${row.assignee_name}`:''}{row.status!=='closed'&&row.follow_up_on&&data.today&&row.follow_up_on<=data.today&&<em>{row.follow_up_on<data.today?'Overdue':'Due today'}</em>}</span></span>{!row.is_read&&<span className={inbox.unreadDot} aria-hidden="true"/>}
            </button></li>)}</ul>:!error&&<div className={inbox.emptyList}><Icon kind="email" size={28}/><h2>{q||filterCount||folder!=='active'?'No matching messages':'Your inbox is clear'}</h2><p>{q||filterCount||folder!=='active'?'Try another search or change your filters.':'New contact form messages will appear here.'}</p>{(q||filterCount||folder!=='active')&&<button className={styles.textButton} onClick={resetFilters}>Reset filters</button>}</div>}
            {data&&<footer className={inbox.listFooter}><p>{data.items.length} of {data.total??data.items.length} messages</p>{data.next_cursor&&<button type="button" className={styles.textButton} disabled={more||loading} onClick={()=>void loadMore()}>{more?'Loading…':'Load older messages'}</button>}</footer>}
          </>}
        </div>
      </aside>
      <div className={inbox.readingPane}>{selected!==null?<InquiryReader key={selected} id={selected} request={request} onClose={closeMessage} onUpdate={updateRow} onChange={refreshAfterChange} onDirty={setDirty} onBusy={setBusy}/>:<div className={inbox.welcome}><span className={inbox.welcomeIcon}><Icon kind="message" size={32}/></span><h2>A place for every conversation.</h2><p>Choose a message to read, reply by email, or plan the next step with your team.</p><div><span><Icon kind="email" size={17}/>Website messages</span><span><Icon kind="people" size={17}/>Shared follow-up</span><span><Icon kind="shield" size={17}/>Private team notes</span></div></div>}</div>
    </div>
    <dialog ref={filterDialog} className={`${catalog.filterDialog} ${inbox.filterDrawer}`} aria-labelledby="inbox-filters-title" onClose={()=>filterTrigger.current?.focus({preventScroll:true})} onClick={event=>{if(event.target===event.currentTarget){const rect=event.currentTarget.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)event.currentTarget.close();}}}>
      <header className={catalog.filterHeading}><h2 id="inbox-filters-title">Filter messages</h2><button type="button" aria-label="Close message filters" onClick={()=>filterDialog.current?.close()}><Icon kind="close" size={16}/></button></header>
      <div className={catalog.filterBody}>{messageFilters.map((filter,index)=><details key={filter.key} className={catalog.filterSection} open={index===0}><summary><span className={inbox.filterSummary}>{filter.label}<small>{filter.options.find(([value])=>value===filterDraft[filter.key])?.[1]}</small></span><Icon kind="chevron" size={16}/></summary><fieldset><legend className={styles.visuallyHidden}>{filter.label}</legend>{filter.options.map(([value,label])=><label key={value}><input type="radio" name={`inbox-filter-${filter.key}`} value={value} checked={filterDraft[filter.key]===value} onChange={()=>setFilterDraft(old=>({...old,[filter.key]:value}))}/><span>{label}</span></label>)}</fieldset></details>)}</div>
      <div className={catalog.filterFooter}><button type="button" disabled={Object.values(filterDraft).every(value=>value==='all')} onClick={()=>setFilterDraft({assignment:'all',due:'all',delivery:'all'})}>Clear all</button><button type="button" className={catalog.applyFilter} onClick={()=>{setFilters(filterDraft);if(folder==='mine'||folder==='unassigned')setFolder('active');filterDialog.current?.close();}}>Apply filters</button></div>
    </dialog>
    <dialog ref={discardDialog} className={inbox.discardDialog} aria-labelledby="inbox-discard-title" onCancel={()=>setNavigation(null)}><h2 id="inbox-discard-title">Leave this message?</h2><p>You have unsaved follow-up changes. Save them first, or discard them to continue.</p><div><button autoFocus className={styles.secondaryAction} onClick={()=>{discardDialog.current?.close();setNavigation(null);}}>Keep editing</button><button className={styles.primaryAction} onClick={()=>{discardDialog.current?.close();navigation?.run();setNavigation(null);}}>Discard changes</button></div></dialog>
  </section>;
}

function InquiryReader({id,request,onClose,onUpdate,onChange,onDirty,onBusy}:{id:number;request:typeof accountRequest;onClose:()=>void;onUpdate:(value:Partial<Inquiry>&{id:number})=>void;onChange:()=>void;onDirty:(dirty:boolean)=>void;onBusy:(busy:boolean)=>void}) {
  const [row,setRow]=useState<Inquiry|null>(null),[people,setPeople]=useState<{id:number;name:string}[]>([]),[history,setHistory]=useState<History>({items:[],next_cursor:null});
  const [status,setStatus]=useState<Inquiry['status']>('open'),[owner,setOwner]=useState(''),[date,setDate]=useState(''),[note,setNote]=useState('');
  const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[historyError,setHistoryError]=useState(''),[readError,setReadError]=useState(''),[notice,setNotice]=useState(''),[attempt,setAttempt]=useState(0);
  const [confirm,setConfirm]=useState<'close'|'reload'|null>(null);
  const cancel=useRef<HTMLButtonElement>(null),heading=useRef<HTMLHeadingElement>(null),pending=useRef(false),retry=useRef<{signature:string;body:object}|null>(null);
  function hydrate(value:Inquiry){setRow(value);setStatus(value.status);setOwner(value.assignee_id===null?'':String(value.assignee_id));setDate(value.follow_up_on??'');setNote('');retry.current=null;onUpdate(value);}
  useEffect(()=>{
    const controller=new AbortController();setLoading(true);setError('');
    Promise.all([request(`/contact-inquiries/${id}`,'GET',undefined,controller.signal),request('/contact-inquiries/assignees','GET',undefined,controller.signal),request(`/contact-inquiries/${id}/activity`,'GET',undefined,controller.signal)])
      .then(async([value,owners,events])=>{
        if(controller.signal.aborted)return;hydrate(value);setPeople(owners);setHistory(events);setLoading(false);requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));
        if(!value.is_read){try{const result=await request(`/contact-inquiries/${id}/read`,'PUT',{is_read:true},controller.signal);if(!controller.signal.aborted){setRow(old=>old?{...old,is_read:result.is_read}:old);onUpdate(result);onChange();}}catch(err){if(!controller.signal.aborted)setReadError(err instanceof Error?err.message:'Could not mark as read.');}}
      }).catch(err=>{if(!controller.signal.aborted)setError(err instanceof Error?err.message:'Could not load message.');}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
    // Hydration follows the message identity, not editable field values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[id,attempt,request,onUpdate,onChange]);
  const dirty=Boolean(row&&(status!==row.status||owner!==String(row.assignee_id??'')||date!==(row.follow_up_on??'')||note));
  useEffect(()=>{onDirty(dirty);},[dirty,onDirty]);
  useEffect(()=>{if(confirm)cancel.current?.focus();},[confirm]);
  useEffect(()=>{if(!dirty)return;const warn=(event:BeforeUnloadEvent)=>event.preventDefault();window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
  async function activity(more=false){setHistoryError('');try{const result=await request(`/contact-inquiries/${id}/activity${more&&history.next_cursor?`?before=${history.next_cursor}`:''}`);setHistory(old=>more?{...result,items:[...old.items,...result.items]}:result);}catch(err){setHistoryError(err instanceof Error?err.message:'Could not load activity.');}}
  async function act(kind:'save'|'reload'|'retry-email'|'history'|'read'){
    if(pending.current||!row)return;pending.current=true;setBusy(true);onBusy(true);setError('');setNotice('');
    try{
      if(kind==='save'){
        const values={version:row.version,status,assignee_id:owner?Number(owner):null,follow_up_on:date||null,note},signature=JSON.stringify(values);
        if(retry.current?.signature!==signature)retry.current={signature,body:{...values,request_id:newRequestId()}};
        hydrate(await request(`/contact-inquiries/${id}`,'PATCH',retry.current.body));onChange();setConfirm(null);setNotice('Follow-up saved. No reply was sent.');await activity();
      }else if(kind==='reload'){hydrate(await request(`/contact-inquiries/${id}`));setConfirm(null);setNotice('Saved follow-up reloaded.');await activity();}
      else if(kind==='history')await activity(Boolean(history.next_cursor));
      else if(kind==='read'){const result=await request(`/contact-inquiries/${id}/read`,'PUT',{is_read:!row.is_read});setRow(old=>old?{...old,is_read:result.is_read}:old);onUpdate(result);onChange();setReadError('');setNotice(result.is_read?'Marked as read.':'Marked as unread.');}
      else{const result:Inquiry=await request(`/contact-inquiries/${id}/retry-email`,'POST',{});const update={id:row.id,email_status:result.email_status,email_mode:result.email_mode,email_sent_at:result.email_sent_at};setRow(old=>old?{...old,...update}:old);onUpdate(update);onChange();setNotice(delivery(result)+'. Follow-up status is unchanged.');}
    }catch(err){setError(err instanceof Error?err.message:'Could not complete this action.');}finally{pending.current=false;setBusy(false);onBusy(false);}
  }
  if(loading)return <DataState state="loading" title="Opening message…"/>;
  if(!row)return <DataState state="error" title="Could not open message" description={error}><button className={styles.secondaryAction} onClick={()=>setAttempt(n=>n+1)}>Try again</button><button className={styles.textButton} onClick={onClose}>Back to inbox</button></DataState>;
  return <section className={inbox.reader} aria-label="Message details">
    <header className={inbox.readerHeading}><button type="button" className={inbox.iconButton} aria-label="Back to inbox" onClick={onClose} disabled={busy}><Icon kind="arrowLeft" size={19}/></button><span className={inbox.avatar} aria-hidden="true">{initials(row.name)}</span><div><h2 ref={heading} tabIndex={-1}>{row.name}</h2><a href={`mailto:${row.email}`}>{row.email}</a></div><CatalogActions name="this message" disabled={busy} actions={[{label:row.is_read?'Mark as unread':'Mark as read',onSelect:()=>void act('read')}]}/></header>
    <div className={inbox.readerScroll}>
      {confirm&&<div className={inbox.confirmation} role="alert"><p>{confirm==='close'?'Close this inquiry? You can reopen it later. This does not send a reply.':'Discard unsaved changes and reload the saved follow-up?'}</p><div><button ref={cancel} disabled={busy} className={styles.secondaryAction} onClick={()=>setConfirm(null)}>Keep editing</button><button disabled={busy} className={styles.primaryAction} onClick={()=>void act(confirm==='close'?'save':'reload')}>{confirm==='close'?'Confirm close':'Discard and reload'}</button></div></div>}
      {readError&&<p role="alert" className={inbox.notice}>{readError}<button className={styles.textButton} disabled={busy} onClick={()=>void act('read')}>Retry read status</button></p>}
      <div className={inbox.messageLayout}>
        <div className={inbox.conversation}>
          <div className={inbox.received}><Icon kind="globe" size={14}/><span>Contact form</span><time dateTime={row.created_at}>{received(row.created_at)}</time></div>
          <article className={inbox.messageCard} aria-label="Original message"><h3>{row.topic}</h3><p>{row.message}</p><footer>From {row.name}</footer></article>
          <div className={inbox.reply}><a className={styles.primaryAction} href={`mailto:${row.email}?subject=${encodeURIComponent('Re: WisConnect — '+row.topic)}`}><Icon kind="email" size={16}/>Reply by email</a><p>Opens your email app. Replies are not tracked here.</p></div>
          <section className={inbox.activity} aria-label="Message activity"><h3>Activity &amp; team notes</h3><ol>{history.items.map(event=><li key={event.id}><span className={inbox.eventDot}/><div><strong>{event.summary}</strong>{event.note&&<p>{event.note}</p>}<small>{event.actor_name} · {received(event.created_at)}</small></div></li>)}</ol>{historyError&&<p role="alert">{historyError}</p>}<button className={styles.textButton} disabled={busy} onClick={()=>void act('history')}>{history.next_cursor?'Load older activity':'Refresh activity'}</button></section>
        </div>
        <aside className={inbox.contactDetails} aria-label="Contact and follow-up">
          <div className={inbox.contactHeading}><h3>Contact details</h3><span>Inquiry #{row.id}</span></div><dl><dt>Name</dt><dd>{row.name}</dd><dt>Email</dt><dd><a href={`mailto:${row.email}`}>{row.email}</a></dd></dl>
          <form aria-label="Inquiry follow-up" onSubmit={event=>{event.preventDefault();if(status==='closed'&&row.status!=='closed')setConfirm('close');else void act('save');}}>
            <h3>Follow-up</h3><fieldset disabled={busy}><legend className={styles.visuallyHidden}>Follow-up details</legend><label>Status<select value={status} onChange={event=>setStatus(event.target.value as Inquiry['status'])}>{Object.entries(labels).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label><label>Assigned to<select value={owner} onChange={event=>setOwner(event.target.value)}><option value="">Unassigned</option>{owner&&!people.some(person=>String(person.id)===owner)&&<option value={owner}>{row.assignee_name||'Previous assignee'} (unavailable)</option>}{people.map(person=><option key={person.id} value={person.id}>{person.name}</option>)}</select></label><label>Follow-up date<input type="date" value={date} onChange={event=>setDate(event.target.value)}/><small>Dates use UTC. Closed inquiries are excluded from due counts.</small></label><label>Private note<textarea rows={4} maxLength={2000} placeholder="Add a note for your team…" value={note} onChange={event=>setNote(event.target.value)}/><small>Visible only to your team with inbox access.</small></label></fieldset>
            {error&&<div className={inbox.saveError} role="alert"><p>{error}</p><button type="button" className={styles.textButton} disabled={busy} onClick={()=>dirty?setConfirm('reload'):void act('reload')}>Reload saved follow-up</button><small>Your edits are kept until you leave or reload.</small></div>}
            <button className={styles.primaryAction} disabled={busy||!dirty}>{busy?'Working…':'Save follow-up'}</button><p className={inbox.notice} role="status">{notice}</p>
          </form>
          <details className={inbox.notification}><summary>Notification delivery</summary><p>{delivery(row)}</p><p>A notification does not mean this message has been answered.</p>{(row.email_status==='failed'||row.email_status==='pending')&&<button disabled={busy} className={styles.textButton} onClick={()=>void act('retry-email')}>Retry notification</button>}</details>
        </aside>
      </div>
    </div>
  </section>;
}
