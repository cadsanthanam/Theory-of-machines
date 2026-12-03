import { HashRouter, Link, Route, Routes } from 'react-router-dom';
import { courseCatalogue } from '../course-catalogue';
import { topicRegistry } from '../topic-registry';
import type { BuildInfo } from './build-info';

export function App({build}:{build:BuildInfo}){
  return <HashRouter>
    <header><strong>Theory of Machines</strong><span>Virtual laboratory</span></header>
    <main id="main">
      <Routes>
        <Route path="/" element={<>
          <h1>Platform bootstrap</h1>
          <p>Development foundation — no production lessons released.</p>
          <dl><dt>Provisional topics</dt><dd data-testid="catalogue-count">{courseCatalogue.length}</dd>
            <dt>Eligible learning modules in this build</dt><dd data-testid="registry-count">{topicRegistry.length}</dd>
            <dt>Build identity</dt><dd><code data-testid="build-id">{build.buildId}</code></dd></dl>
          <p>The existing M03 development preview is preserved separately.</p>
        </>}/>
        <Route path="*" element={<><h1>Page not found</h1><p>This route is not available in the platform bootstrap.</p><Link to="/">Return to platform home</Link></>}/>
      </Routes>
    </main>
    <footer>Development build · Not a qualified teaching release</footer>
  </HashRouter>;
}
