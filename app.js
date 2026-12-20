'use strict';
const el=id=>document.getElementById(id);
const storeKey='studySprint.log.v2';
let state=JSON.parse(localStorage.getItem(storeKey)) || {goal:10,logs:[]};
let editing=null, priorFocus;
const palette=['#6254dc','#19a78f','#ee9654','#d2629b','#468bd0'];
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function day(offset=0){
  const d=new Date();
  d.setDate(d.getDate()+offset);
  return iso(d);
}
const localDate=s=>new Date(s+'T12:00:00');
const shortDate=s=>localDate(s).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const duration=m=>m<60?m+'m':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'');
const words=m=>m%60?duration(m):m/60+(m===60?' hour':' hours');
const total=logs=>logs.reduce((sum,r)=>sum+r.minutes,0);
function node(tag,text,cls){
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function update(next){
  try{localStorage.setItem(storeKey,JSON.stringify(next))}
  catch(e){el('error').textContent='Cannot save. Check browser storage permissions.';return}
  state=next;closeModal();render();
}
function render(){
  const today=day(),start=day(-6);
  el('period').textContent=shortDate(start)+' – '+shortDate(today)+' · Last 7 days';
  for(const field of ['date','from','to'])el(field).max=today;
  const logs=state.logs.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
  const week=logs.filter(r=>r.date>=start&&r.date<=today);
  const minutes=total(week),goal=Math.round(state.goal*60),gap=goal-minutes;
  el('hours').textContent=duration(minutes);
  el('target').textContent='of '+state.goal+'h';
  el('sessions').textContent=week.length+(week.length===1?' session':' sessions');
  el('percent').textContent=Math.floor(minutes*100/goal)+'% complete';
  el('fill').style.width=Math.min(100,minutes*100/goal)+'%';
  el('demo').hidden=!!logs.length;
  const names=[...new Set(logs.map(r=>r.subject))].sort();
  const selected=el('filter').value;
  el('filter').innerHTML='<option value="">All subjects</option>';
  el('subjects').textContent='';
  for(const name of names){
    el('filter').add(new Option(name,name));
    el('subjects').append(new Option(name,name));
  }
  if(names.includes(selected))el('filter').value=selected;
  const totals=names.map(name=>[name,total(week.filter(r=>r.subject===name))]).sort((a,b)=>b[1]-a[1]);
  el('chart').textContent=minutes?'':'Log a session to see your weekly breakdown.';
  for(const [name,m] of totals){
    if(!m)continue;
    const row=node('div',undefined,'bar'),track=node('div',undefined,'track'),bar=node('div');
    bar.style.background=palette[names.indexOf(name)%palette.length];
    bar.style.width=(100*m/totals[0][1])+'%';
    track.append(bar);row.append(node('div',name),track,node('b',duration(m)));el('chart').append(row);
  }
  // The first minimum in newest-first history wins a confidence tie.
  const weak=logs.reduce((best,r)=>!best||r.confidence<best.confidence?r:best,null);
  el('weak').textContent=weak?weak.subject:'No ratings yet';
  el('rating').textContent=weak?weak.confidence+'/5 · Lowest recorded rating':'Rate your first session';
  const dates=new Set(logs.map(r=>r.date));
  let streak=0;while(dates.has(day(-streak)))streak++;
  el('streak').textContent=streak+(streak===1?' day':' days');
  const alerts=el('alerts');
  alerts.textContent='';
  alerts.append(node('div',gap>0?'You’re '+words(gap)+' short of this week’s target.':'Weekly goal reached! You studied '+words(minutes)+'.'));
  // Compare calendar days, independent of daylight saving changes.
  let reminders=0;
  for(const name of names){
    const last=logs.find(r=>r.subject===name).date;
    const days=(Date.parse(today)-Date.parse(last))/86400000;
    if(days>=3){
      reminders++;
      alerts.append(node('div','You haven’t studied '+name+' for '+days+' days. Time to revise it!'));
    }
  }
  if(!reminders)alerts.append(node('div',logs.length?'You’ve studied every logged subject in the last 3 days.':'Log your subjects to get revision reminders.'));
  showHistory(logs,names);
}
function showHistory(logs,names){
  const subject=el('filter').value,from=el('from').value,to=el('to').value;
  const matches=logs.filter(r=>(!subject||r.subject===subject)&&(!from||r.date>=from)&&(!to||r.date<=to));
  el('results').textContent=matches.length+' of '+logs.length+' sessions';
  const box=el('records');box.textContent='';
  if(!matches.length)box.append(node('p',from&&to&&from>to?'Choose a start date on or before the end date.':logs.length?'No matching sessions. Try clearing the filters.':'Log your first session or try the sample data above.'));
  for(const r of matches){
    const row=node('div',undefined,'record'),title=node('div'),dot=node('span',undefined,'dot');
    dot.style.background=palette[names.indexOf(r.subject)%palette.length];
    title.append(dot,node('b',r.subject));
    if(r.topic)title.append(node('br'),node('span',r.topic));
    const actions=node('div',undefined,'actions'),edit=node('button','Edit'),del=node('button','Delete','danger');
    edit.onclick=()=>openEntry(r);
    del.onclick=()=>{editing=r.id;el('warning').textContent='Remove '+r.subject+' · '+r.minutes+' minutes on '+r.date+'?';openModal('remove','Delete session?')};
    actions.append(edit,del);
    row.append(title,node('div',shortDate(r.date)+' '+r.date.slice(0,4)),node('b',r.minutes+' min'),node('div','Confidence '+r.confidence+'/5'),actions);
    box.append(row);
  }
}
function openModal(form,title){
  priorFocus=document.activeElement;
  for(const id of ['entry','goalForm','remove'])el(id).hidden=id!==form;
  el('error').textContent='';el('heading').textContent=title;el('overlay').hidden=false;
  el(form).querySelector('input,button').focus();
}
function closeModal(){
  el('overlay').hidden=true;
  if(priorFocus)priorFocus.focus();
}
function openEntry(r){
  editing=r?r.id:null;
  el('entry').reset();el('date').value=r?r.date:day();
  if(r)for(const key of ['subject','topic','minutes','confidence'])el(key).value=r[key];
  openModal('entry',r?'Edit session':'Log session');
}
el('add').onclick=()=>openEntry();
el('close').onclick=closeModal;
document.onkeydown=e=>{if(e.key==='Escape'&&!el('overlay').hidden)closeModal()};
el('entry').onsubmit=e=>{
  e.preventDefault();
  const date=el('date').value,minutes=Number(el('minutes').value),confidence=Number(el('confidence').value);
  let subject=el('subject').value.trim().replace(/\s+/g,' ');
  const topic=el('topic').value.trim();
  const same=state.logs.find(r=>r.subject.toLowerCase()===subject.toLowerCase());
  if(same)subject=same.subject;
  if(!subject||!date||date>day()||iso(localDate(date))!==date||!Number.isInteger(minutes)||minutes<1||minutes>1440||![1,2,3,4,5].includes(confidence)){
    el('error').textContent='Enter a subject, a valid past or current date, 1–1440 whole minutes and a rating.';return;
  }
  const logs=state.logs.filter(r=>r.id!==editing);
  if(total(logs.filter(r=>r.date===date))+minutes>1440){
    el('error').textContent='That would exceed 24 hours in one day.';return;
  }
  logs.push({id:editing||Date.now(),date,subject,minutes,confidence,topic});
  resetFilters();update({...state,logs});
};
el('remove').onsubmit=e=>{e.preventDefault();update({...state,logs:state.logs.filter(r=>r.id!==editing)})};
el('goal').onclick=()=>{el('amount').value=state.goal;openModal('goalForm','Set weekly goal')};
el('goalForm').onsubmit=e=>{
  e.preventDefault();const goal=Number(el('amount').value);
  if(goal>=0.1&&goal<=168)update({...state,goal});
};
function resetFilters(){for(const id of ['filter','from','to'])el(id).value=''}
for(const id of ['filter','from','to'])el(id).onchange=render;
el('clear').onclick=()=>{resetFilters();render()};
el('demo').onclick=()=>{
  if(state.logs.length)return;
  const samples=[['Maths','Algebra',45,3,0],['English','Poetry',30,4,1],['Maths','Geometry',45,4,2],['Science','Light',60,2,3]];
  resetFilters();
  update({...state,logs:samples.map(([subject,topic,minutes,confidence,ago],i)=>({subject,topic,minutes,confidence,date:day(-ago),id:Date.now()-i}))});
};
let lastDay=day();
setInterval(()=>{if(day()!==lastDay){lastDay=day();render()}},30000);
render();
