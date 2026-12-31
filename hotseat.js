"use strict";
const HOT_LIFE=[
 {key:'host',name:'Ask the host',icon:'?',detail:'Host gives their best advice.'},
 {key:'friend',name:'Call a friend',icon:'✆',detail:'Take 30 seconds to consult a friend.'},
 {key:'crowd',name:'Ask the crowd',icon:'◉',detail:'Collect an audience vote.'},
 {key:'shot',name:'Take a shot',icon:'✦',detail:'Remove one wrong choice. Reusable.'}
];
function hotInitial(){return {version:2,team:0,step:0,phase:'ready',pick:null,used:{host:false,friend:false,crowd:false},hidden:[],result:null,reason:'',poll:[0,0,0,0]};}
function hotQuestions(g,team){return g.rounds.filter(r=>r.team===undefined||Number(r.team)===-1||Number(r.team)===team);}
function hotQuestion(g,h){return hotQuestions(g,h.team)[h.step];}
function migrateGames(st){
  let changed=false;
  for(const g of st.games){
    const preset=DEFAULT_GAMES.find(x=>x.id===g.id);
    if(preset&&g.name===ORIGINAL_NAMES[g.type]){g.name=NAMES[g.type];changed=true;}
    if(g.type==='ladder'){
      if(g.id==='ladder'&&[oldStarterLadder,prePersonalizedStarterLadder,previousStarterLadder].some(rounds=>JSON.stringify(g.rounds)===JSON.stringify(rounds))){
        g.rounds=JSON.parse(JSON.stringify(starterLadder.rounds));g.desc=starterLadder.desc;
        delete st.sessions[g.id];delete st.scores[g.id];changed=true;
      }
      if(st.sessions?.[g.id]&&st.sessions[g.id].hot?.version!==2){
        delete st.sessions[g.id];delete st.scores[g.id];changed=true;
      }
    }
  }
  return changed;
}
let hotAudio=null;
function sound(type){
  if(state.sound===false)return;
  try{
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
    hotAudio=hotAudio||new Audio();if(hotAudio.state==='suspended')hotAudio.resume().catch(()=>{});
    const t=hotAudio.currentTime+0.02;
    const tones={
      start:[[110,0,.4],[164.81,.16,.5],[246.94,.33,.6],[329.63,.5,.9]],
      choose:[[350,0,.12]],
      lock:[[92.5,0,.55],[138.59,.25,.75],[185,.5,1.0]],
      correct:[[220,0,.26],[293.66,.15,.28],[369.99,.3,.32],[493.88,.48,.7]],
      wrong:[[130.81,0,.5],[92.5,.25,.7],[65.41,.55,.9]],
      help:[[587.33,0,.14],[440,.16,.24]],
      shot:[[180,0,.12],[96,.13,.27]]
    }[type]||[[220,0,.2]];
    tones.forEach(([frequency,delay,duration],i)=>{
      const osc=hotAudio.createOscillator(),gain=hotAudio.createGain(),start=t+delay;
      osc.type=type==='wrong'?'triangle':type==='lock'?'sine':'triangle';osc.frequency.setValueAtTime(frequency,start);
      gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.075,start+.04);gain.gain.exponentialRampToValueAtTime(.001,start+duration);
      osc.connect(gain);gain.connect(hotAudio.destination);osc.start(start);osc.stop(start+duration+.02);
    });
  }catch(e){}
}
function hotTeams(g,h){const scores=getScore(g.id);return '<div class="hot-teams">'+state.teams.map((name,i)=>'<div class="hot-team '+(i===h.team&&h.phase!=='complete'?'live':'')+'"><span class="hot-team-status">'+(h.phase==='complete'||i<h.team?'Finished':i===h.team?(h.phase==='ready'?'Up next':'Hot seat'):'Waiting')+'</span><b>'+esc(name)+'</b><strong>'+fmt(scores[i])+'</strong></div>').join('')+'</div>';}
function hotLifelines(h,ready=false){return '<div class="hot-lifelines">'+HOT_LIFE.map(l=>{
  const used=l.key!=='shot'&&h.used[l.key],disabled=ready||used||h.phase!=='question';
  return '<button class="hot-life '+(used?'spent':'')+'" data-act="'+(l.key==='shot'?'hotShot':'hotHelp')+'" data-val="'+l.key+'" '+(disabled?'disabled':'')+' aria-label="'+esc(l.name+(used?' (used)':''))+'"><span class="life-icon" aria-hidden="true">'+l.icon+'</span><strong>'+esc(l.name)+'</strong></button>';
}).join('')+'</div>';}
function hotPhoto(photo){return photo&&Object.hasOwn(PHOTO_OPTIONS,photo)?'<div class="hot-photo"><img src="photos/'+esc(photo)+'.jpg" alt="Mystery childhood portrait"></div>':'';}
function hotseatStage(g,s){
  const h=s.hot|| (s.hot=hotInitial()),qs=hotQuestions(g,h.team),r=qs[h.step],score=getScore(g.id)[h.team]||0;
  if(h.phase==='complete')return '<div class="hot-end"><div class="hot-kicker">Final results</div>'+finished(g,s)+'</div>';
  if(h.phase==='ready')return '<div class="hot-start"><div class="hot-emblem" aria-hidden="true"><span>✦</span><b>1M</b><span>✦</span></div><div class="hot-kicker">Team '+(h.team+1)+' of 3</div><h2>'+esc(state.teams[h.team])+', take the hot seat.</h2><p>'+qs.length+' questions</p>'+hotLifelines(h,true)+'<div class="center-actions">'+btn(qs.length?'Start team’s run':'Skip — no assigned questions','hotStart','','hot-gold big')+'</div></div>';
  if(h.phase==='end'||!r)return '<div class="hot-end"><div class="hot-kicker">'+esc(h.reason||'Run complete')+'</div><div class="hot-emblem" aria-hidden="true">✦</div><h2>'+esc(state.teams[h.team])+'</h2><div class="hot-total">'+fmt(score)+'</div><p>Points banked</p><div class="center-actions">'+btn(h.team<2?'Next team':'Final results','hotNextTeam','','hot-gold big')+'</div></div>';
  const revealed=h.phase==='reveal',locked=h.phase==='locked';
  const result= revealed?(h.result?'<span class="hot-result success">Correct! '+fmt(r.points)+' points secured.</span>':'<span class="hot-result failure">Incorrect. The correct answer is '+esc(r.options[r.correct])+'.</span>'):locked?'<span class="hot-result pending">Final answer locked.</span>':'';
  const track='<aside class="hot-track"><div class="hot-track-title">POINT LADDER</div>'+qs.map((q,j)=>({q,j})).reverse().map(({q,j})=>'<div class="hot-rung '+(j===h.step?'current':j<h.step?'banked':'')+'"><span>'+String(j+1).padStart(2,'0')+'</span><b>'+fmt(q.points)+'</b>'+(j<h.step?' <span class="tick">✓</span>':'')+'</div>').join('')+'</aside>';
  return '<div class="hot-layout"><section class="hot-question-area"><div class="hot-status"><div><span class="hot-kicker">'+esc(state.teams[h.team])+'</span><div class="hot-question-count">Question '+(h.step+1)+' of '+qs.length+'</div></div><div class="hot-prize"><small>Playing for</small><strong>'+fmt(r.points)+'</strong></div></div>'+hotLifelines(h)+flagView(r.flag)+(r.photo&&PHOTO_OPTIONS[r.photo]?'<div class="hot-picture-prompt">'+hotPhoto(r.photo)+'<div class="hot-question">'+esc(r.q)+'</div></div>':'<div class="hot-question">'+esc(r.q)+'</div>')+'<div class="hot-choices">'+r.options.map((o,i)=>{let cls=h.hidden.includes(i)?'eliminated':revealed&&i===r.correct?'correct':revealed&&i===h.pick?'wrong':h.pick===i?(locked?'locked':'picked'):'';return '<button data-act="hotChoose" data-val="'+i+'" class="hot-choice '+cls+'" '+(h.phase!=='question'||h.hidden.includes(i)?'disabled':'')+'><span class="hot-letter">'+String.fromCharCode(65+i)+'</span><span>'+ (h.hidden.includes(i)?'Eliminated':esc(o))+'</span>'+(revealed&&i===r.correct?'<span aria-hidden="true">✓</span>':'')+'</button>';}).join('')+'</div>'+(result?'<div class="hot-status-result" aria-live="polite">'+result+'</div>':'')+'<div class="center-actions hot-controls">'+(revealed?btn(h.result&&h.step<qs.length-1?'Next question':'Complete team’s run','hotAdvance','','hot-gold big'):locked?btn('Reveal answer','hotReveal','','hot-gold big'):btn('Bank points & end turn','hotEnd','','hot-secondary'))+'</div></section>'+track+'</div>';
}
function hotLifelineDialog(g,h,key){
  const r=hotQuestion(g,h),title=HOT_LIFE.find(l=>l.key===key).name;
  if(key==='host')modal(title,'<p>The host can give their best guess or a hint aloud. The answer stays concealed.</p><div class="actions">'+btn('Return to question','dismiss','','primary')+'</div>');
  if(key==='friend'){
    modal(title,'<p>Call or consult a friend yourself, and ask them for their recommendation. This timer does not place a call.</p><div class="friend-count" id="friendCount">30</div><div class="actions">'+btn('Return to question','dismiss','','primary')+'</div>');
    stopTimer();let seconds=30;timer=setInterval(()=>{seconds--;const x=document.getElementById('friendCount');if(x)x.textContent=seconds>0?seconds:'Time’s up!';if(seconds<=0){stopTimer();sound('help');}},1000);
  }
  if(key==='crowd'){
    const total=h.poll.reduce((a,b)=>a+b,0);
    modal(title,'<p>Ask the room to vote. Tap the matching choice once for each vote; results reflect actual input.</p><div class="crowd-votes">'+r.options.map((o,i)=>'<div class="crowd-row"><span>'+String.fromCharCode(65+i)+'. '+esc(o)+'</span><span class="crowd-bar"><i style="width:'+(total?100*h.poll[i]/total:0)+'%"></i></span><b>'+(total?Math.round(100*h.poll[i]/total):0)+'%</b>'+btn('−','hotVoteMinus',i,'outline tiny',h.poll[i]===0)+btn('+','hotVote',i,'primary tiny',h.hidden.includes(i))+'</div>').join('')+'</div><div class="actions">'+btn('Return to question','dismiss','','primary')+'</div>');
  }
}
function handleHot(act,v,g,s){
 if(!g||g.type!=='ladder'||!s)return false;
 const h=s.hot||(s.hot=hotInitial()),qs=hotQuestions(g,h.team),r=qs[h.step],i=Number(v);
 switch(act){
 case 'hotStart':
   if(h.phase!=='ready')return true;
   if(!qs.length){h.phase='end';h.reason='No questions assigned';}
   else{h.phase='question';sound('start');}
   break;
 case 'hotChoose':
   if(h.phase!=='question'||!r||!Number.isInteger(i)||i<0||i>3||h.hidden.includes(i))return true;
   h.pick=i;h.phase='locked';sound('lock');break;
 case 'hotReveal':
   if(h.phase!=='locked'||!r)return true;
   h.result=h.pick===r.correct;h.phase='reveal';
   if(h.result)getScore(g.id)[h.team]=r.points;sound(h.result?'correct':'wrong');break;
 case 'hotAdvance':
   if(h.phase!=='reveal')return true;
   if(!h.result||h.step>=qs.length-1){h.phase='end';h.reason=h.result?'Ladder completed!':'Run complete';}
   else{h.step++;h.phase='question';h.pick=null;h.hidden=[];h.result=null;sound('start');}
   break;
 case 'hotEnd':
   if(h.phase!=='question')return true;
   confirmModal('Bank points and finish this turn?','This team keeps its current banked score. The next team will get its own set of questions.','hotEndConfirm');return true;
 case 'hotEndConfirm':
   if(h.phase==='question'){h.phase='end';h.reason='Walked away';dialog='';}break;
 case 'hotNextTeam':
   if(h.phase!=='end')return true;
   if(h.team===2){h.phase='complete';s.final=true;}
   else{s.hot={...hotInitial(),team:h.team+1};sound('start');}
   break;
 case 'hotHelp':
   if(h.phase!=='question'||!['host','friend','crowd'].includes(v)||h.used[v])return true;
   h.used[v]=true;h.poll=[0,0,0,0];sound('help');save();
   if(v==='friend'){hotLifelineDialog(g,h,v);return true;}
   render();return true;
 case 'hotShot':
   if(h.phase!=='question'||!r)return true;
   {const wrong=r.options.map((_,j)=>j).filter(j=>j!==r.correct&&!h.hidden.includes(j));
   if(!wrong.length){notify('No incorrect choices remain on this question. Your lifeline is still available next question.');return true;}
   const remove=wrong[Math.floor(Math.random()*wrong.length)];h.hidden.push(remove);if(h.pick===remove)h.pick=null;sound('shot');notify('One incorrect answer eliminated.');}break;
 case 'hotVote':case 'hotVoteMinus':
   if(!r||i<0||i>3||!Number.isInteger(i)||!h.used.crowd||h.hidden.includes(i))return true;
   h.poll[i]=Math.max(0,h.poll[i]+(act==='hotVote'?1:-1));save();hotLifelineDialog(g,h,'crowd');return true;
 case 'hotSound':
   state.sound=state.sound===false; if(state.sound)sound('help');break;
 default:return false;
 }
 save();render();return true;
}
