import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const publicTheme=read('../src/components/templates/TactileTheme.css');
const vars=(s)=>Object.fromEntries([...s.matchAll(/(--[a-z-]+)\s*:\s*([^;}]+)/g)].map(m=>[m[1],m[2].trim()]));
test('admin uses exactly the existing charcoal and porcelain material tokens',()=>{
  const admin=read('../src/pages/AdminTheme.css');
  const extract=(source,selector)=>vars(source.slice(source.indexOf(selector+' {')+selector.length+2).split('}')[0]);
  const dark=extract(publicTheme,'.portfolio-shell'),light=extract(publicTheme,'body.light-theme .portfolio-shell');
  const adminDark=extract(admin,'.admin-shell'),adminLight=extract(admin,'.admin-shell[data-theme="light"]');
  for (const key of Object.keys(dark)) assert.equal(adminDark[key],dark[key],key);
  for (const key of Object.keys(light)) assert.equal(adminLight[key],light[key],key);
});
test('admin route shell is not the public portfolio shell and keeps verified provider role gates',()=>{
  const routes=read('../src/pages/AdminRoutes.jsx');
  assert.match(routes,/AdminTheme/);
  assert.match(routes,/supabase\.auth\.getSession\(/);
  assert.match(routes,/supabase\.auth\.getUser\(/);
  assert.match(routes,/\['super_admin','admin'\]\.includes/);
  assert.match(routes,/recoveryMode/);
  assert.match(routes,/status==='authenticated'\?<AdminDashboard/);
  assert.doesNotMatch(read('../src/pages/AdminTheme.jsx'),/portfolio-shell|localStorage\.setItem\('adminToken'/);
});
test('admin navigation and forms have mobile-safe layout, focus and explicit accessible state',()=>{
  const css=read('../src/pages/AdminTheme.css'),dash=read('../src/pages/AdminDashboard.jsx');
  assert.match(css,/@media\s*\(max-width:\s*760px\)/);
  assert.match(css,/minmax\(0,1fr\)/);
  assert.match(css,/:focus-visible/);
  assert.match(css,/prefers-reduced-motion/);
  assert.match(dash,/aria-expanded=\{menuOpen\}/);
  assert.match(dash,/aria-current=\{activeTab===item/);
  assert.match(dash,/id="main"/);
});
