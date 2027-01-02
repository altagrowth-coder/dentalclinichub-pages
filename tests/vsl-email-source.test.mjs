import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const PAGES=['associate-diary-vsl','new-owner-vsl','new-squat-vsl'];
function run(page,search){
  const html=readFileSync(new URL(`../${page}/index.html`,import.meta.url),'utf8');
  const code=html.match(/<script>(\(function\(\)\{\n\/\* Email source[\s\S]*?)<\/script>/)[1];
  const posts=[],mk=href=>({href,on:{},addEventListener(e,f){this.on[e]=f}});
  const zcal=mk('https://zcal.co/simjuneja/introduction'),check=mk('https://go.dentalclinichub.com/associate-diary-check?c=vsl'),video=mk('');
  vm.runInNewContext(code,{URLSearchParams,URL,JSON,location:{search,pathname:`/${page}`},
    fetch:(u,o)=>posts.push(JSON.parse(o.body)),
    document:{referrer:'',getElementById:()=>video,querySelectorAll:()=>[zcal,check]}});
  return {html,posts,zcal,check,video};
}
for(const page of PAGES){
  test(`${page}: states that AltaDent connects to the practice software`,()=>{
    const {html}=run(page,'');
    assert.ok(html.includes('Connects to your practice software'));
    assert.ok(!/sits on top of what you already run/i.test(html));
  });
  test(`${page}: records visit, play and booking click for an email link`,()=>{
    const r=run(page,'?c=ny27&r=deal-1');
    r.video.on.play();r.video.on.play();r.zcal.on.click();
    assert.deepEqual(r.posts.map(p=>p.to),[page,`${page}-play`,`${page}-book`]);
    assert.ok(r.posts.every(p=>p.event==='click'&&p.c==='ny27'&&p.r==='deal-1'));
    assert.equal(String(r.check.href),'https://go.dentalclinichub.com/associate-diary-check?c=ny27&r=deal-1');
  });
  test(`${page}: sends nothing for ordinary visitors`,()=>{
    const r=run(page,'');
    assert.equal(r.posts.length,0);
    assert.equal(r.check.href,'https://go.dentalclinichub.com/associate-diary-check?c=vsl');
  });
}
