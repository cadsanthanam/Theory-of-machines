import {createContext,useContext,useState} from 'react';
import type {ReactNode,Dispatch,SetStateAction} from 'react';
const FocusContext=createContext<{focused:boolean;setFocused:Dispatch<SetStateAction<boolean>>}>({focused:false,setFocused:()=>{}});
export function FocusModeProvider({children}:{children:ReactNode}){const [focused,setFocused]=useState(false);return <FocusContext.Provider value={{focused,setFocused}}>{children}</FocusContext.Provider>;}
export const useFocusMode=()=>useContext(FocusContext);
