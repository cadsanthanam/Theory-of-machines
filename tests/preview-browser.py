from pathlib import Path
import json,subprocess,argparse
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser(description='Test isolated TOMM preview in a Chromium document. Does not test hosting or resource loading.')
parser.add_argument('--site',type=Path,default=Path(__file__).parent)
parser.add_argument('--out',type=Path)
args=parser.parse_args();root=args.site.resolve();out=(args.out or root).resolve();out.mkdir(parents=True,exist_ok=True)
def load(page):
    html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="style.css"><script defer src="app.js"></script>','<style>'+ (root/'style.css').read_text()+'</style>')
    page.set_content(html,wait_until='load');page.add_script_tag(content=(root/'app.js').read_text())
report={'mode':'in-memory document with exact local CSS and JS; no origin/HTTPS or resource loading qualification','browser':subprocess.check_output(['chromium','--version'],text=True).strip(),'files':{f:subprocess.check_output(['git','hash-object',str(root/f)],text=True).strip() for f in ('index.html','style.css','app.js')},'layouts':[],'interactions':[],'errors':[]}
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for w,h in [(1536,864),(1280,720),(1024,768),(768,1024),(390,844),(360,800),(320,640)]:
        page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<=600,is_mobile=w<=600)
        page.on('pageerror',lambda err:report['errors'].append(str(err)))
        load(page);page.wait_for_function("document.querySelector('nav a[aria-current=page]') !== null")
        for section in ['intro','concepts','experiment','solve','assessment','summary']:
            (page.locator('#sectionSelect').select_option(section) if w<=600 else page.locator(f'nav a[data-go="{section}"]').click());page.wait_for_selector(f'section[data-section="{section}"]:not([hidden])')
            data=page.evaluate('''()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth,active:document.querySelector('nav a[aria-current]').dataset.go,visible:[...document.querySelectorAll('section[data-section]')].filter(e=>!e.hidden).length,metricsBottom:document.querySelector('.metrics').getBoundingClientRect().bottom,stage:document.querySelector('#scene').getBoundingClientRect().height,playBottom:document.querySelector('#play').getBoundingClientRect().bottom,branchBottom:document.querySelector('#branch').getBoundingClientRect().bottom})''')
            data.update(width=w,height=h,section=section);report['layouts'].append(data)
            if section in ('intro','experiment','solve','assessment') and w in (1536,1280,768,390,320):page.screenshot(path=str(out/f'{w}-{section}.png'),full_page=(section!='experiment'))
            assert data['scroll']<=w and data['body']<=w and data['visible']==1 and data['active']==section, data
        if w>=1200:
            page.locator('#menu').click();assert page.locator('body').evaluate("e=>e.classList.contains('sidebar-collapsed')");page.locator('#menu').click();report['interactions'].append(f'{w}: collapse/expand')
        else:
            page.locator('#menu').click();assert page.locator('#courseDialog').evaluate('e=>e.open');page.keyboard.press('Escape');page.wait_for_function("!document.getElementById('courseDialog').open");assert page.evaluate('document.activeElement.id')=='menu';report['interactions'].append(f'{w}: modal drawer escape/focus return')
        page.close()
    page=browser.new_page(viewport={'width':1280,'height':720});page.on('pageerror',lambda e:report['errors'].append(str(e)))
    load(page);page.locator('nav a[data-go=experiment]').click();page.wait_for_selector('#scene circle');assert page.locator('#class').inner_text()=='Crank-rocker'
    def test(name,fn):
        fn();report['interactions'].append(name)
    def branch():
        a=page.locator('#coords').inner_text();page.locator('#branch').select_option('-1');assert page.locator('#coords').inner_text()!=a;page.locator('#branch').select_option('1');assert page.locator('#coords').inner_text()==a
    test('branch selection and round trip',branch)
    def invalid():
        page.locator('#n0').fill('300');assert 'previous committed' in page.locator('#msg').inner_text();assert page.locator('#play').is_disabled();page.locator('#n0').press('Tab');assert page.locator('#class').inner_text()=='Cannot assemble';assert page.locator('#mu').inner_text()=='Not defined';page.locator('#reset').click();assert page.locator('#n0').input_value()=='55'
    test('edit state, impossible closure and reset',invalid)
    def event():
        page.locator('#preset').select_option('4');page.locator('#angleN').fill('180');page.locator('#angleN').press('Tab');assert page.locator('#mu').inner_text()=='Not defined';assert page.locator('#play').is_disabled();page.locator('#events button').first.click();assert 'Aligned pose' in page.locator('#msg').inner_text();page.locator('#stepB').click();assert 'Both moving' in page.locator('#msg').inner_text()
    test('unreachable angle, exact event and reverse step',event)
    def playback():
        page.locator('#preset').select_option('0');page.locator('#play').click();page.wait_for_timeout(300);assert float(page.locator('#angleN').input_value())>60;page.locator('nav a[data-go="solve"]').click();page.wait_for_selector('section[data-section=solve]:not([hidden])');assert page.locator('#play').inner_text()=='Play';page.evaluate('history.back()');page.wait_for_selector('section[data-section=experiment]:not([hidden])')
    test('elapsed playback, navigation pause and history',playback)
    def theme():
        page.locator('#theme').click();assert page.locator('html').get_attribute('data-theme')=='dark';page.screenshot(path=str(out/'1280-dark-experiment.png'));page.locator('#theme').click();assert page.locator('html').get_attribute('data-theme')=='light'
    test('theme toggle',theme)
    def solve():
        page.locator('nav a[data-go=solve]').click();page.locator('#nextStep').click();assert page.locator('#solution li').count()==1;page.locator('#p2c').fill('45');page.locator('#p2g').fill('5');page.locator('#practice').select_option('double-rocker');page.locator('#checkPractice').click();assert 'Correct' in page.locator('#practiceFeedback').inner_text();page.locator('#openExample').click();page.wait_for_selector('section[data-section=experiment]:not([hidden])');assert page.locator('#n0').input_value()=='50';assert page.locator('#mu').inner_text()=='36.87°'
    test('worked reveal, practice feedback and exact lab case',solve)
    def numeric():
        page.locator('nav a[data-go=solve]').click();page.locator('#checkP4').click();assert 'Correct.' not in page.locator('#p4feedback').inner_text()
        for id,value in [('p4bx','40'),('p4by','45.83'),('p4mu','47.16'),('p4px','30'),('p4py','22.91')]:page.locator('#'+id).fill(value)
        page.locator('#checkP4').click();assert 'Correct.' in page.locator('#p4feedback').inner_text()
        page.locator('#p6angle').fill('90.90');page.locator('#p6full').select_option('no');page.locator('#checkP6').click();assert 'Correct.' in page.locator('#p6feedback').inner_text()
    test('P004 and P006 numeric checks; empty not accepted',numeric)
    def quiz():
        page.locator('nav a[data-go=assessment]').click();page.locator('#checkQuiz').click();assert 'Not answered' in page.locator('#quizFeedback').inner_text();
        for j,v in enumerate(['AB','closure','no','same']):page.locator(f'input[name=q{j}][value={v}]').check()
        page.locator('#checkQuiz').click();assert '4 of 4' in page.locator('#quizFeedback').inner_text();page.locator('#retryQuiz').click();assert page.locator('.assessment-grid input:checked').count()==0
    test('assessment unanswered and correct feedback',quiz)
    page.locator('nav a[data-go=experiment]').click();page.locator('#expandScene').click();assert page.locator('#expandScene').get_attribute('aria-pressed')=='true';page.locator('#expandScene').click();report['interactions'].append('expand/reduce stage');page.locator('#expandPlot').click();assert page.locator('#expandPlot').get_attribute('aria-pressed')=='true';page.locator('#expandPlot').click();report['interactions'].append('expand/reduce plot')
    # layout primitives: no completed topic claim; use the same component with slots in each CSS mode.
    for w,h in [(1536,864),(1024,768),(768,1024),(390,844),(320,640)]:
        page.set_viewport_size({'width':w,'height':h})
        for layout in ['simulation','construction','plot','calculation']:
            page.locator('.workbench').evaluate('(e,v)=>e.dataset.layout=v',layout)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,layout)
            report['interactions'].append(f'layout slot {layout} at {w}px')
    browser.close()
assert not report['errors'],report['errors']
(out/'browser-results.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({'layouts':len(report['layouts']),'interactions':len(report['interactions']),'errors':report['errors'],'files':report['files'],'experiment':[(x['width'],x['metricsBottom'],x['stage'],x['playBottom'],x['branchBottom']) for x in report['layouts'] if x['section']=='experiment']},indent=2))
