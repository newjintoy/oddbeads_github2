/* 샵 → 광장 입장 연출 + 광장 비즈 모으기 칸 */
(function(){
 if(!document.getElementById('pz-css')&&!document.querySelector('link[href*="plaza-bridge.css"]')){var l=document.createElement('link');l.id='pz-css';l.rel='stylesheet';l.href='plaza-bridge.css';document.head.appendChild(l)}
 var C=['#c70915','#0c29bd','#e6d82a','#0f8f4a','#e0568f','#6a35c0'];
 function go(url,x,y){
  if(document.getElementById('pz-gate'))return;
  var o=document.createElement('div');o.id='pz-gate';
  var B=['red','yellow','blue','red','yellow'],h='<i class="pz-bg"></i><div class="pz-wrap"><div class="pz-t">WELCOME TO</div><h1 class="pz-h">ODD BEADS PLAZA</h1><div class="pz-row">';
  B.forEach(function(c,i){h+='<img class="pz-b" src="assets/nav-'+c+'-transparent.png" alt="" style="animation-delay:'+(.55+i*.13)+'s,'+(1.55+i*.04)+'s">'});
  h+='</div><div class="pz-bar"><i></i></div><div class="pz-n">0%</div></div>';o.innerHTML=h;
  o.querySelector('.pz-bg').style.cssText='left:'+x+'px;top:'+y+'px';
  document.body.appendChild(o);
  var n=o.querySelector('.pz-n'),t0=performance.now()+600;(function tick(){var p=Math.max(0,Math.min(1,(performance.now()-t0)/1500));n.textContent=Math.round(p*100)+'%';if(p<1)requestAnimationFrame(tick)})();
  try{sessionStorage.setItem('pz-enter','1')}catch(e){}
  setTimeout(function(){location.href=url},2150);
 }
 document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href^="plaza.html"]');if(!a||e.metaKey||e.ctrlKey)return;
  e.preventDefault();var r=a.getBoundingClientRect();go(a.getAttribute('href'),r.left+r.width/2,r.top+r.height/2);
 });
 /* 비즈 모으기 칸 */
 var box=document.getElementById('pz-collect');
 if(box){var n=0,w=0;try{var s=JSON.parse(localStorage.getItem('oddbeads-neighborhood-v1')||'{}');n=(s.owned||[]).length;w=(s.works||[]).length}catch(e){}
  var c=box.querySelector('[data-n]');if(c)c.textContent=n;
  var bar=box.querySelector('.pz-bar i');if(bar)bar.style.width=Math.min(100,n/40*100)+'%';
  var m=box.querySelector('[data-msg]');if(m)m.textContent=n?'광장에서 주운 비즈 '+n+'종이 스튜디오와 도감에 들어 있어요.':'아직 모은 비즈가 없어요. 광장 길가의 반짝이는 비즈를 주워 보세요!'}
})();
