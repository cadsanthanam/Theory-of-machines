import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './shared/design.css';
import './app/bootstrap.css';
import './shared/theme.css';
const root=document.getElementById('root');
if(!root)throw new Error('Missing application root');
createRoot(root).render(<StrictMode><App build={__TOMM_BUILD_INFO__}/></StrictMode>);
