import {Play,Pause,SkipBack,SkipForward,Undo2,RotateCcw} from 'lucide-react';
import {Button} from './Button';
export function Playback({playing,invalid,playUnavailable=false,coordinateUnavailable=false,canUndo,onPlay,onBack,onForward,onUndo,onReset}:{playing:boolean;invalid:boolean;playUnavailable?:boolean;coordinateUnavailable?:boolean;canUndo:boolean;onPlay:()=>void;onBack:()=>void;onForward:()=>void;onUndo:()=>void;onReset:()=>void}){
 return <div className="flex flex-wrap items-center gap-2 pt-3" aria-label="Playback controls">
  <Button tone="primary" disabled={invalid||playUnavailable} onClick={onPlay}>{playing?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}{playing?'Pause':'Play'}</Button>
  <Button disabled={invalid||coordinateUnavailable} onClick={onBack}><SkipBack size={16} aria-hidden="true"/>Step −</Button><Button disabled={invalid||coordinateUnavailable} onClick={onForward}><SkipForward size={16} aria-hidden="true"/>Step +</Button>
  <Button disabled={!canUndo} onClick={onUndo}><Undo2 size={16} aria-hidden="true"/>Undo</Button><Button onClick={onReset}><RotateCcw size={16} aria-hidden="true"/>Reset</Button>
 </div>;
}
