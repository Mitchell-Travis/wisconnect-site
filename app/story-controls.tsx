'use client';

import {useRef, type PointerEvent} from 'react';
import styles from './story-controls.module.css';

type StoryControlsProps = {
  onStep: (direction: number) => void;
  onHold?: (held: boolean) => void;
};

export function StoryControls({onStep,onHold}:StoryControlsProps){
  const press=useRef<{x:number;y:number;time:number}|null>(null);
  const skipClick=useRef(false);

  function start(event:PointerEvent<HTMLDivElement>){
    if(!event.isPrimary||event.button!==0)return;
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
    press.current={x:event.clientX,y:event.clientY,time:event.timeStamp};
    skipClick.current=false;
    onHold?.(true);
  }

  function finish(event:PointerEvent<HTMLDivElement>){
    const origin=press.current;
    if(!event.isPrimary||!origin)return;
    press.current=null;
    onHold?.(false);
    const dx=event.clientX-origin.x;
    const dy=event.clientY-origin.y;
    // A swipe or a hold can also generate a click when the pointer lifts.
    skipClick.current=event.type==='pointercancel'||event.timeStamp-origin.time>=350||Math.hypot(dx,dy)>10;
    if(event.type==='pointerup'&&Math.abs(dx)>50&&Math.abs(dy)<40)onStep(dx<0?1:-1);
  }

  return <div className={styles.controls} onPointerDown={start} onPointerUp={finish} onPointerCancel={finish}
    onClickCapture={event=>{if(event.detail>0&&skipClick.current)event.stopPropagation();}}
    onKeyDown={event=>{
      if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
      event.preventDefault();
      onStep(event.key==='ArrowLeft'?-1:1);
    }}>
    <button type="button" aria-label="Previous story" onClick={()=>onStep(-1)}/>
    <button type="button" aria-label="Next story" onClick={()=>onStep(1)}/>
  </div>;
}
