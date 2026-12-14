// Display pacing only; never evaluate or interpolate a scientific pose here.
export const DISPLAY_HALF_SWEEP_MS=3200;
export const DISPLAY_FULL_SWEEP_MS=2*DISPLAY_HALF_SWEEP_MS;
export function displayCursorAt(origin:number,b:number,elapsedMs:number):number{
  if(!Number.isFinite(b)||b<=0||!Number.isFinite(origin)||Math.abs(origin)>b||
    !Number.isFinite(elapsedMs)||elapsedMs<0||elapsedMs>Number.MAX_SAFE_INTEGER)throw RangeError('Invalid display-clock input');
  if(elapsedMs===0)return origin;
  const remainder=elapsedMs%DISPLAY_FULL_SWEEP_MS;
  // Preserve the closed upper endpoint when reached exactly, then wrap on the
  // next positive advance. Overshoot is retained; this is not physical periodicity.
  if(remainder===0)return origin===-b?b:origin;
  const next=origin+b*(remainder/DISPLAY_HALF_SWEEP_MS);
  return Math.max(-b,Math.min(b,next>b?next-2*b:next));
}
