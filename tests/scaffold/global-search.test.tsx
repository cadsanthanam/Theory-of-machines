// @vitest-environment jsdom
// Global Search returns focus to the control that opened it (master U6, U10), on every way of closing, and takes no focus when a
// chosen result leads to another page. jsdom, like Safari, does not focus a button that is clicked, so the first test below fails
// when Search remembers document.activeElement in place of the button.
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,screen} from '@testing-library/react';
import {useEffect,useRef,useState} from 'react';
import {MemoryRouter,useLocation} from 'react-router-dom';

vi.mock('../../src/topic-registry',()=>({topicRegistry:[],loadKinematics:null}));
const {GlobalSearch}=await import('../../src/app/GlobalSearch');

// jsdom has no modal dialog. As in a browser, the close event comes in a later task than close() itself.
const proto=HTMLDialogElement.prototype as unknown as {showModal:(()=>void)|undefined;close:(()=>void)|undefined};
const own={showModal:proto.showModal,close:proto.close};
beforeEach(()=>{
  vi.useFakeTimers();
  proto.showModal=function(this:HTMLDialogElement){this.setAttribute('open','');};
  proto.close=function(this:HTMLDialogElement){if(!this.hasAttribute('open'))return;this.removeAttribute('open');setTimeout(()=>this.dispatchEvent(new Event('close')),0);};
});
afterEach(()=>{cleanup();vi.useRealTimers();proto.showModal=own.showModal;proto.close=own.close;});

// The part of the shell that matters here: on a new page, focus goes to the main region (ScaffoldShell does the same).
function Page(){
  const location=useLocation(),main=useRef<HTMLElement>(null),first=useRef(true),[other,setOther]=useState(true);
  useEffect(()=>{if(first.current){first.current=false;return;}main.current?.focus();},[location.pathname]);
  return <><header><GlobalSearch mode="preview"/>{other?<button>Other control</button>:null}<button onClick={()=>setOther(false)}>Remove other</button></header>
    <main ref={main} tabIndex={-1} data-path={location.pathname}>Page</main></>;
}
const show=(path='/lab/M01/intro')=>render(<MemoryRouter initialEntries={[path]}><Page/></MemoryRouter>);
const trigger=()=>screen.getByRole('button',{name:'Search topics'});
const dialog=()=>document.querySelector('dialog.search-dialog') as HTMLDialogElement;
const box=()=>dialog().querySelector('input') as HTMLInputElement;
const settle=()=>act(()=>{vi.runAllTimers();});
const ctrlK=()=>act(()=>{window.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true}));});
// Escape closes a modal dialog natively; the browser calls the same close steps as close().
const escape=()=>{act(()=>dialog().close());settle();};

it('a click on the Search button that does not focus it (Safari) still returns focus to the button on Escape',()=>{
  show();
  expect(document.activeElement).toBe(document.body);
  fireEvent.click(trigger());
  expect(dialog().open).toBe(true);expect(document.activeElement).toBe(box());
  escape();
  expect(dialog().open).toBe(false);expect(document.activeElement).toBe(trigger());
});

it('the close button returns focus to the Search button',()=>{
  show();
  fireEvent.click(trigger());
  fireEvent.click(screen.getByRole('button',{name:'Close search',hidden:true}));settle();
  expect(dialog().open).toBe(false);expect(document.activeElement).toBe(trigger());
});

it('Ctrl K returns focus to the control that had it, or to the Search button when none had',()=>{
  show();
  const other=screen.getByRole('button',{name:'Other control'});
  other.focus();ctrlK();
  expect(dialog().open).toBe(true);
  escape();
  expect(document.activeElement).toBe(other);
  other.blur();expect(document.activeElement).toBe(document.body);
  ctrlK();escape();
  expect(document.activeElement).toBe(trigger());
});

it('when the control that opened Search has gone, focus returns to the Search button',()=>{
  show();
  const other=screen.getByRole('button',{name:'Other control'});
  other.focus();ctrlK();
  fireEvent.click(screen.getByRole('button',{name:'Remove other',hidden:true}));
  expect(other.isConnected).toBe(false);
  escape();
  expect(document.activeElement).toBe(trigger());
});

it('a chosen result on another page leaves focus on that page; a result for the page already open returns it to the opener',()=>{
  show('/lab/M01/intro');
  const main=document.querySelector('main') as HTMLElement;
  fireEvent.click(trigger());
  fireEvent.change(box(),{target:{value:'G06'}});
  fireEvent.keyDown(box(),{key:'Enter'});settle();
  expect(main.dataset.path).toBe('/lab/G06/intro');
  expect(dialog().open).toBe(false);expect(document.activeElement).toBe(main);
  // the same result again: the page does not change, so nothing else takes focus and it goes back to the button
  fireEvent.click(trigger());
  fireEvent.change(box(),{target:{value:'G06'}});
  fireEvent.keyDown(box(),{key:'Enter'});settle();
  expect(main.dataset.path).toBe('/lab/G06/intro');
  expect(document.activeElement).toBe(trigger());
  // and a later Escape, after a result was chosen, still returns focus
  fireEvent.click(trigger());escape();
  expect(document.activeElement).toBe(trigger());
});
