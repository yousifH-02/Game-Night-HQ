"use strict";
const app=document.getElementById('app'),toast=document.getElementById('toast');
const STORAGE='game-night-social-v1';
const clone=x=>JSON.parse(JSON.stringify(x));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('en-US');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const themeNames={christmas:'Christmas',halloween:'Halloween',thanksgiving:'Thanksgiving',birthday:'Birthday',classic:'Classic'};
const flagFiles=new Set('BR CH CL CZ DE FR IT JP KE KR NO NP SE VN ZA'.split(' '));
const blankState=()=>({version:1,theme:'christmas',teams:['Team Holly','Team Jingle','Team Frost'],games:clone(DEFAULT_GAMES),sessions:{},scores:{},selected:'',sound:true,});
let state=blankState();
try {const saved=JSON.parse(localStorage.getItem(STORAGE));if(saved&&saved.version===1&&Array.isArray(saved.games)&&saved.teams?.length===3)state=saved;}catch(e){}
let page='home',gameId='',draft=null,selectedTeam=0,host=false,nativeGameFullscreen=false,dialog='',timer=null,toastTimer;
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state))}catch(e){notify('Could not save locally. Export a backup from Settings.');}}
if(migrateGames(state))save();
function notify(msg){toast.textContent=msg;toast.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.style.display='none',2800)}
const game=()=>state.games.find(g=>g.id===gameId);
function getScore(id){return state.scores[id]||(state.scores[id]=[0,0,0])}
function totals(){return state.teams.map((_,i)=>Object.values(state.scores).reduce((n,s)=>n+(s[i]||0),0))}
function addScore(i,delta){getScore(gameId)[i]+=delta;save();}
function newSession(g){return {...(g.type==='ladder'?{hot:hotInitial()}:{}),index:0,active:null,done:[],revealed:false,strikes:0,shown:[],guesses:[null,null,null],matchGuesses:['','',''],secret:'',bid:0,bidder:null,budgets:[g.budget||20,g.budget||20,g.budget||20],purchases:[[],[],[]],results:[],seconds:0,final:false,hidden:[],helpUsed:false};}
function session(){return state.sessions[gameId]||(state.sessions[gameId]=newSession(game()))}
const btn=(label,act,data='',classes='',disabled=false)=>'<button class="'+classes+'" data-act="'+act+'"'+(data!==''?' data-val="'+esc(data)+'"':'')+(disabled?' disabled':'')+'>'+label+'</button>';
const field=(label,path,val,type='text',wide=false)=>'<label class="field'+(wide?' full':'')+'"><span>'+esc(label)+'</span>'+ (type==='textarea'?'<textarea data-path="'+esc(path)+'">'+esc(val)+'</textarea>':'<input data-path="'+esc(path)+'" type="'+type+'" value="'+esc(val)+'" '+(type==='number'?'min="0" step="1"':'')+'>')+'</label>';
function options(obj,val){return Object.entries(obj).map(([k,v])=>'<option value="'+esc(k)+'" '+(k===val?'selected':'')+'>'+esc(v)+'</option>').join('')}
function flagField(path,val){return '<label class="field"><span>Flag (optional)</span><select data-path="'+esc(path)+'">'+options({'':'No flag',...FLAGS},val)+'</select></label>'}
function flagView(code){return code&&FLAGS[code]?'<div class="flag-view" aria-label="Mystery country flag">'+(flagFiles.has(code)?'<img src="flags/'+code+'.png" alt="Mystery country flag">':'<span aria-label="Mystery country flag">'+flagEmoji(code)+'</span>')+'</div>':'';}
function shell(title,body,actions=''){
 const nav=(name,label,icon)=>btn('<span class="navicon">'+icon+'</span>'+label,'nav',name,page===name?'active':'');
 document.body.classList.toggle('host-mode',host&&page==='play');
 document.body.classList.toggle('playing-mode',page==='play');
 document.body.classList.toggle('home-mode',page==='home');
 document.body.classList.toggle('hotseat-mode',page==='play'&&game()?.type==='ladder');
 document.documentElement.dataset.theme=state.theme;
 app.innerHTML='<div class="app"><aside class="sidebar"><button class="brand" data-act="nav" data-val="home"><span class="brandmark">✦</span><span><strong>Game Night<br>HQ</strong></span></button><nav class="nav">'+nav('home','Games','▦')+nav('teams','Teams','♛')+nav('studio','Studio','✎')+nav('settings','Settings','⚙')+'</nav><div class="sidebar-footer"><label for="theme-select">Theme</label><select id="theme-select" data-theme-select>'+options(themeNames,state.theme)+'</select></div></aside><nav class="mobile-nav">'+nav('home','Games','▦')+nav('teams','Teams','♛')+nav('studio','Studio','✎')+nav('settings','Settings','⚙')+'</nav><main><div class="topbar"><h1>'+esc(title)+'</h1><div class="actions">'+actions+'</div></div>'+body+'</main></div>'+dialog;
}
function art(g){const t=TYPES[g.type];let visual=t.mark;if(g.type==='grid')visual='<div class="art-grid">'+Array.from({length:9},()=>'<i></i>').join('')+'</div>';else if(g.type==='survey')visual='<div class="art-survey"><i>✦</i><i>✦</i><i>✦</i></div>';else if(g.type==='ladder')visual='<div class="art-ladder">'+[28,42,59,81].map(n=>'<i style="--h:'+n+'px"></i>').join('')+'</div>';else visual='<div class="glyph">'+t.mark+'</div>';return '<div class="game-art" aria-hidden="true" style="--artbg:'+t.colors[0]+';--artfg:'+t.colors[1]+'">'+visual+'</div>';}
function card(g,studio=false){
 if(!studio)return '<button class="game-tile" data-act="play" data-val="'+esc(g.id)+'" aria-label="'+esc(g.name)+'">'+art(g)+'<span class="tile-title">'+esc(g.name)+'</span></button>';
 return '<article class="game-card studio-card">'+art(g)+'<div class="cardbody"><h3>'+esc(g.name)+'</h3><div class="card-actions">'+btn('Edit','edit',g.id,'primary')+btn('Duplicate','duplicate',g.id,'outline')+'</div></div></article>';
}
function home(){shell('Game Night HQ','<div class="game-grid home-grid">'+state.games.map(g=>card(g)).join('')+'</div>',btn('+ Add game','create','','outline'));}
function teams(){const overall=totals();shell('Teams & scores','<div class="panel"><h2>Team names</h2><div class="team-list">'+state.teams.map((name,i)=>'<div class="teamline"><input aria-label="Team '+(i+1)+' name" data-team="'+i+'" value="'+esc(name)+'"><span class="score-main">'+fmt(overall[i])+'</span></div>').join('')+'</div></div><div class="panel"><h2>Scoreboard</h2><div class="scoreboard-wrap"><table><thead><tr><th>Game</th>'+state.teams.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+state.games.map(g=>'<tr><th>'+esc(g.name)+'</th>'+getScore(g.id).map((p,i)=>'<td>'+fmt(p)+'<div class="score-controls">'+btn('−','adjust',g.id+'|'+i+'|-100','tiny outline')+btn('+','adjust',g.id+'|'+i+'|100','tiny outline')+'</div></td>').join('')+'</tr>').join('')+'<tr class="total"><th>Total</th>'+overall.map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr></tbody></table></div><p class="footer-note">Adjust scores by 100 points.</p></div>',btn('Reset all scores','resetAll','','danger'));}
function studio(){shell('Game studio','<div class="game-grid">'+state.games.map(g=>card(g,true)).join('')+'</div>',btn('+ New game','create','','primary'))}
function settings(){shell('Settings','<div class="panel"><h2>Theme</h2><label class="field"><select data-theme-select>'+options(themeNames,state.theme)+'</select></label></div><div class="panel"><h2>Backup</h2><p>Games and scores are saved on this device. Export to transfer them.</p><div class="actions">'+btn('Export backup','export','','primary')+btn('Import backup','import','','outline')+'</div></div><div class="panel"><h2>Reset</h2><p>Removes custom games and scores.</p>'+btn('Restore starter games','restore','','danger')+'</div>')}
function blankRound(type){switch(type){case 'grid':return clue('New category',100,'','','');case 'flags':return clue('Medium',200,'Which country does this flag belong to?','Japan','JP');case 'survey':return survey('',[['',30],['',25],['',20],['',15],['',10]]);case 'ladder':return {...mc('',['','','',''],0,100),team:-1};case 'auction':return item('','Gift','',1);default:return {q:'',a:'',points:100}}}
function editRound(r,i){const p='rounds.'+i+'.';let fields='';
 if(draft.type==='grid'||draft.type==='flags')fields=field('Category',p+'category',r.category)+field('Points',p+'points',r.points,'number')+field('Question',p+'q',r.q,'textarea',true)+field('Correct answer',p+'a',r.a)+flagField(p+'flag',r.flag);
 if(draft.type==='match')fields=field('Prompt',p+'q',r.q,'textarea',true)+field('Preset secret (optional)',p+'a',r.a)+field('Points',p+'points',r.points,'number');
 if(draft.type==='ladder')fields='<label class="field"><span>Assigned team</span><select data-path="'+p+'team">'+options({'-1':'All teams','0':state.teams[0],'1':state.teams[1],'2':state.teams[2]},String(r.team??-1))+'</select></label>'+field('Question',p+'q',r.q,'textarea',true)+field('Points for correct answer',p+'points',r.points,'number')+flagField(p+'flag',r.flag)+'<label class="field"><span>Photo (optional)</span><select data-path="'+p+'photo">'+options(PHOTO_OPTIONS,r.photo||'')+'</select></label>'+r.options.map((a,j)=>field('Option '+String.fromCharCode(65+j),p+'options.'+j,a)).join('')+'<label class="field"><span>Correct option</span><select data-path="'+p+'correct">'+options({'0':'A','1':'B','2':'C','3':'D'},String(r.correct))+'</select></label>';
 if(draft.type==='survey')fields=field('Survey prompt',p+'q',r.q,'textarea',true)+'<div class="field full"><span>Answer choices & points</span>'+r.answers.map((a,j)=>'<div class="survey-edit">'+field('Answer '+(j+1),p+'answers.'+j+'.a',a.a)+field('Points',p+'answers.'+j+'.p',a.p,'number')+btn('×','removeAnswer',i+'|'+j,'tiny danger',r.answers.length<2)+'</div>').join('')+btn('+ Add answer','addAnswer',i,'outline tiny')+'</div>';
 if(draft.type==='auction')fields=field('Item name',p+'name',r.name)+field('Category',p+'category',r.category)+field('Description',p+'desc',r.desc,'textarea',true)+field('Starting price (pretend dollars)',p+'min',r.min,'number');
 return '<div class="edit-row"><div class="row-head"><strong>'+(draft.type==='auction'?'Lot ':'Round ')+(i+1)+'</strong><div class="actions">'+btn('Move up','move',i+'|-1','tiny outline',i===0)+btn('Move down','move',i+'|1','tiny outline',i===draft.rounds.length-1)+btn('Remove','removeRound',i,'tiny danger')+'</div></div><div class="form-grid">'+fields+'</div></div>';
}
function editor(){shell('Game editor','<div class="panel">'+(state.sessions[draft.id]?'<div class="notice">Saving changes to an active game resets its progress and scores.</div>':'')+'<div class="form-grid">'+field('Game title','name',draft.name)+field('Short description','desc',draft.desc)+ (draft.type==='auction'?field('Budget for each team','budget',draft.budget||20,'number'):'')+'</div></div><div class="section-head"><div><h2>'+esc(TYPES[draft.type].label)+' content</h2><p>'+draft.rounds.length+(draft.rounds.length===1?' round.':' rounds.')+'</p></div>'+btn('+ Add round','addRound','','primary')+'</div>'+draft.rounds.map(editRound).join('')+'<div class="actions">'+btn('+ Add round','addRound','','outline')+btn('Save game','saveDraft','','primary big')+(state.games.some(g=>g.id===draft.id)?btn('Delete game','deleteGame','','danger'):'')+'</div>',btn('Cancel','cancelDraft','','outline')+btn('Save game','saveDraft','','primary'))}
function scoreStrip(g,s){let scores=getScore(g.id);return '<div class="score-strip">'+state.teams.map((t,i)=>'<button class="team-chip '+(i===selectedTeam?'active':'')+'" data-act="selectTeam" data-val="'+i+'"><span>'+esc(t)+'</span><b>'+fmt(scores[i])+'</b></button>').join('')+'</div>'}
function finished(g,s){let scores=getScore(g.id),max=Math.max(...scores),winners=state.teams.filter((_,i)=>scores[i]===max);return '<div class="game-kicker">Game complete</div><div class="question">'+esc(winners.join(' & '))+(winners.length>1?' tied!':' wins!')+'</div><div class="game-desc">Final scores for '+esc(g.name)+'</div><div class="final-scores">'+state.teams.map((t,i)=>'<div><div>'+esc(t)+'</div><strong>'+fmt(scores[i])+'</strong></div>').join('')+'</div><div class="center-actions">'+btn('Back to game room','nav','home','primary big')+btn('Play again','restart','','outline big')+'</div>'}
function gridStage(g,s){if(s.active!==null){const r=g.rounds[s.active];return '<div class="game-kicker">'+esc(r.category)+' · '+fmt(r.points)+' points</div>'+flagView(r.flag)+'<div class="question">'+esc(r.q)+'</div>'+(s.revealed?'<div class="answer-card">'+esc(r.a)+'</div>':'')+'<div class="game-desc">Selected team: <strong>'+esc(state.teams[selectedTeam])+'</strong></div><div class="center-actions">'+(!s.revealed?btn('Reveal answer','reveal','','primary big'):btn('Correct +'+fmt(r.points),'gridScore',r.points,'positive big')+btn('Incorrect −'+fmt(r.points),'gridScore',-r.points,'danger big')+btn('No points','gridScore',0,'outline big'))+btn('Back to board','gridBack','','outline')+'</div>';}
 let cats=[...new Set(g.rounds.map(r=>r.category||'General'))];return '<div class="game-kicker">Pick a question</div><div class="game-desc">Choose a team above, then select a topic and point value.</div><div class="category-list">'+cats.map(c=>'<section class="category"><h3>'+esc(c)+'</h3>'+g.rounds.map((r,i)=>({r,i})).filter(({r})=>(r.category||'General')===c).sort((a,b)=>a.r.points-b.r.points).map(({r,i})=>btn(s.done.includes(i)?'✓':fmt(r.points),'openClue',i,'clue'+(s.done.includes(i)?' done':''),s.done.includes(i))).join('')+'</section>').join('')+'</div><div class="center-actions">'+btn('Finish game','finish','','outline')+'</div>'}
function revealStage(g,s){const r=g.rounds[s.index];if(!r)return finished(g,s);let match=g.type==='match';if(match){return '<div class="game-kicker">Round '+(s.index+1)+' of '+g.rounds.length+' · '+fmt(r.points)+' points</div><div class="question">'+esc(r.q)+'</div>'+(!s.revealed?'<div class="game-desc">Host: secretly choose an answer. Each team says or writes their guess.</div><label class="field secret-input"><span>Host secret answer</span><input id="secret" type="password" data-secret value="'+esc(s.secret||r.a||'')+'" placeholder="Type your secret answer"></label><div class="center-actions">'+btn('Reveal secret answer','matchReveal','','primary big')+'</div>':'<div class="answer-card">'+esc(s.secret||r.a)+'</div><div class="game-desc">Award each matching team points once.</div><div class="center-actions">'+state.teams.map((t,i)=>btn(esc(t)+' +'+fmt(r.points),'matchScore',i,'positive',s.shown.includes(i))).join('')+'</div><div class="center-actions">'+btn('Next round','next','','primary big')+'</div>');}
 return '<div class="game-kicker">Flag '+(s.index+1)+' of '+g.rounds.length+' · '+esc(r.category)+' · '+fmt(r.points)+' points</div>'+flagView(r.flag)+'<div class="question">'+esc(r.q)+'</div>'+(s.revealed?'<div class="answer-card">'+esc(r.a)+'</div>':'')+'<div class="center-actions">'+(!s.revealed?btn('Reveal country','reveal','','primary big'):state.teams.map((t,i)=>btn(esc(t)+' +'+fmt(r.points),'flagScore',i,'positive big')).join('')+btn('Skip','next','','outline'))+'</div>'}
function surveyStage(g,s){let r=g.rounds[s.index];if(!r)return finished(g,s);let sum=s.shown.reduce((v,i)=>v+r.answers[i].p,0);return '<div class="game-kicker">Round '+(s.index+1)+' of '+g.rounds.length+'</div><div class="question">'+esc(r.q)+'</div><div class="game-desc">Active: <strong>'+esc(state.teams[selectedTeam])+'</strong> · '+sum+' revealed points</div><div class="guess-row"><input id="surveyGuess" aria-label="Guess an answer" placeholder="Type the team’s guess">'+btn('Check guess','checkGuess','','primary')+'</div><div class="survey-list">'+r.answers.map((a,i)=>btn(s.shown.includes(i)?'<span>'+esc(a.a)+'</span><span class="value">'+fmt(a.p)+'</span>':'<span>Answer '+(i+1)+'</span><span class="value">?</span>','surveyReveal',i,'survey-option'+(s.shown.includes(i)?' revealed':''),s.shown.includes(i))).join('')+'</div><div class="strike">'+[0,1,2].map(i=>'<span class="'+(i<s.strikes?'on':'')+'">✕</span>').join('')+'</div><div class="center-actions">'+btn('Wrong guess','strike','','danger',s.strikes>=3)+btn('Clear strikes','clearStrike','','outline',s.strikes===0)+btn('Reveal with host list','surveyHost','','outline')+btn('Award round · '+fmt(sum),'surveyAward','','primary big',sum===0)+btn('Skip round','next','','outline')+'</div><p class="game-desc">Sample survey values are game estimates, not actual polling data.</p>'}
function auctionStage(g,s){let r=g.rounds[s.index];if(!r){return '<div class="game-kicker">The Christmas draft is complete</div><div class="question">Judge the best Christmas!</div><div class="game-desc">Compare the experiences each team built. Give your favorite team a victory bonus.</div><div class="bid-grid">'+state.teams.map((t,i)=>'<div class="bid-card"><b>'+esc(t)+'</b><small>$'+s.budgets[i]+' remaining</small><ul>'+s.purchases[i].map(p=>'<li>'+esc(p.name)+' · $'+p.price+'</li>').join('')+'</ul>'+btn('Award 1000 points','auctionWin',i,'primary',s.final)+'</div>').join('')+'</div><div class="center-actions">'+btn('Finish game','finish','','primary big')+'</div>'; }
 let next=s.bid? s.bid+1:Math.max(1,r.min);
 return '<section class="auction-stage"><div class="game-kicker">Christmas draft · Lot '+(s.index+1)+' of '+g.rounds.length+' · '+esc(r.category)+'</div><div class="auction-hero"><span class="gavel">🎁</span><h2>'+esc(r.name)+'</h2><div class="game-desc">'+esc(r.desc)+'</div><div class="bid">$'+(s.bid||r.min)+'</div><div>'+(s.bidder===null?'Opening bid':esc(state.teams[s.bidder])+' leads')+'</div></div><div class="bid-grid">'+state.teams.map((t,i)=>'<div class="bid-card"><b>'+esc(t)+'</b><small>$'+s.budgets[i]+' remaining · '+s.purchases[i].length+(s.purchases[i].length===1?' item':' items')+'</small>'+btn('Bid $'+next,'bid',i,'primary',s.budgets[i]<next||s.bidder===i)+'</div>').join('')+'</div><div class="center-actions">'+btn('Sold!','sold','','positive big',s.bidder===null)+btn('Pass item','pass','','outline')+btn('Reset bid','resetBid','','outline',s.bidder===null)+btn((s.seconds>0?'Restart':'Start')+' 15s timer','timer','','outline')+'</div><div class="timer" id="timer">'+(s.seconds>0?s.seconds+'s':'')+'</div><div class="bid-grid">'+state.teams.map((t,i)=>'<div class="bid-card"><b>'+esc(t)+'’s draft</b><small>'+ (s.purchases[i].length?s.purchases[i].map(p=>esc(p.name)+' ($'+p.price+')').join(' · '):'No items yet')+'</small></div>').join('')+'</div></section>'}
function fullscreenControl(){
  return '<button type="button" class="outline fullscreen-toggle" data-act="host" aria-pressed="'+host+'">'+(host?'Exit full screen':'Full screen')+'</button>';
}
function nativeFullscreenElement(){return document.fullscreenElement||document.webkitFullscreenElement||null;}
function updateGameFullscreen(active){
  host=active&&page==='play';
  document.body.classList.toggle('host-mode',host);
  const button=app.querySelector('[data-act="host"]');
  if(button){
    button.textContent=host?'Exit full screen':'Full screen';
    button.setAttribute('aria-pressed',String(host));
  }
}
function exitNativeFullscreen(){
  const exit=document.exitFullscreen||document.webkitExitFullscreen;
  if(nativeFullscreenElement()&&exit){
    try{Promise.resolve(exit.call(document)).catch(()=>{});}catch(e){}
  }
}
function leaveGameFullscreen(){
  updateGameFullscreen(false);
  exitNativeFullscreen();
}
function toggleGameFullscreen(){
  if(page!=='play')return;
  if(host){leaveGameFullscreen();return;}
  updateGameFullscreen(true);
  // Use the persistent document root so question rerenders do not close fullscreen.
  // Browsers that block page fullscreen still get the focused, full-viewport layout.
  const root=document.documentElement,request=root.requestFullscreen||root.webkitRequestFullscreen;
  if(request){
    try{Promise.resolve(request.call(root)).catch(()=>{});}catch(e){}
  }
}
function syncGameFullscreen(){
  if(nativeFullscreenElement()){
    nativeGameFullscreen=true;
    if(page==='play'&&host)return;
    exitNativeFullscreen();
  }else if(nativeGameFullscreen){
    nativeGameFullscreen=false;
    updateGameFullscreen(false);
  }
}
function play(){const g=game();if(!g){page='home';return render()}const s=session();
 if(g.type==='ladder'){
  const h=s.hot||(s.hot=hotInitial());
  shell(g.name,hotTeams(g,h)+'<div class="game-stage hot-stage">'+hotseatStage(g,s)+'</div>',btn('Games','nav','home','outline')+btn(state.sound===false?'Sound off':'Sound on','hotSound','','outline')+fullscreenControl()+btn('Restart','restart','','outline'));
  return;
 }
 let finishedGame=s.final&&g.type!=='auction'||s.done.length===g.rounds.length&&g.type==='grid'||s.index>=g.rounds.length&&g.type!=='grid'&&g.type!=='auction';let content=finishedGame?finished(g,s):g.type==='grid'?gridStage(g,s):g.type==='survey'?surveyStage(g,s):g.type==='auction'?(s.ended?finished(g,s):auctionStage(g,s)):revealStage(g,s);
 shell(g.name,scoreStrip(g,s)+'<div class="game-stage">'+content+'</div>',btn('Games','nav','home','outline')+fullscreenControl()+btn('Restart','restart','','outline'))}
function render(){if(page==='home')home();else if(page==='teams')teams();else if(page==='studio')studio();else if(page==='settings')settings();else if(page==='edit')editor();else if(page==='play')play();}
function modal(title,content){dialog='<div class="modal-back"><section class="modal" role="dialog" aria-modal="true"><h2>'+esc(title)+'</h2>'+content+'</section></div>';render();}
function confirmModal(title,description,act){modal(title,'<p>'+esc(description)+'</p><div class="actions">'+btn('Cancel','dismiss','','outline')+btn('Confirm',act,'','danger')+'</div>')}
function stopTimer(){if(timer)clearInterval(timer);timer=null;}
function nextRound(){let s=session();stopTimer();s.index++;s.revealed=false;s.shown=[];s.strikes=0;s.guesses=[null,null,null];s.matchGuesses=['','',''];s.secret='';s.bid=0;s.bidder=null;s.seconds=0;s.hidden=[];}
function changePage(p){stopTimer();leaveGameFullscreen();page=p;dialog='';render();window.scrollTo(0,0)}
function setPath(path,val){let keys=path.split('.'),o=draft;for(let k of keys.slice(0,-1))o=o[k];let last=keys.at(-1);o[last]=typeof o[last]==='number'?Number(val)||0:val;}
function validDraft(g){if(!g.name.trim()||!g.rounds.length)return 'Enter a title and add at least one round.';if(g.type==='auction'&&(g.budget<1||g.rounds.some(r=>!r.name.trim()||r.min<1)))return 'Every lot needs a name and a starting price of at least $1, and the budget must be positive.';if(g.type==='survey'&&g.rounds.some(r=>!r.q.trim()||r.answers.some(a=>!a.a.trim()||a.p<0)))return 'Every survey prompt and answer needs text and valid points.';if(g.type==='ladder'&&g.rounds.some(r=>!r.q.trim()||r.options.some(a=>!a.trim())||r.points<1))return 'Fill every question, all four options and a positive point value.';if(g.type==='ladder'&&[0,1,2].some(i=>!hotQuestions(g,i).length))return 'Assign at least one question to each of the three teams.';if(['grid','flags'].includes(g.type)&&g.rounds.some(r=>!r.q.trim()||!r.a.trim()||r.points<1))return 'Every question needs an answer and positive points.';if(g.type==='match'&&g.rounds.some(r=>!r.q.trim()||r.points<1))return 'Each round needs a prompt and positive points.';return '';}
app.addEventListener('input',e=>{let t=e.target;if(t.dataset.path!==undefined&&draft)setPath(t.dataset.path,t.value);if(t.dataset.team!==undefined){state.teams[Number(t.dataset.team)]=t.value;save()}if(t.hasAttribute('data-secret')&&page==='play'){session().secret=t.value;save()}});
app.addEventListener('change',e=>{const t=e.target;if(t.hasAttribute('data-theme-select')){state.theme=t.value;save();render()}if(t.dataset.path!==undefined&&draft)setPath(t.dataset.path,t.value);if(t.dataset.team!==undefined){const i=Number(t.dataset.team);state.teams[i]=t.value.trim()||'Team '+(i+1);save();render()}});
app.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(!b||b.disabled)return;let act=b.dataset.act,v=b.dataset.val??'',i=Number(v),g=game(),s=page==='play'&&g?session():null;
 if(act.startsWith('hot')&&handleHot(act,v,g,s))return;
 switch(act){
 case 'nav':changePage(v);return;
 case 'create':modal('Create a new game','<p>Choose a reusable game format.</p><div class="template-list">'+Object.entries(TYPES).map(([k,t])=>btn('<b>'+esc(t.name)+'</b><span>'+esc(t.label)+'</span>','template',k,'outline')).join('')+'</div><div class="actions">'+btn('Cancel','dismiss','','outline')+'</div>');return;
 case 'template':draft={id:uid(),type:v,name:TYPES[v].name,desc:TYPES[v].desc,budget:20,rounds:[blankRound(v)]};dialog='';page='edit';render();window.scrollTo(0,0);return;
 case 'edit':draft=clone(state.games.find(g=>g.id===v));page='edit';dialog='';render();window.scrollTo(0,0);return;
 case 'duplicate':{let copy=clone(state.games.find(g=>g.id===v));copy.id=uid();copy.name+=' (copy)';state.games.push(copy);save();notify('Game duplicated');break;}
 case 'cancelDraft':draft=null;changePage('studio');return;
 case 'saveDraft':{let error=validDraft(draft);if(error){notify(error);return}const index=state.games.findIndex(x=>x.id===draft.id);if(index>=0){state.games[index]=clone(draft);delete state.sessions[draft.id];delete state.scores[draft.id];}else state.games.push(clone(draft));save();draft=null;changePage('studio');notify('Game saved');return;}
 case 'deleteGame':confirmModal('Delete this game?','This deletes the game and its associated score and progress from this browser.','confirmDelete');return;
 case 'confirmDelete':state.games=state.games.filter(x=>x.id!==draft.id);delete state.sessions[draft.id];delete state.scores[draft.id];save();draft=null;changePage('studio');notify('Game deleted');return;
 case 'addRound':draft.rounds.push(blankRound(draft.type));render();document.querySelector('.edit-row:last-of-type')?.scrollIntoView({behavior:'smooth',block:'center'});return;
 case 'removeRound':draft.rounds.splice(i,1);break;
 case 'move':{let [a,m]=v.split('|').map(Number),z=a+m;[draft.rounds[a],draft.rounds[z]]=[draft.rounds[z],draft.rounds[a]];break;}
 case 'addAnswer':draft.rounds[i].answers.push({a:'',p:5});break;
 case 'removeAnswer':{let [r,a]=v.split('|').map(Number);draft.rounds[r].answers.splice(a,1);break;}
 case 'dismiss':if(g?.type==='ladder')stopTimer();dialog='';break;
 case 'play':gameId=v;selectedTeam=0;page='play';dialog='';session();save();render();window.scrollTo(0,0);return;
 case 'selectTeam':selectedTeam=i;break;
 case 'host':toggleGameFullscreen();return;
 case 'restart':confirmModal('Restart game?','This clears this game’s current progress and scores. Other games are unaffected.','confirmRestart');return;
 case 'confirmRestart':stopTimer();state.sessions[gameId]=newSession(g);state.scores[gameId]=[0,0,0];dialog='';selectedTeam=0;break;
 case 'resetAll':confirmModal('Reset scores and game progress?','Your custom questions and games will remain.','confirmResetAll');return;
 case 'confirmResetAll':state.scores={};state.sessions={};dialog='';break;
 case 'restore':confirmModal('Restore sample games?','All customizations, scores and progress in this browser will be replaced. Export a backup first if you need them.','confirmRestore');return;
 case 'confirmRestore':state=blankState();dialog='';break;
 case 'adjust':{let [id,t,d]=v.split('|');getScore(id)[Number(t)]+=Number(d);break;}
 case 'openClue':s.active=i;s.revealed=false;break;
 case 'gridBack':s.active=null;s.revealed=false;break;
 case 'reveal':s.revealed=true;break;
 case 'gridScore':if(!s.revealed||s.active===null)return;addScore(selectedTeam,i);s.done.push(s.active);s.active=null;s.revealed=false;selectedTeam=(selectedTeam+1)%3;break;
 case 'finish':if(g.type==='auction')s.ended=true;else s.final=true;break;
 case 'next':nextRound();selectedTeam=(selectedTeam+1)%3;break;
 case 'flagScore':if(!s.revealed)return;addScore(i,g.rounds[s.index].points);nextRound();selectedTeam=(i+1)%3;break;
 case 'matchReveal':if(!(s.secret||g.rounds[s.index].a||'').trim()){notify('Enter a secret answer first.');return}s.revealed=true;break;
 case 'matchScore':if(s.shown.includes(i))return;s.shown.push(i);addScore(i,g.rounds[s.index].points);break;
 case 'checkGuess':{const input=document.getElementById('surveyGuess');const norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,'').trim().replace(/\s+/g,' ');const value=norm(input?.value||'');if(!value){notify('Type the team’s guess first.');return;}const a=g.rounds[s.index].answers;const j=a.findIndex(x=>x.a.split('/').some(t=>norm(t)===value)||norm(x.a)===value);if(j<0){s.strikes=Math.min(3,s.strikes+1);if(s.strikes===3){selectedTeam=(selectedTeam+1)%3;notify('Three strikes! Next team may steal.');}else notify('Not on the board.');}else if(s.shown.includes(j)){notify('Already revealed!');}else{s.shown.push(j);notify('On the board!');}break;}
 case 'surveyReveal':if(!s.shown.includes(i))s.shown.push(i);break;
 case 'strike':s.strikes=Math.min(3,s.strikes+1);if(s.strikes===3){selectedTeam=(selectedTeam+1)%3;notify('Three strikes! Next team may steal.');}break;
 case 'clearStrike':s.strikes=0;break;
 case 'surveyHost':modal('Host answer key','<p>Tap an answer to reveal it on the board.</p><div class="template-list">'+g.rounds[s.index].answers.map((a,j)=>btn(esc(a.a)+' · '+fmt(a.p),'surveyKey',j,'outline',s.shown.includes(j))).join('')+'</div><div class="actions">'+btn('Close','dismiss','','outline')+'</div>');return;
 case 'surveyKey':if(!s.shown.includes(i))s.shown.push(i);dialog='';break;
 case 'surveyAward':{let sum=s.shown.reduce((n,j)=>n+g.rounds[s.index].answers[j].p,0);addScore(selectedTeam,sum);nextRound();selectedTeam=(selectedTeam+1)%3;break;}
 case 'bid':{let rt=g.rounds[s.index],amount=s.bid?s.bid+1:Math.max(1,rt.min);if(s.budgets[i]<amount||s.bidder===i)return;s.bid=amount;s.bidder=i;break;}
 case 'sold':if(s.bidder===null)return;s.budgets[s.bidder]-=s.bid;s.purchases[s.bidder].push({name:g.rounds[s.index].name,price:s.bid});notify('Sold to '+state.teams[s.bidder]+'!');nextRound();break;
 case 'pass':nextRound();break;
 case 'resetBid':s.bid=0;s.bidder=null;break;
 case 'timer':stopTimer();s.seconds=15;timer=setInterval(()=>{s.seconds--;let el=document.getElementById('timer');if(el)el.textContent=s.seconds>0?s.seconds+'s':'Time!';if(s.seconds<=0){stopTimer();notify('Time’s up! Close the bidding.');}save();},1000);break;
 case 'auctionWin':if(s.final)return;addScore(i,1000);s.final=true;notify(state.teams[i]+' earned the draft victory bonus!');break;
 case 'export':{let file=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='game-night-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);notify('Backup exported');return;}
 case 'import':document.getElementById('file').click();return;
 default:return;
 }
 save();render();
});
document.getElementById('file').addEventListener('change',async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(d.version!==1||!Array.isArray(d.teams)||d.teams.length!==3||!Array.isArray(d.games)||!d.games.length||!d.games.every(g=>TYPES[g.type]&&Array.isArray(g.rounds)&&typeof g.name==='string'))throw Error();if(!confirm('Replace the current games, teams and scores with this backup?'))return;state={...blankState(),...d};migrateGames(state);save();render();notify('Backup imported')}catch(err){notify('Invalid backup file. Choose a Game Night JSON export.')}finally{e.target.value=''}});
document.addEventListener('fullscreenchange',syncGameFullscreen);
document.addEventListener('webkitfullscreenchange',syncGameFullscreen);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&host&&!nativeFullscreenElement())leaveGameFullscreen();});
render();
