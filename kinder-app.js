import {firebaseConfig} from './firebase-config.js?v=20261016-kinder-dependency-cache-bust-2';
import {BATTLES} from './questions.js?v=20261016-kinder-dependency-cache-bust-2';
import {MATH_BATTLES,MATH_EXAM_BATTLE,MATH_RATIONAL_EXAM_BATTLE,MATH_PROPORTIONAL_EXAM_BATTLE,MATH_PROPORTIONAL_CLASSWORKS,MATH_PROPORTIONAL_PRACTICE_BLOCKS,PROPORTIONAL_WORKSHEET_CARDS,PROPORTIONAL_FLASH_CARDS} from './math-questions.js?v=20261016-kinder-dependency-cache-bust-2';
import {FRACTION_MODULES} from './fractions-data.js?v=20261016-kinder-dependency-cache-bust-2';
import {WRITING_TASKS,WRITING_BATTLE} from './writing-data.js?v=20261016-room-question-sync-20261016';
import {GRAMMAR} from './grammar-data.js?v=20261030-st1-task2-order';
import {READING_TEXT_EN,READING_TEXT_DE,READING_ILLUSTRATION,READING_QUIZ} from './reading-data.js?v=20261016-room-question-sync-20261016';
import {LISTENING_QUESTIONS,LISTENING_TOTAL_POINTS,listeningIsCorrect,listeningControls,listeningAnswerValue,listeningTaskImage} from './listening-data.js?v=listening-worksheet-20261016c';
import {VOCAB_STATION2_IMAGES} from './vocab-station2-data.js?v=20261124-st2-vocab-images';
import {VOCAB_STATION1_PAGES} from './vocab-station1-images.js?v=20261124-st1-vocab-pages';
import {GRAMMAR_ST1_PAGES} from './grammar-station1-images.js?v=20261124-grammar-st1-clean';
import {GRAMMAR_ST2_PAGES} from './grammar-station2-images.js?v=20261124-grammar-st2-clean2';
import {LISTENING_ST1_PAGES} from './listening-station1-images.js?v=20261124-listening-danny1';
import {BLACK_DINNER_PAGES} from './black-dinner-images.js?v=20261124-reading-black-dinner2';
import {WRITING_ST1_IMAGES} from './writing-st1-images.js?v=20261124-writing-st1-fix2';
let initializeApp,getAuth,signInAnonymously,onAuthStateChanged;
let getDatabase,ref,onValue,get,set,update,runTransaction,remove;
const RATIONAL_MATH_TITLES=['Rationale Zahlen · Aufgabe 1','Rationale Zahlen · Aufgabe 2','Rationale Zahlen · Aufgabe 3','Rationale Zahlen · Aufgabe 4'];

const app=document.querySelector('#app'),status=document.querySelector('#status');function disableChildTextAssist(){app.querySelectorAll('input,textarea').forEach(field=>{field.setAttribute('autocomplete','off');field.setAttribute('autocorrect','off');field.setAttribute('autocapitalize','off');field.setAttribute('spellcheck','false');});}new MutationObserver(disableChildTextAssist).observe(app,{childList:true,subtree:true});disableChildTextAssist();
const names=['Luca','Talea','Nele', 'Semir'];
const VOCAB_QUESTION_MS=8000,OTHER_QUESTION_MS=15000,REVEAL_MS=3000;
const ADMIN_UID='M41x9WNoHAfqpSmyrztAgf2IZYC3';
let resetUnsubscribe=null,resetState={},resetReady=false;
let db,uid='',code='',role='',slot='',room=null,unsubscribe=null,solo=null,joinExpectedRoomType='';
let auth=null,authSignInPromise=null,firebaseInitPromise=null;
let gbCode='',gbRole='',gbSlot='',gbRoom=null,gbOff=null,gbTimer=null,gbDraft='',gbDraftKey='',wbDraft='',wbDraftKey='';
let clock=null,busy=false,previousStageKey='',lastClockText='';
let listeningRun=null,listeningSyncWarned=false,readingLearningSyncWarned=false,writingIndex=0,writingModelVisible=false,writingSyncTimer=null;
let readingBattleLanguage='en';
let soloNameReturn='';
let instantSyncWarned=false;
function instantSyncOk(){instantSyncWarned=false;}
function instantSyncError(message){if(!instantSyncWarned){instantSyncWarned=true;msg(message,true);}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mathText=s=>esc(s).replace(/(-?\d+)\s*\/\s*(\d+)/g,(_,n,d)=>`<span style="display:inline-flex;vertical-align:middle;flex-direction:column;align-items:center;line-height:1.05;margin:0 .12em"><span>${n}</span><span style="border-top:1.5px solid currentColor;padding:1px 2px 0">${d}</span></span>`);
const btn=(t,fn,cl='')=>`<button ${cl?`class="${cl}"`:''} data-action="${fn}">${t}</button>`;
const card=s=>`<section class="card">${s}</section>`;
const msg=(s,bad=false)=>{const html=`<p class="${bad?'error':'good'}">${esc(s)}</p>`;status.innerHTML=html;const feedback=document.querySelector('#join-feedback');if(feedback)feedback.innerHTML=html;}
// Erstversuche bleiben pro Kind und Aufgabe lokal gespeichert.
// Die Schluessel sind kompatibel mit der zuvor verwendeten Lernverlauf-Version.
function firstKey(type,id){return `vb2first_${soloName}_${type}_${id}`;}
function firstRead(type,id){try{return JSON.parse(localStorage.getItem(firstKey(type,id))||'null');}catch{return null;}}
function firstCapture(type,id,answers,values,title){
 if(!soloName||firstRead(type,id))return;
 const inputs=values.map(v=>String(v||''));
 const errors=answers?inputs.map((answer,i)=>({position:i+1,answer,correct:(answers[i]||[]).join(' / '),ok:(answers[i]||[]).some(a=>grammarNormalize(a)===grammarNormalize(answer))})).filter(x=>!x.ok):[];
 const record={title,total:inputs.length,correct:answers?inputs.length-errors.length:null,errors,inputs,checkedAt:Date.now(),selfCheck:!answers};
 try{localStorage.setItem(firstKey(type,id),JSON.stringify(record));}catch{}
}
function firstSummary(type,id,values,answers){
 const first=firstRead(type,id);if(!first)return '';
 const current=answers?answers.filter((a,i)=>a.some(x=>grammarNormalize(x)===grammarNormalize(values[i]))).length:null;
 const original=first.selfCheck?'Freie Sätze – Selbstkontrolle':`${Number(first.correct)||0} von ${first.total} richtig`;
 const now=answers?`${current} von ${answers.length} richtig`:'Freie Sätze – Selbstkontrolle';
 const errors=first.selfCheck?'<p>Deine ersten Sätze sind gespeichert.</p>':(first.errors||[]).length?`<details><summary>Fehler des ersten Versuchs (${first.errors.length})</summary>${first.errors.map(x=>`<p><strong>Nr. ${Number(x.position)}:</strong> ${esc(x.answer||'(leer)')} – übe die Lösung in „Das muss ich noch lernen“</p>`).join('')}</details>`:'<p>Beim ersten Versuch alles richtig! 🎉</p>';
 return `<div style="margin:16px 0;padding:14px;border:1px solid #8c86bd;border-radius:12px"><h3>📋 Dein Lernverlauf</h3><p><strong>Erster Versuch:</strong> ${original}</p><p><strong>Aktueller Stand:</strong> ${now}</p>${errors}<p class="muted">Der erste Versuch bleibt auf diesem Handy gespeichert.</p></div>`;
}

// Grammar: Original order of normal exercises; no Diff corner.
// A blank item has prefix/suffix, accepted answers, and optional hint.
// Open sentences are self-checked against examples, not automatically marked wrong.

let grammarStation=null,grammarTask=null;
function grammarKey(st,task){return `vb2grammar_${soloName}_station${st+1}_task${task+1}`;}
function grammarRead(st,task){try{const v=JSON.parse(localStorage.getItem(grammarKey(st,task))||'[]');return Array.isArray(v)?v:[];}catch{return [];}}
function grammarWrite(st,task,v){localStorage.setItem(grammarKey(st,task),JSON.stringify(v));}
function grammarResultKey(st,task){return `vb2grammar_result_${soloName}_station${st+1}_task${task+1}`;}
function grammarReadResult(st,task){try{return JSON.parse(localStorage.getItem(grammarResultKey(st,task))||'null');}catch{return null;}}
function grammarStationProgress(st){const total=GRAMMAR[st].tasks.length,done=GRAMMAR[st].tasks.filter((_,i)=>grammarReadResult(st,i)?.finished).length;return {done,total};}
async function saveGrammarSeriesResult(st){
 const tasks=GRAMMAR[st].tasks.map((_,i)=>grammarReadResult(st,i));
 const completed=tasks.filter(result=>result?.finished),maxScore=GRAMMAR[st].tasks.reduce((sum,task)=>sum+(task.items?.length||0),0),correct=completed.reduce((sum,result)=>sum+(Number(result.score)||0),0),now=Date.now(),activity=`grammar${st+1}`;
 if(!db||!uid||!soloName)throw new Error('Keine Online-Verbindung zur Ergebnisspeicherung.');
 const result={name:soloName,activity,done:completed.length,total:tasks.length,completedTasks:completed.length,taskCount:tasks.length,correct,score:correct,maxScore,finished:completed.length===tasks.length,updatedAt:now,timestamp:now,tasks:tasks.map((task,i)=>({task:i+1,finished:!!task?.finished,score:Number(task?.score)||0,maxScore:Number(task?.maxScore)||0,attempted:Number(task?.attempted)||0,updatedAt:Number(task?.updatedAt)||now,draftAnswers:grammarRead(st,i),draftUpdatedAt:grammarDraftTimesRead(st,i),draftPrompts:GRAMMAR[st].tasks[i].items?GRAMMAR[st].tasks[i].items.map(item=>String(item[0])+' _____ '+String(item[1])):(GRAMMAR[st].tasks[i].prompts||[]) }))};
 await set(ref(db,`englishSeriesResults/${uid}/${soloName}/${activity}`),result);
 return {complete:result.finished,done:completed.length,total:tasks.length,result};
}
function grammarNormalize(v){return String(v||'').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');}
function grammarMenu(){grammarCollect();if(!soloName){soloChooseName();return;}grammarStation=null;grammarTask=null;app.innerHTML=card(`<h2>📘 Grammatik · ${esc(soloName)}</h2><p>Wähle Station 1 oder 2. Die Aufgaben stehen in der Reihenfolge des Arbeitsblatts. Ohne Diff corner.</p><div class="buttons">${btn('Station 1 · Aufgaben 1–4','grammarStation0')}${btn('Station 2 · Aufgaben 1–7','grammarStation1')}</div>`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));}
function grammarStationMenu(st){grammarCollect();grammarStation=st;grammarTask=null;const s=GRAMMAR[st],progress=grammarStationProgress(st);app.innerHTML=card(`<h2>📘 ${esc(s.title)}</h2><p>Tippe die englischen Antworten selbst ein. Deine Eingaben erscheinen sofort live. Freie Sätze werden anhand von Beispielen selbst kontrolliert.</p><p class="muted">Di
e Live-Ansicht zeigt auch ungeprüfte Zwischenstände. „Prüfen“ ist nur für die Rückmeldung und Punkteauswertung nötig. Freie Schreibaufgaben zählen als bearbeitet; gewertet werden die automatisch prüfbaren Antworten.</p>${s.tasks.map((t,i)=>{const done=!!grammarReadResult(st,i)?.finished;return `<div class="player"><strong>${esc(t.title)}</strong><div class="buttons">${btn(done?'✅ Aufgabe geprüft · erneut öffnen':'Aufgabe öffnen',`grammarTask${i}`)}</div></div>`;}).join('')}`)+card(btn('Zur Grammatik-Auswahl','grammarMenu','alt'));}
function grammarDraftTimesKey(st,task){return 'vb2grammar_times_'+soloName+'_station'+(st+1)+'_task'+(task+1);}
function grammarDraftTimesRead(st,task){try{const values=JSON.parse(localStorage.getItem(grammarDraftTimesKey(st,task))||'[]');return Array.isArray(values)?Array.from({length:values.length},(_,index)=>Number(values[index])||0):[];}catch{return [];}}
function grammarCollect(){
 if(grammarStation===null||grammarTask===null)return;
 const fields=Array.from(document.querySelectorAll('[data-grammar]'));if(!fields.length)return;
 const previous=grammarRead(grammarStation,grammarTask),answers=fields.map(el=>el.value),times=grammarDraftTimesRead(grammarStation,grammarTask),now=Date.now();
 answers.forEach((answer,index)=>{if(String(answer||'')!==String(previous[index]||'')||(String(answer||'').trim()&&!Number(times[index])))times[index]=now;});
 grammarWrite(grammarStation,grammarTask,answers);try{localStorage.setItem(grammarDraftTimesKey(grammarStation,grammarTask),JSON.stringify(times));}catch{}
 void syncGrammarDraft(grammarStation,grammarTask,answers,times);
}
const grammarDraftQueues=[Promise.resolve(),Promise.resolve()];
function syncGrammarDraft(st,task,answers=grammarRead(st,task),draftUpdatedAt=grammarDraftTimesRead(st,task)){
 const snapshot=answers.map(value=>String(value||'')),times=[...draftUpdatedAt],previous=grammarDraftQueues[st]||Promise.resolve();
 const next=previous.catch(()=>{}).then(()=>saveGrammarDraft(st,task,snapshot,times));grammarDraftQueues[st]=next.catch(()=>{});return next;
}
async function saveGrammarDraft(st,task,answers,draftUpdatedAt){
 if(!db||!uid||!soloName)return false;
 const activity='grammar'+(st+1),path='englishSeriesResults/'+uid+'/'+soloName+'/'+activity,now=Date.now(),definition=GRAMMAR[st].tasks[task];
 const tasks=GRAMMAR[st].tasks.map((_,i)=>{const result=grammarReadResult(st,i),values=i===task?answers:grammarRead(st,i),times=i===task?draftUpdatedAt:grammarDraftTimesRead(st,i);return {task:i+1,finished:!!result?.finished,score:Number(result?.score)||0,maxScore:Number(result?.maxScore)||0,attempted:Number(result?.attempted)||0,updatedAt:Number(result?.updatedAt)||now,draftAnswers:values,draftUpdatedAt:times};});
 const completed=tasks.filter(x=>x.finished).length,maxScore=GRAMMAR[st].tasks.reduce((sum,item)=>sum+(item.items?.length||0),0),correct=tasks.reduce((sum,item)=>sum+item.score,0);
 try{
  await set(ref(db,path),{name:soloName,activity,done:completed,total:tasks.length,completedTasks:completed,taskCount:tasks.length,correct,score:correct,maxScore,finished:completed===tasks.length,updatedAt:now,timestamp:now,tasks});
  const prompts=definition.items?definition.items.map(item=>String(item[0])+' _____ '+String(item[1])):(definition.prompts||[]);
  touchLearningActivity(soloName,'english_grammar_'+(st+1)+'_task'+(task+1),{taskTitle:definition.title||('Aufgabe '+(task+1)),done:answers.filter(value=>String(value||'').trim()).length,total:answers.length,status:'Eingaben automatisch gespeichert',draftAnswers:answers,draftUpdatedAt:draftUpdatedAt,draftPrompts:prompts});
  instantSyncOk();return true;
 }catch(e){instantSyncError('Grammatik-Zwischenstand noch nicht online: '+e.message);return false;}
}
function grammarRender(st,task,checked=false,reveal=false){
 if(!soloName){soloChooseName();return;}grammarStation=st;grammarTask=task;
 if(!checked&&!reveal&&!grammarRead(st,task).length)grammarWrite(st,task,[]);
  const t=GRAMMAR[st].tasks[task],values=grammarRead(st,task),isOpen=!!t.open;
 const inputStyle='box-sizing:border-box;display:block;width:100%;max-width:100%;min-height:42px;margin:6px 0 8px;padding:8px 10px;border-radius:8px;background:#fff;color:#17152b;font-size:16px;line-height:1.3';
 let content='';
 if(t.items){
  content=t.items.map(([before,after,answers],i)=>{
   const val=String(values[i]||''),ok=answers.some(a=>grammarNormalize(a)===grammarNormalize(val));
   return `<div style="margin:12px 0;line-height:1.5;overflow-wrap:break-word"><strong>${i+1}.</strong> ${esc(before)}<input data-grammar="${i}" aria-label="Aufgabe ${i+1}" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(val)}" style="${inputStyle};border:2px solid ${checked?(ok?'#6ee7a8':'#ff8d8d'):'#8c86bd'}">${esc(after)}${reveal&&!ok?`<div style="margin:5px 0 10px;padding:9px 11px;background:#e7f9e9;color:#173c26;border-radius:9px;font-weight:750">💡 Richtige Lösung: ${esc(answers.join(' / '))}</div>`:''}</div>`;
  }).join('');
 }else{
  content=t.open.map((example,i)=>`<div style="margin:14px 0"><label style="display:block;margin-bottom:5px"><strong>${i+1}.</strong> ${esc(t.prompts?.[i]||'Schreibe einen vollständigen englischen Satz.')}</label><textarea data-grammar="${i}" rows="2" spellcheck="false" style="box-sizing:border-box;width:100%;max-width:100%;min-height:44px;padding:9px;border:2px solid #8c86bd;border-radius:9px;font-size:16px;background:white;color:#17152b">${esc(values[i]||'')}</textarea>${reveal?`<p class="muted">Musterlösung: <strong>${esc(example)}</strong></p>`:''}</div>`).join('');
 }
 const total=t.items?.length||t.open.length,correct=t.items?t.items.filter((x,i)=>x[2].some(a=>grammarNormalize(a)===grammarNormalize(values[i]))).length:0;
 const worksheetImage=st===1&&task===0?'<figure style="margin:14px 0;text-align:center;background:#fff;padding:10px;border-radius:12px"><img src="./grammar2-linda.svg?v=1" alt="Linda als Ärztin im Gespräch mit einem Patienten" style="display:block;width:min(100%,260px);height:auto;margin:auto"></figure>':st===0&&task===2?'<figure style="margin:14px 0;padding:8px;background:#fff;border-radius:12px;overflow:hidden"><img src="./grammar1-task3.jpg?v=20261022-1" alt="Grammatik 1, Aufgabe 3: Reflexivpronomen" loading="lazy" style="display:block;width:100%;height:auto;max-width:100%;border-radius:8px"></figure>':st===0&&task===3?'<figure style="margin:14px 0;padding:8px;background:#fff;border-radius:12px;overflow:hidden"><img src="./grammar1-task4.jpg?v=20261022-1" alt="Grammatik 1, Aufgabe 4: Vier Sätze über Rugby mit Adjektiven und Adverbien" loading="lazy" style="display:block;width:100%;height:auto;max-width:100%;border-radius:8px"></figure>':st===1&&task===1?'<figure style="margin:14px -8px;padding:4px;background:#fff;border-radius:12px;overflow:hidden"><img src="./grammar2-task2.png?v=20261027-1" alt="Grammatik 2, Aufgabe 2: Megan works for the emergency services. Make sentences." loading="lazy" style="display:block;width:100%;height:auto;max-width:100%;min-height:250px;object-fit:contain;border-radius:8px"></figure>':st===1&&task===2?'<figure style="margin:14px 0;padding:8px;background:#fff;border-radius:12px;overflow:hidden"><img src="./grammar2-task3.png?v=20261027-1" alt="Grammatik 2, Aufgabe 3: What has happened? Write six sentences in the present perfect." loading="lazy" style="display:block;width:100%;height:auto;max-width:100%;border-radius:8px"></figure>':st===1&&task===3?'<figure style="margin:14px 0;padding:8px;background:#fff;border-radius:12px;overflow:hidden"><img src="./grammar2-task4.png?v=20261027-1" alt="Grammatik 2, Aufgabe 4: Complete the sentences using the present perfect." loading="lazy" style="display:block;width:100%;height:auto;max-width:100%;border-radius:8px"></figure>':'';
 app.innerHTML=(st===1?`<style id="grammar2-learning-theme">#grammar2-learning-panel{background:#eaf6ec!important;color:#193e2d!important;border:2px solid #8bc7a0!important;border-radius:16px;padding:12px} #grammar2-learning-panel .card,#grammar2-learning-panel article,#grammar2-learning-panel section{background:#f6fff7!important;color:#193e2d!important;border-color:#a4d4b2!important;box-shadow:none!important} #grammar2-learning-panel .muted{color:#426b53!important} #grammar2-learning-panel h2,#grammar2-learning-panel h3,#grammar2-learning-panel p,#grammar2-learning-panel label{color:#193e2d!important} #grammar2-learning-panel input,#grammar2-learning-panel textarea{background:#fff!important;color:#142d1e!important}</style><div id="grammar2-learning-panel">`:"")+card(`<div style="background:#168e7c;color:white;padding:10px 14px;border-radius:10px;font-weight:800;margin-bottom:14px">📖 Grammatik ${st+1} – Lernen</div><h2>📘 ${esc(GRAMMAR[st].title)}</h2><h3>${esc(t.title)}</h3>${t.intro?`<p>${esc(t.intro)}</p>`:''}${t.example?`<p class="muted">Example: ${esc(t.example)}</p>`:''}<p class="muted">${isOpen?'Schreibe eigene englische Sätze.':'Trage die richtige englische Form ein.'} Deine Eingaben werden sofort online übertragen. „Prüfen“ ist nur für die Rückmeldung und Punkteauswertung nötig.</p>${checked?`<p class="good"><strong>${isOpen?'Deine Sätze sind gespeichert.':`${correct} von ${total} richtig. Verbessere die roten Felder selbst.`}</strong></p>`:''}${worksheetImage}${content}${firstSummary('grammar',st+'_'+task,values,t.items?.map(x=>x[2])||null)}<div class="buttons">${btn(isOpen?'✅ Eingaben auswerten':'✅ Antworten auswerten','grammarCheck')}${btn('🔄 Eingaben leeren','grammarClear','alt')}</div>`).replace('<section class="card">',st===1?'<section class="card" style="background:#f6fff7!important;color:#193e2d!important;background-image:none!important">':'<section class="card">')+(st===1?'</div>':'')+card(btn('Zur Aufgabenübersicht','grammarBack','alt'));void syncGrammarDraft(st,task,values);
}
async function autoCheckGrammarInput(input){
 if(!input||!soloName||grammarStation===null||grammarTask===null||!learningTimeIsOpen())return;
 const st=grammarStation,taskIndex=grammarTask,index=Number(input.dataset.grammar),task=GRAMMAR[st]?.tasks?.[taskIndex],item=task?.items?.[index];
 const submittedAnswer=String(input.value||'').trim();if(!item||!submittedAnswer)return;
 const normalizedSubmitted=grammarNormalize(submittedAnswer);if(item[2].some(answer=>grammarNormalize(answer).startsWith(normalizedSubmitted))&&!item[2].some(answer=>grammarNormalize(answer)===normalizedSubmitted))return;
 const exercise=`english_grammar_${st+1}_task${taskIndex+1}`,topic=GRAMMAR[st].title+' · '+task.title,prompt=`${item[0]} _____ ${item[1]}`;
 const correct=item[2].some(answer=>grammarNormalize(answer)===grammarNormalize(submittedAnswer));
 await recordLearningError(soloName,'english',exercise,index,topic,{prompt,accepted:item[2],submittedAnswer},correct);
}
async function grammarCheck(){
 if(grammarStation===null||grammarTask===null)return;
 grammarCollect();
 await syncGrammarDraft(grammarStation,grammarTask,grammarRead(grammarStation,grammarTask),grammarDraftTimesRead(grammarStation,grammarTask));
 const st=grammarStation,taskIndex=grammarTask,t=GRAMMAR[st].tasks[taskIndex],exercise=`english_grammar_${st+1}_task${taskIndex+1}`,values=grammarRead(st,taskIndex),correct=t.items?t.items.filter((item,index)=>item[2].some(a=>grammarNormalize(a)===grammarNormalize(values[index]))).length:0,attempted=values.filter(value=>String(value||'').trim()).length,now=Date.now();
 if(!attempted){msg('Gib zuerst mindestens eine Antwort ein.',true);return;}
 if(t.items){
  const topic=GRAMMAR[st].title+' · '+t.title;
  const saved=await Promise.all(t.items.map((item,index)=>{const submitted=String(values[index]||'').trim();if(!submitted)return true;const prompt=`${item[0]} _____ ${item[1]}`;return recordLearningError(soloName,'english',exercise,index,topic,{prompt,accepted:item[2],submittedAnswer:submitted},item[2].some(a=>grammarNormalize(a)===grammarNormalize(submitted)));}));
  if(saved.some(value=>value!==true)){msg('Die Antworten wurden nicht vollständig online gespeichert. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 }else{
  const saved=await updateDailySubmittedAnswers(soloName,'english',now,exercise,values.map((value,index)=>String(value||'').trim()?String(index):'').filter(Boolean));
  if(!saved){msg('Die Antworten wurden nicht online gezählt. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 }
 const resultKey=grammarResultKey(st,taskIndex),previousResult=localStorage.getItem(resultKey);
 localStorage.setItem(resultKey,JSON.stringify({score:correct,maxScore:t.items?.length||0,attempted,finished:true,updatedAt:now}));
 firstCapture('grammar',st+'_'+taskIndex,t.items?.map(x=>x[2])||null,values,GRAMMAR[st].title+' · '+t.title);
 try{
  const result=await saveGrammarSeriesResult(st);
  grammarRender(st,taskIndex,true);
  msg(`Grammatik ${st+1}: Aufgabe geprüft (${result.done} von ${result.total}). Die Tageszählung ist online gespeichert.`);
 }catch(error){
  if(previousResult===null)localStorage.removeItem(resultKey);else localStorage.setItem(resultKey,previousResult);
  grammarRender(st,taskIndex,false);
  msg(`Grammatik-Ergebnis noch nicht online gespeichert: ${error.message}`,true);
 }
}
function grammarReveal(){return;}
function grammarClear(){if(grammarStation===null||grammarTask===null)return;grammarWrite(grammarStation,grammarTask,[]);grammarRender(grammarStation,grammarTask);}

const key='vb2solo';
const SOLO_NAMES=['Luca','Talea','Nele', 'Semir'];
const RANKED_NAMES=['Luca','Talea','Nele', 'Semir'];
const DAILY_COUNTER_OVERRIDES={'2026-11-03':{english:{Luca:{count:50,baselineAnswers:36},Talea:{count:6,baselineAnswers:4}}},'2026-11-05':{english:{Luca:{count:111,baselineAnswers:66}}},'2026-11-06':{english:{Luca:{count:26,baselineAnswers:26}}},'2026-11-15':{english:{Nele:{count:145,baselineAnswers:145}}}};
const DAILY_WIN_EXCLUDED_DAYS={'2026-11-02':'Lern- und Battle-Antworten sind an diesem Tag nicht verlässlich getrennt; der Tagessieg wurde manuell Luca gutgeschrieben.'};
const DAILY_WINNER_OVERRIDES={}; const DAILY_WINNER_DAY_OVERRIDES={'2026-11-02':['Luca'],'2026-11-03':['Luca'],'2026-11-04':['Luca'],'2026-11-05':['Luca'],'2026-11-06':['Luca'],'2026-11-07':['Talea'],'2026-11-09':['Talea'],'2026-11-10':['Luca'] ,'2026-11-13':['Luca'],'2026-12-01':['Luca']};
function applyDailyCounterOverride(totals,dayKey,subject){for(const [name,setting] of Object.entries(DAILY_COUNTER_OVERRIDES[dayKey]?.[subject]||{})){const row=totals[name]||(totals[name]={name,attempts:0,checkedAttempts:0,mistakes:0}),count=Number(typeof setting==='number'?setting:setting?.count)||0,baselineAnswers=Number(typeof setting==='number'?0:setting?.baselineAnswers)||0,current=Number(row.attempts)||0;row.attempts=count+Math.max(0,current-baselineAnswers);row.manualAdjustment=true;}}
let activitySyncWarned=false;
const activeLearningRunIds=new Map();
function activityPeriodKeys(timestamp=Date.now()){

 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(timestamp)).map(x=>[x.type,x.value]));
 const year=Number(parts.year),month=Number(parts.month),day=Number(parts.day),date=new Date(Date.UTC(year,month-1,day));
 const isoDay=date.getUTCDay()||7;date.setUTCDate(date.getUTCDate()+4-isoDay);
 const weekYear=date.getUTCFullYear(),yearStart=new Date(Date.UTC(weekYear,0,1)),week=Math.ceil((((date-yearStart)/86400000)+1)/7);
 return {dayKey:`${parts.year}-${parts.month}-${parts.day}`,weekKey:`${weekYear}-W${String(week).padStart(2,'0')}`};
}
function isoWeekDays(weekKey){const match=String(weekKey||'').match(/^(\d{4})-W(\d{2})$/);if(!match)return [];const year=Number(match[1]),week=Number(match[2]),jan4=new Date(Date.UTC(year,0,4)),weekday=jan4.getUTCDay()||7,monday=new Date(Date.UTC(year,0,4-(weekday-1)+(week-1)*7));return Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setUTCDate(d.getUTCDate()+i);return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')}`;});}
let dailyLeaderboardSyncWarned=false;
const falsePositiveCleanupDone=new Set();
function dailyAnswerItemKey(index,prompt){
 const clean=String(prompt||"").trim().toLowerCase().replace(/\s+/g," ");
 let hash=2166136261;
 for(let i=0;i<clean.length;i++){hash^=clean.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return String(index).replace(/[^A-Za-z0-9_-]/g,"_")+"_"+(hash>>>0).toString(36);
}
function isRemovedVocabBattleActivity(activity,key=''){const id=String(typeof activity==='string'?activity:activity?.originalActivity||activity?.id||activity?.activity||'');return /^english_vocab_battle[123]$/.test(id)||/^vocab_[123]$/.test(id)||/(?:^|_)vocab_[123](?:_|$)/.test(id)||/(?:^|_)english_vocab_battle[123](?:_|$)/.test(String(key||''));}
const DAILY_COUNT_WINDOW_START_DAY='2026-11-16';
function isWithinDailyCountWindow(timestamp,dayKey){
 if(!dayKey||dayKey<DAILY_COUNT_WINDOW_START_DAY)return true;
 if(!Number(timestamp))return false;
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(Number(timestamp))).map(x=>[x.type,x.value]));
 const seconds=(Number(parts.hour)||0)*3600+(Number(parts.minute)||0)*60+(Number(parts.second)||0);
 return seconds>=23400&&seconds<=75600;
}
function learningTimeIsOpen(timestamp=Date.now()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(Number(timestamp))).map(x=>[x.type,x.value]));
 const seconds=(Number(parts.hour)||0)*3600+(Number(parts.minute)||0)*60+(Number(parts.second)||0);
 return seconds>=23400&&seconds<=75600;
}
function normalizeLearningAnswerForCount(value){return String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en');}
function uniqueLearningAnswerEvents(events){
 const unique=new Map();
 for(const [eventId,item] of Object.entries(events||{})){
  if(item?.attempted!==true||!normalizeLearningAnswerForCount(item?.submittedAnswer))continue;
  const at=Math.max(Number(item.checkedAt)||0,Number(item.eventAt)||0,Number(item.resolvedAt)||0),dayKey=String(item.dayKey|| (at?activityPeriodKeys(at).dayKey:'')),runId=String(item.runId||'legacy:'+eventId),index=String(item.index??''),signature=[dayKey,runId,index].join('|'),old=unique.get(signature),hadWrong=Boolean(item.correct===false||Number(item.lastWrongAt)>0);
  if(!old||at>=old.at)unique.set(signature,{eventId,item,at,hadWrong:Boolean(old?.hadWrong||hadWrong)});
  else if(hadWrong)old.hadWrong=true;
 }
 return Object.fromEntries([...unique.values()].map(({eventId,item,hadWrong})=>[eventId,{...item,_countHadWrong:hadWrong}]));
}
function dailyProgressFromActivity(activity,dayKey){
 const progress={};
 for(const [exercise,entry] of Object.entries(activity||{})){
  if(isRemovedVocabBattleActivity(exercise))continue;
  let exerciseUpdatedAt=0;const items={},checks=entry?.answerChecks&&typeof entry.answerChecks==="object"?entry.answerChecks:{},events=uniqueLearningAnswerEvents(entry?.answerEvents||{}),eventsByIndex=new Set();
  const latestEventsByIndex=new Map();
  for(const [eventId,item] of Object.entries(events)){
   if(item?.attempted!==true||!String(item?.submittedAnswer||'').trim())continue;
   const checkedAt=Number(item.checkedAt)||Number(item.eventAt)||0,wrongAt=Number(item.lastWrongAt)||0;
   exerciseUpdatedAt=Math.max(exerciseUpdatedAt,checkedAt);if(!isWithinDailyCountWindow(checkedAt,dayKey))continue;
   const touchedToday=item.dayKey===dayKey||(checkedAt>0&&activityPeriodKeys(checkedAt).dayKey===dayKey);if(!touchedToday)continue;
   const index=String(item.index??eventId),old=latestEventsByIndex.get(index);
   if(!old||checkedAt>=old.checkedAt)latestEventsByIndex.set(index,{item,checkedAt,wrongAt});
  }
  for(const [index,event] of latestEventsByIndex){
   const {item,checkedAt,wrongAt}=event,key='attempt_'+dailyAnswerItemKey(index,item.prompt||item.topic||exercise);
   items[key]={count:1,mistakes:item.correct===false||item._countHadWrong===true?1:(wrongAt>0&&activityPeriodKeys(wrongAt).dayKey===dayKey?1:0),answerIndex:index,updatedAt:checkedAt};
   eventsByIndex.add(index);
  }
  for(const [index,item] of Object.entries(checks)){
   if(item?.attempted!==true||!String(item?.submittedAnswer||'').trim()||(item.eventId&&events[item.eventId]))continue;
   const checkedAt=Number(item.checkedAt)||0,wrongAt=Number(item.lastWrongAt)||0;exerciseUpdatedAt=Math.max(exerciseUpdatedAt,checkedAt);if(!isWithinDailyCountWindow(checkedAt,dayKey))continue;
   const touchedToday=item.dayKey===dayKey||(checkedAt>0&&activityPeriodKeys(checkedAt).dayKey===dayKey);
   if(!touchedToday)continue;
   const key="legacy_"+dailyAnswerItemKey(index,item.prompt||item.topic||"");
   items[key]={count:1,mistakes:item.correct===false?1:0,answerIndex:String(index),updatedAt:checkedAt};
  }
  for(const [index,item] of Object.entries(entry?.errorItems||{})){
   const check=checks[index],checkAt=Number(check?.checkedAt)||0,checkToday=check?.attempted===true&&(check.dayKey===dayKey||(checkAt>0&&activityPeriodKeys(checkAt).dayKey===dayKey));
   if(checkToday||eventsByIndex.has(String(index))||item?.attempted!==true||!String(item?.submittedAnswer||'').trim()||item?.source==='battle'||item?.source==='live_battle'||isFalsePositiveResolvedLearningRecord(item))continue;
   const wrongAt=Number(item.lastWrongAt)||0,resolvedAt=Number(item.resolvedAt)||0;exerciseUpdatedAt=Math.max(exerciseUpdatedAt,wrongAt,resolvedAt);
   const touchedToday=item.dayKey===dayKey||(wrongAt>0&&activityPeriodKeys(wrongAt).dayKey===dayKey)||(resolvedAt>0&&activityPeriodKeys(resolvedAt).dayKey===dayKey);
   if(!touchedToday||!isWithinDailyCountWindow(wrongAt||resolvedAt,dayKey))continue;
   const key="legacy_"+dailyAnswerItemKey(index,item.prompt||item.topic||"");
   items[key]={count:1,mistakes:wrongAt>0&&activityPeriodKeys(wrongAt).dayKey===dayKey?1:0,answerIndex:String(index),updatedAt:Math.max(wrongAt,resolvedAt)};
  }
  const totals=dailyProgressCounts({[exercise]:{items}}),count=totals.checked,mistakes=totals.mistakes;
  if(count)progress[exercise]={count,mistakes,items,updatedAt:exerciseUpdatedAt||Date.now()};
 }
 return progress;
}
function dailyExerciseAnswerTotals(entry){
 const items=entry?.items&&typeof entry.items==='object'?entry.items:null;
 if(!items||Object.keys(items).length===0)return {checked:Math.max(0,Math.floor(Number(entry?.count)||0)),mistakes:Math.max(0,Math.floor(Number(entry?.mistakes)||0))};
 const byIndex=new Map();
 for(const [key,item] of Object.entries(items)){
  if(Math.max(0,Math.floor(Number(item?.count)||0))<=0)continue;
  const parsed=/^(?:legacy_|draft_|submitted_)?([0-9]+)_/.exec(key);
  const index=item?.answerIndex!==undefined&&item?.answerIndex!==null&&String(item.answerIndex)!==''?String(item.answerIndex):(parsed?parsed[1]:key);
  const updatedAt=Number(item?.updatedAt)||Number(item?.checkedAt)||0;
  const candidate={updatedAt,mistakes:Number(item?.mistakes)>0?1:0},old=byIndex.get(index);
  if(!old||updatedAt>old.updatedAt)byIndex.set(index,candidate);
  else if(updatedAt===old.updatedAt)old.mistakes=Math.max(old.mistakes,candidate.mistakes);
 }
 return {checked:byIndex.size,mistakes:[...byIndex.values()].reduce((sum,item)=>sum+item.mistakes,0)};
}
function dailyProgressCounts(progress){
 let checked=0,mistakes=0;
 for(const [exercise,entry] of Object.entries(progress||{})){
  if(isRemovedVocabBattleActivity(exercise))continue;
  const totals=dailyExerciseAnswerTotals(entry);checked+=totals.checked;mistakes+=totals.mistakes;
 }
 return {checked,mistakes:Math.min(checked,mistakes)};
}
function dailySubmittedCount(progress,checkedProgress={}){
 let total=0;
 for(const [exercise,entry] of Object.entries(progress||{})){
  if(isRemovedVocabBattleActivity(exercise))continue;
  const checkedIndexes=new Set();
  for(const [key,item] of Object.entries(checkedProgress?.[exercise]?.items||{})){
   if(Math.max(0,Math.floor(Number(item?.count)||0))<=0)continue;
   const parsed=/^(?:legacy_|attempt_)?([0-9]+)_/.exec(key);
   checkedIndexes.add(String(item?.answerIndex??(parsed?parsed[1]:key)));
  }
  const items=entry?.items&&typeof entry.items==='object'?entry.items:null;
  if(!items){total+=Math.max(0,Math.floor(Number(entry?.count)||0));continue;}
  const counted=new Set();
  for(const [key,item] of Object.entries(items)){
   if(Math.max(0,Math.floor(Number(item?.count)||0))<=0)continue;
   const parsed=/^(?:legacy_|draft_|submitted_)?([0-9]+)_/.exec(key);
   const answerIndex=String(item?.answerIndex??(parsed?parsed[1]:key));
   if(checkedIndexes.has(answerIndex))continue;
   if(Object.prototype.hasOwnProperty.call(item,'answer')&&!String(item.answer||'').trim())continue;
   const updatedAt=Number(item?.updatedAt)||Number(entry?.updatedAt)||0;
   if(updatedAt){const itemDayKey=activityPeriodKeys(updatedAt).dayKey;if(itemDayKey>=DAILY_COUNT_WINDOW_START_DAY&&!isWithinDailyCountWindow(updatedAt,itemDayKey))continue;}
   counted.add(answerIndex);
  }
  total+=counted.size;
 }
 return total;
}
function dailyRowTotals(row){
 const entries=Object.entries(row?.progressByExercise||{}).filter(([exercise])=>!isRemovedVocabBattleActivity(exercise));
 const stored=Math.max(Number(row?.attempts)||0,(Number(row?.checkedAttempts)||0)+(Number(row?.submittedAttempts)||0));
 if(Number(row?.answerCounterVersion)===3){
  const checked=dailyProgressCounts(row?.progressByExercise||{}),mappedSubmitted=dailySubmittedCount(row?.submittedByExercise,row?.progressByExercise),legacyRaw=Math.max(0,Number(row?.legacySubmittedAttempts)||0),legacy=legacyRaw>=100?0:legacyRaw;
  return {attempts:checked.checked+legacy+mappedSubmitted,checkedAttempts:checked.checked,mistakes:Math.min(checked.checked,checked.mistakes)};
 }
 const progress=entries.reduce((sum,[,item])=>sum+Math.max(0,Math.floor(Number(item?.count)||0)),0);
 if(stored>=100&&Number(row?.answerCounterVersion)!==3)return {attempts:0,checkedAttempts:0,mistakes:0};
 const verified=Number(row?.answerCounterVersion)===2,hasChecked=Object.prototype.hasOwnProperty.call(row||{},'checkedAttempts')&&Number.isFinite(Number(row.checkedAttempts))&&Number(row.checkedAttempts)>=0,trusted=verified||hasChecked;
 const checkedAttempts=Math.max(0,Number(trusted?row?.checkedAttempts:row?.attempts)||0),submittedAttempts=verified?Math.max(0,Number(row?.submittedAttempts)||0):0,mistakes=Math.min(checkedAttempts,Math.max(0,Number(row?.mistakes)||0));
 return {attempts:checkedAttempts+submittedAttempts,checkedAttempts,mistakes};
}
function mergeDailyCounterRows(byUid,dayKey=''){
 const rows=Object.values(byUid||{}).filter(row=>row&&!row.manualDailyOverride);
 return rows.reduce((sum,row)=>{
  const value=dailyRowTotals(row);
  sum.attempts+=value.attempts;
  sum.checkedAttempts+=value.checkedAttempts;
  sum.mistakes+=value.mistakes;
  return sum;
 },{attempts:0,checkedAttempts:0,mistakes:0});
}

// A daily win is awarded once per calendar day using English and math learning answers, not battles.
function dailyRowsForName(subjectData,name){
 const rows=subjectData?.[name]||{},canonical=rows[ADMIN_UID];
 return canonical&&Number(canonical.dailyRepairVersion)>=8?[canonical]:Object.values(rows);
}
function childLearningDailyBreakdown(days,weekKey=''){
 return (days||[]).map((data,index)=>{
  const dayKey=isoWeekDays(weekKey)[index]||'';
  const rows=RANKED_NAMES.map(name=>{
   let attempts=0,checkedAttempts=0,mistakes=0;
   for(const subject of ['english','math'])for(const row of dailyRowsForName(data?.[subject],name)){
    const totals=dailyRowTotals(row);attempts+=totals.attempts;checkedAttempts+=totals.checkedAttempts;mistakes+=totals.mistakes;
   }
   
   const setting=DAILY_COUNTER_OVERRIDES[dayKey]?.english?.[name];
   if(setting!==undefined){const count=Number(typeof setting==='number'?setting:setting?.count)||0,baselineAnswers=Number(typeof setting==='number'?0:setting?.baselineAnswers)||0;attempts=count+Math.max(0,attempts-baselineAnswers);}
   return {name,attempts,checkedAttempts,mistakes,rate:checkedAttempts?mistakes/checkedAttempts:Infinity};
  }).filter(row=>row.attempts>0);
  return {dayKey,rows};
 }).filter(day=>day.rows.length);
}
function weeklyDailyWins(days,weekKey=''){
 const wins=Object.fromEntries(RANKED_NAMES.map(name=>[name,0]));
 for(const day of childLearningDailyBreakdown(days,weekKey)){
  if(Object.hasOwn(DAILY_WINNER_DAY_OVERRIDES,day.dayKey)||DAILY_WIN_EXCLUDED_DAYS[day.dayKey])continue;
  day.rows.sort((a,b)=>b.attempts-a.attempts||a.rate-b.rate||RANKED_NAMES.indexOf(a.name)-RANKED_NAMES.indexOf(b.name));
  const leader=day.rows[0];
  for(const row of day.rows)if(row.attempts===leader.attempts&&row.rate===leader.rate)wins[row.name]++;
 }
 for(const [dayKey,awards] of Object.entries(DAILY_WINNER_OVERRIDES))if(isoWeekDays(weekKey).includes(dayKey)&&!Object.hasOwn(DAILY_WINNER_DAY_OVERRIDES,dayKey))for(const [name,count] of Object.entries(awards))if(Object.hasOwn(wins,name))wins[name]+=Math.max(0,Math.floor(Number(count)||0));
 for(const dayKey of isoWeekDays(weekKey))for(const name of DAILY_WINNER_DAY_OVERRIDES[dayKey]||[])if(Object.hasOwn(wins,name))wins[name]++;
 const all=RANKED_NAMES.map(name=>({name,wins:wins[name]}));
 const positive=all.filter(row=>row.wins>0).sort((a,b)=>b.wins-a.wins||RANKED_NAMES.indexOf(a.name)-RANKED_NAMES.indexOf(b.name));
 let last=null,place=0;
 const ranked=positive.map((row,index)=>{if(index===0||row.wins!==last)place=index+1;last=row.wins;return {...row,place,tied:positive.filter(x=>x.wins===row.wins).length>1,points:[20,15,10][place-1]||0};});
 return [...ranked,...all.filter(row=>!row.wins).map(row=>({...row,place:0,tied:false,points:0}))];
}
async function weekLeaderboardHtml(){const {weekKey}=activityPeriodKeys(),prevWeek=previousIsoWeek(weekKey),weeks=[prevWeek,weekKey].filter(Boolean),daysByWeek=await Promise.all(weeks.map(async week=>({week,days:await Promise.all(isoWeekDays(week).map(async day=>(await get(ref(db,`learningDailyLeaderboard/${day}`))).val()||{}))}))),byWeek=Object.fromEntries(daysByWeek.map(x=>[x.week,x.days])),currentDays=isoWeekDays(weekKey),today=activityPeriodKeys().dayKey,throughToday=byWeek[weekKey].slice(0,Math.max(0,currentDays.indexOf(today)+1)),current=weeklyDailyWins(throughToday,weekKey),excludedHtml=throughToday.map((_,index)=>currentDays[index]).filter(day=>DAILY_WIN_EXCLUDED_DAYS[day]).map(day=>'<p class="muted">'+esc(day)+': nicht gewertet – '+esc(DAILY_WIN_EXCLUDED_DAYS[day])+'</p>').join(''),previous=weeklyDailyWins(byWeek[prevWeek]||[],prevWeek),currentHasData=current.some(x=>x.wins>0),previousHasData=previous.some(x=>x.wins>0),rows=(items,showPoints)=>items.map(x=>`<div class="solo-game"><div class="row"><h3>${x.place===1?'🥇':x.place===2?'🥈':x.place===3?'🥉':'👤'} ${esc(x.name)}${x.tied&&x.wins?' · Gleichstand':''}</h3><span class="small">${x.wins} Tageswertungen${showPoints&&x.points?` · +${x.points} Punkte`:''}</span></div></div>`).join('');return `<section class="solo-section"><h3>📅 Wochenauswertung · ${esc(weekKey)}</h3>${excludedHtml}<p>Tagessiege zählen Lernantworten aus Englisch und Mathe, nicht Battles. Es zählen die Antworten je Tag; bei Gleichstand entscheidet die Fehlerquote. Bei exakt gleichem Ergebnis gewinnen beide Kinder. Die drei Führenden dieser Woche erhalten in der Folgewoche einmalig 20, 15 oder 10 Battle-Punkte beim ersten Live-Battle am Dienstag, an dem sie teilnehmen.</p>${currentHasData?rows(current,false):'<p>Diese Woche noch keine Tageswertung.</p>'}<details><summary>Letzte Woche · ${esc(prevWeek)}${previousHasData?' · Wochenpunkte fürs erste Dienstags-Battle':''}</summary>${previousHasData?rows(previous,true):'<p>Für letzte Woche liegen noch keine Tageswertungen vor.</p>'}</details></section>`;}
function learningProgressCount(state){
 if(!state||typeof state!=='object')return 0;
 const done=Math.max(0,Number(state.done)||0),writingDone=Math.max(0,Number(state.writingDone)||0);
 const started=state.started?1:0,finished=state.finished?Math.max(1,Number(state.total)||1):0;
 return Math.max(0,done+writingDone,started,finished);
}
function countableDailyDraftAnswers(state,dayKey=activityPeriodKeys().dayKey){
 if(!Array.isArray(state?.draftAnswers)||!Array.isArray(state?.draftUpdatedAt))return [];
 return state.draftAnswers.map((answer,index)=>({index,answer:String(answer||''),updatedAt:Number(state.draftUpdatedAt[index])||0})).filter(item=>String(item.answer||'').trim()&&item.updatedAt>0&&activityPeriodKeys(item.updatedAt).dayKey===dayKey&&isWithinDailyCountWindow(item.updatedAt,dayKey));
}
async function updateDailyActivityProgress(name,subject,exercise,eventAt,state){
 if(!Array.isArray(state?.draftAnswers)||!Array.isArray(state?.draftUpdatedAt))return;
 const dayKey=activityPeriodKeys(eventAt).dayKey,answers=countableDailyDraftAnswers(state,dayKey);
 if(answers.length)await updateDailyDraftAnswers(name,subject,eventAt,exercise,answers);
}
async function prepareDailyCounterV3(name,subject,eventAt,path){
 if(!db||!uid||!RANKED_NAMES.includes(name)||!['english','math'].includes(subject)||!learningTimeIsOpen(eventAt))return false;
 try{
  await runTransaction(ref(db,path),current=>{
   if(Number(current?.answerCounterVersion)===3)return current;
   const value=current&&typeof current==='object'?{...current}:{};
   const previousAttempts=Math.max(Number(value.attempts)||0,(Number(value.checkedAttempts)||0)+(Number(value.submittedAttempts)||0));
   return {...value,name,attempts:previousAttempts,mistakes:Math.min(previousAttempts,Math.max(0,Number(value.mistakes)||0)),checkedAttempts:0,submittedAttempts:0,answerCounterVersion:3,progressByExercise:{},submittedByExercise:{},legacySubmittedAttempts:previousAttempts,updatedAt:eventAt};
  });
  return true;
 }catch(error){console.warn('Tageszähler konnte nicht vorbereitet werden:',error);return false;}
}
async function updateDailyLeaderboard(name,subject,eventAt,isMistake,exercise,index,prompt,countRunKey){
 if(!learningTimeIsOpen(eventAt)||!db||!uid||!RANKED_NAMES.includes(name)||!['english','math'].includes(subject)||!exercise)return false;
 const dayKey=activityPeriodKeys(eventAt).dayKey;if(!isWithinDailyCountWindow(eventAt,dayKey))return false;
 const path='learningDailyLeaderboard/'+dayKey+'/'+subject+'/'+name+'/'+uid;
 try{
  if(!await prepareDailyCounterV3(name,subject,eventAt,path))return false;
  await runTransaction(ref(db,path),current=>{
   if(!current||Number(current.answerCounterVersion)!==3)return current;
   const value={...current},progress={...(value.progressByExercise||{})},entry={...(progress[exercise]||{})},items={...(entry.items||{})};
   const answerIndex=String(index),key='attempt_'+dailyAnswerItemKey(answerIndex,prompt),previous=items[key]||{};
   items[key]={count:1,mistakes:isMistake||Number(previous.mistakes)>0?1:0,answerIndex,updatedAt:eventAt,runKey:String(countRunKey||'')};
   entry.items=items;entry.count=Object.values(items).reduce((sum,item)=>sum+(Number(item?.count)>0?1:0),0);entry.updatedAt=eventAt;progress[exercise]=entry;
   const checked=dailyProgressCounts(progress),submitted=dailySubmittedCount(value.submittedByExercise,progress);
   value.progressByExercise=progress;value.checkedAttempts=checked.checked;value.mistakes=checked.mistakes;
   value.submittedAttempts=Math.max(0,Number(value.legacySubmittedAttempts)||0)+submitted;
   value.attempts=value.checkedAttempts+value.submittedAttempts;value.updatedAt=eventAt;value.name=name;value.answerCounterVersion=3;
   return value;
  });
  return true;
 }catch(error){console.warn('Antwort konnte nicht in die Tageswertung übernommen werden:',error);return false;}
}
async function updateDailyDraftAnswers(name,subject,eventAt,exercise,answers){
 const {dayKey}=activityPeriodKeys(eventAt),eligibleAnswers=(answers||[]).filter(item=>String(item?.answer||'').trim()&&Number(item?.updatedAt)>0&&activityPeriodKeys(item.updatedAt).dayKey===dayKey&&isWithinDailyCountWindow(item.updatedAt,dayKey));
 if(!eligibleAnswers.length||!db||!uid||!RANKED_NAMES.includes(name)||!['english','math'].includes(subject)||!exercise)return false;
 const counterAt=Math.max(...eligibleAnswers.map(item=>Number(item.updatedAt)||0)),path='learningDailyLeaderboard/'+dayKey+'/'+subject+'/'+name+'/'+uid;
 try{
  await prepareDailyCounterV3(name,subject,counterAt,path);
  await runTransaction(ref(db,path),current=>{
   const value=current&&typeof current==='object'?{...current}:{name,attempts:0,mistakes:0,checkedAttempts:0,submittedAttempts:0,answerCounterVersion:3,progressByExercise:{},submittedByExercise:{},legacySubmittedAttempts:0};
   if(Number(value.answerCounterVersion)!==3)return current;
   const checkedProgress=Object.fromEntries(Object.entries(value.progressByExercise||{}).map(([id,item])=>[id,{...item,updatedAt:Number(item?.updatedAt)||eventAt}]));
   const submittedProgress={...(value.submittedByExercise||{})},exerciseValue={...(submittedProgress[exercise]||{})},items={...(exerciseValue.items||{})};
   for(const entry of eligibleAnswers){
    const updatedAt=Number(entry.updatedAt)||0;
    const index=String(entry.index),key=dailyAnswerItemKey(index,'draft');
    const prior=items[key];
    if(!prior||updatedAt>=Number(prior.updatedAt||0))items[key]={count:String(entry.answer||'').trim()?1:0,answerIndex:index,answer:String(entry.answer||''),updatedAt};
   }
   exerciseValue.items=items;exerciseValue.count=Object.values(items).filter(item=>Number(item?.count)>0).length;exerciseValue.updatedAt=eventAt;submittedProgress[exercise]=exerciseValue;
   const checked=dailyProgressCounts(checkedProgress),submitted=dailySubmittedCount(submittedProgress,checkedProgress);
   value.progressByExercise=checkedProgress;value.submittedByExercise=submittedProgress;value.checkedAttempts=checked.checked;value.mistakes=checked.mistakes;
   value.submittedAttempts=Math.max(0,Number(value.legacySubmittedAttempts)||0)+submitted;value.attempts=value.checkedAttempts+value.submittedAttempts;
   value.answerCounterVersion=3;value.name=name;value.updatedAt=eventAt;return value;
  });
  return true;
 }catch(e){console.warn('Live-Antwort konnte nicht in die Tageswertung übernommen werden:',e);return false;}
}
function unit2LearningActivityIds(){
 return [
  ...[1,2].flatMap(station=>[1,2,3,4].map(task=>`english_unit2_vocab_station${station}_task${task}`)),
  ...[1,2,3,4].map(task=>`english_unit2_grammar_station1_task${task}`),
  ...[1,2,3].map(task=>`english_unit2_grammar_station2_task${task}`),
  ...[1,2,3,4,5].map(task=>`english_unit2_listening_task${task}`),
  ...[1,2].map(task=>`english_unit2_mediation_task${task}`)
 ];
}
function learningActivityIds(subject){
 if(subject==='english')return [
  'english_gap1','english_gap2',
  ...[1,2,3,4].map(n=>`english_vocab_station1_task${n}`),
  ...[1,2].map(n=>`english_vocab_work_page${n}`),...[1,2].map(n=>`english_vocab_work_station2_page${n}`),
  ...GRAMMAR.flatMap((station,index)=>station.tasks.map((_,task)=>`english_grammar_${index+1}_task${task+1}`)),
  ...[1,2,3].map(n=>`english_grammar_station1_task${n}`),
  ...[1,2,3,4,5,6].map(n=>`english_grammar_station2_task${n}`),
  'english_listening',...[1,2,3,4,5].map(n=>'english_listening_danny_task'+n),'english_reading',...WRITING_TASKS.map((_,index)=>`english_writing_task${index+1}`),
  ...unit2LearningActivityIds()
 ];
 if(subject==='french')return ['french_vocab_unit1','french_map'];
 return [
  ...[1,2,3,4].map(n=>`math_rational_battle${n}`),'math_rational_cards','math_exam','math_rational_exam',
  'math_proportional_practice',...[1,2,3].map(n=>`math_proportional_exam${n}`),
  ...MATH_PROPORTIONAL_PRACTICE_BLOCKS.map(block=>`math_proportional_practice_${block.id}`),
  'math_proportional_worksheet','math_proportional_flashcards','math_proportional_diagrams','math_proportional_dreisatz',...FRACTION_MODULES.map(module=>`math_fraction_${module.id}`),...Object.keys(TRIANGLE_TASK_SETS).map(id=>`math_triangles_${id}`),...[5,6,7,8,9,10].map(id=>`math_triangles_angles_${id}`)
 ];
}
async function loadChildTaskProgress(days){
 const daySet=new Set(days||[]),exercises=[...new Set([...learningActivityIds('english'),...learningActivityIds('math'),...learningActivityIds('french')])],children=await Promise.all(SOLO_NAMES.map(async name=>{
  try{return [name,(await get(ref(db,`learningActivity/${uid}/${name}`))).val()||{}];}
  catch(error){console.warn('Lernaufgaben konnten nicht geladen werden:',name,error);return [name,{}];}
 }));
 const rows=[];
 for(const [name,activityRows] of children)for(const exercise of exercises){
  const value=activityRows?.[exercise];if(!value)continue;
  const byDay=value.progressByDay&&typeof value.progressByDay==='object'?value.progressByDay:{};
  const hasWork=state=>Number(state?.done)>0||(Array.isArray(state?.draftAnswers)&&state.draftAnswers.some(answer=>String(answer||'').trim()));
  const foundByDay=new Map(Object.entries(byDay).filter(([day,state])=>daySet.has(day)&&hasWork(state)).map(([day,state])=>[day,{day,name,exercise,state}]));
  if(value.live?.updatedAt){const day=activityPeriodKeys(value.live.updatedAt).dayKey;if(daySet.has(day)&&hasWork(value.live)&&!foundByDay.has(day))foundByDay.set(day,{day,name,exercise,state:value.live});}
  for(const session of Array.isArray(value.sessions)?value.sessions:[]){const state=session?.live,stamp=Number(session?.lastAt)||Number(state?.updatedAt)||Number(session?.startedAt)||0;if(!stamp)continue;const day=activityPeriodKeys(stamp).dayKey;if(daySet.has(day)&&hasWork(state)&&!foundByDay.has(day))foundByDay.set(day,{day,name,exercise,state});}
  rows.push(...foundByDay.values());
 }
 return rows.sort((a,b)=>a.day.localeCompare(b.day)||SOLO_NAMES.indexOf(a.name)-SOLO_NAMES.indexOf(b.name)||a.exercise.localeCompare(b.exercise));
}
function childTaskProgressHtml(rows,weekKey,todayKey){
 const days=isoWeekDays(weekKey),sections=[];
 for(const day of days){const entries=(rows||[]).filter(row=>row.day===day);if(!entries.length)continue;
  const label=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',weekday:'long',day:'2-digit',month:'2-digit'}).format(new Date(day+'T12:00:00Z'));
  const childGroups=SOLO_NAMES.map(name=>{const tasks=entries.filter(row=>row.name===name);if(!tasks.length)return '';const items=tasks.map(row=>{const state=row.state||{},answers=Array.isArray(state.draftAnswers)?state.draftAnswers:[],prompts=Array.isArray(state.draftPrompts)?state.draftPrompts:[],filled=answers.map((answer,index)=>String(answer||'').trim()?{answer,index}:null).filter(Boolean),status=String(state.status||'bearbeitet'),title=String(state.taskTitle||row.exercise);const response=filled.length?'<details><summary>Antworten anzeigen ('+filled.length+')</summary><ol>'+filled.map(item=>'<li>'+(esc(prompts[item.index]||('Antwort '+(item.index+1)))+': <strong>'+esc(item.answer)+'</strong>')+'</li>').join('')+'</ol></details>':'';return '<li><strong>'+esc(title)+'</strong> · '+filled.length+(Number(state.total)?'/'+Number(state.total):'')+' Antworten · '+esc(status)+response+'</li>';}).join('');
   return '<details class="child-task-group"><summary><strong>'+esc(name)+'</strong> · '+tasks.length+(tasks.length===1?' Aufgabe':' Aufgaben')+'</summary><ul>'+items+'</ul></details>';
  }).join('');
  sections.push('<details class="child-task-day" '+(day===todayKey?'open':'')+'><summary>'+esc(label)+' · '+entries.length+(entries.length===1?' bearbeitete Aufgabe':' bearbeitete Aufgaben')+'</summary>'+childGroups+'</details>');
 }
 return '<section class="solo-section"><h3>📝 Aufgaben je Kind</h3><p class="muted">Hier siehst du pro Tag, welches Kind welche Aufgabe bearbeitet und welche Antworten es eingetragen hat.</p>'+(sections.join('')||'<p class="muted">Diese Woche wurden noch keine Aufgaben bearbeitet.</p>')+'</section>';
}
async function backfillTodayLearningProgress(subject,dayKey){
 if(!db||!uid||!dayKey||!['english','math'].includes(subject))return;
 const exercises=learningActivityIds(subject),reads=[];
 for(const name of SOLO_NAMES)for(const exercise of exercises)reads.push((async()=>{
  try{
   const snapshot=await get(ref(db,`learningActivity/${uid}/${name}/${exercise}`)),row=snapshot.val();
   if(row?.dayKey!==dayKey)return;
   const at=Number(row.live?.updatedAt)||Number(row.lastAt)||Date.now(),state=row.live&&typeof row.live==='object'?row.live:{taskTitle:exercise,done:Math.max(1,Number(row.dayCount)||0),status:'Lernaktivität nachgetragen'};
   await updateDailyActivityProgress(name,subject,exercise,at,state);
  }catch(error){console.warn('Lernaktivität konnte nicht nachgetragen werden:',name,exercise,error);}
 })());
 await Promise.all(reads);
}
async function backfillTodayEnglishAnswers(dayKey){
 if(!db||!uid||!dayKey)return;
 const exercises=childLearningExercises('english'),byName=Object.fromEntries(RANKED_NAMES.map(name=>[name,{}]));
 await Promise.all(RANKED_NAMES.flatMap(name=>exercises.map(async exercise=>{
  try{const snap=await get(ref(db,`learningActivity/${uid}/${name}/${exercise}`)),value=snap.val();if(value)byName[name][exercise]=value;}
  catch(error){console.warn('Einzelantworten konnten nicht nachgetragen werden:',name,exercise,error);}
 })));
 for(const name of RANKED_NAMES){
  const progress=dailyProgressFromActivity(byName[name],dayKey);
  // Solo saves also carry today's completed question index in the activity row.
  // Recover answers even when older app versions failed to save answerChecks.
  for(let battle=1;battle<=3;battle++){
   if(isRemovedVocabBattleActivity(`english_vocab_battle${battle}`))continue;
   const exercise=`english_vocab_battle${battle}`,activity=byName[name][exercise],at=Number(activity?.live?.updatedAt)||Number(activity?.lastAt)||0;
   if(activity?.dayKey!==dayKey||!at||activityPeriodKeys(at).dayKey!==dayKey)continue;
   const done=Math.max(0,Math.min(30,Number(activity?.live?.done)||0));if(!done)continue;
   const questions=BATTLES[battle-1]||[],prior=progress[exercise]||{count:0,mistakes:0,items:{},updatedAt:at},items={...(prior.items||{})};
   for(let index=0;index<done;index++){
    const q=questions[index],prompt=q?.prompt||q?.q||q?.word||`Vokabeln ${battle} · Aufgabe ${index+1}`,key='legacy_'+dailyAnswerItemKey(index,prompt),check=activity.answerChecks?.[String(index)],error=activity.errorItems?.[String(index)],hasAttemptEvent=Object.values(activity?.answerEvents||{}).some(attempt=>String(attempt?.index)===String(index)&&attempt.dayKey===dayKey);
    if(hasAttemptEvent)continue;
    const wrongAt=Number(check?.lastWrongAt||error?.lastWrongAt)||0,wrongToday=wrongAt>0&&activityPeriodKeys(wrongAt).dayKey===dayKey&&!isFalsePositiveResolvedLearningRecord(error);
    const mistakes=check?.attempted===true?Number(wrongToday):Number(error?.attempted===true&&wrongToday);
    items[key]=items[key]?{...items[key],mistakes:Math.max(Number(items[key].mistakes)||0,mistakes)}:{count:1,mistakes};
   }
   const values=Object.values(items);progress[exercise]={...prior,items,count:values.length,mistakes:values.reduce((sum,item)=>sum+(Number(item?.mistakes)||0),0),updatedAt:Math.max(Number(prior.updatedAt)||0,at),backfilledFromSavedProgress:true};
  }
  if(!Object.keys(progress).length)continue;
  const eventAt=Math.max(Date.now(),...Object.values(progress).map(item=>Number(item.updatedAt)||0));
  const path=`learningDailyLeaderboard/${dayKey}/english/${name}/${uid}`;
  await runTransaction(ref(db,path),current=>{
   const value=current&&typeof current==='object'?{...current}:{name,attempts:0,mistakes:0,checkedAttempts:0,submittedAttempts:0,answerCounterVersion:3,progressByExercise:{},submittedByExercise:{},legacySubmittedAttempts:0};
   const all=Object.fromEntries(Object.entries(value.progressByExercise||{}).map(([exercise,item])=>[exercise,{...item,updatedAt:Number(item?.updatedAt)||eventAt}]));
   for(const [exercise,entry] of Object.entries(progress)){
    const prior={...(all[exercise]||{}),updatedAt:Math.max(Number(all[exercise]?.updatedAt)||0,Number(entry.updatedAt)||eventAt)},items={...(prior.items||{})};
    for(const [key,item] of Object.entries(entry.items||{})){
     const old=items[key];if(!old)items[key]=item;else if(Number(item?.mistakes)>Number(old?.mistakes||0))items[key]={...old,mistakes:Number(item.mistakes)||0};
    }
    prior.items=items;prior.count=Object.keys(items).length;prior.mistakes=Object.values(items).reduce((sum,item)=>sum+(Number(item.mistakes)||0),0);prior.backfilledFromSavedProgress=true;all[exercise]=prior;
   }
   const submittedByExercise=value.submittedByExercise&&typeof value.submittedByExercise==='object'?value.submittedByExercise:{};
   const checked=dailyProgressCounts(all),submitted=dailySubmittedCount(submittedByExercise,all);
   if(Number(value.answerCounterVersion)!==3)value.legacySubmittedAttempts=Math.max(Number(value.legacySubmittedAttempts)||0,Number(value.submittedAttempts)||0);
   value.name=name;value.progressByExercise=all;value.submittedByExercise=submittedByExercise;value.checkedAttempts=checked.checked;value.mistakes=checked.mistakes;
   value.submittedAttempts=Math.max(0,Number(value.legacySubmittedAttempts)||0)+submitted;value.attempts=value.checkedAttempts+value.submittedAttempts;
   value.answerCounterVersion=3;value.updatedAt=Math.max(Number(value.updatedAt)||0,eventAt);return value;
  });
 }
}
async function backfillTodayEnglishVocabProgress(dayKey){
 if(!db||!uid||!dayKey)return;
 for(const name of RANKED_NAMES){
  try{
   const recovered={};let latest=0;
   for(let battle=1;battle<=3;battle++){
    if(isRemovedVocabBattleActivity(`english_vocab_battle${battle}`))continue;
    let local=null;try{local=JSON.parse(localStorage.getItem(`${key}_${name}_battle_${battle}`)||'null');}catch{}
    const progress=local,at=Number(local?.updatedAt)||0;
    if(!progress||!at||activityPeriodKeys(at).dayKey!==dayKey)continue;
    const done=Math.max(0,Math.min(30,Number(progress.done??progress.index)||0)),mistakes=cleanMistakes(progress.mistakes),questions=BATTLES[battle-1]||{},items={};
    for(let index=0;index<done;index++){
     const q=questions[index],prompt=q?.prompt||q?.q||q?.word||`Vokabeln ${battle} · Aufgabe ${index+1}`;
     items[dailyAnswerItemKey(index,prompt)]={count:1,mistakes:Number(mistakes[index])>0?1:0};
    }
    if(done)recovered[`english_vocab_battle${battle}`]={items,count:Object.keys(items).length,mistakes:Object.values(items).reduce((sum,item)=>sum+item.mistakes,0),updatedAt:at,backfilledFromSavedProgress:true};
    latest=Math.max(latest,at);
   }
   if(!Object.keys(recovered).length)continue;
   const path=`learningDailyLeaderboard/${dayKey}/english/${name}/${uid}`;
   await runTransaction(ref(db,path),current=>{
    const row=current&&typeof current==='object'?{...current}:{name,attempts:0,mistakes:0,checkedAttempts:0,submittedAttempts:0,answerCounterVersion:3,progressByExercise:{},submittedByExercise:{},legacySubmittedAttempts:0};
    const all=Object.fromEntries(Object.entries(row.progressByExercise||{}).map(([exercise,item])=>[exercise,{...item,updatedAt:Number(item?.updatedAt)||latest}]));
    for(const [exercise,entry] of Object.entries(recovered)){
     const prior={...(all[exercise]||{}),updatedAt:Math.max(Number(all[exercise]?.updatedAt)||0,entry.updatedAt),backfilledFromSavedProgress:true},items={...(prior.items||{})};
     for(const [itemKey,item] of Object.entries(entry.items)){const old=items[itemKey];if(!old)items[itemKey]=item;else if(item.mistakes&&!Number(old.mistakes))items[itemKey]={...old,mistakes:1};}
     prior.items=items;prior.count=Object.keys(items).length;prior.mistakes=Object.values(items).reduce((sum,item)=>sum+(Number(item?.mistakes)||0),0);all[exercise]=prior;
    }
    const checked=dailyProgressCounts(all),submittedByExercise=row.submittedByExercise&&typeof row.submittedByExercise==='object'?row.submittedByExercise:{},submitted=dailySubmittedCount(submittedByExercise,all);
    if(Number(row.answerCounterVersion)!==3)row.legacySubmittedAttempts=Math.max(Number(row.legacySubmittedAttempts)||0,Number(row.submittedAttempts)||0);
    row.name=name;row.progressByExercise=all;row.submittedByExercise=submittedByExercise;row.checkedAttempts=checked.checked;row.mistakes=checked.mistakes;row.submittedAttempts=Math.max(0,Number(row.legacySubmittedAttempts)||0)+submitted;row.attempts=row.checkedAttempts+row.submittedAttempts;row.answerCounterVersion=3;row.updatedAt=Math.max(Number(row.updatedAt)||0,latest);return row;
   });
  }catch(error){console.warn('Gespeicherte Vokabel-Antworten konnten nicht nachgetragen werden:',name,error);}
 }
}
async function repairCorruptDailyEnglishSummary(dayKey){
 if(!db||!uid||!dayKey)return;
 const path=`learningDailyLeaderboard/${dayKey}/english/Luca`;
 await runTransaction(ref(db,path),current=>{
  if(!current||typeof current!=='object')return current;
  const rows={...current};let changed=false;
  for(const [deviceId,row] of Object.entries(rows)){
   if(!row||typeof row!=='object')continue;
   const checked=Math.max(0,Number(row.checkedAttempts)||0),submitted=Math.max(0,Number(row.submittedAttempts)||0);
   const total=Math.max(checked+submitted,Number(row.attempts)||0);
   // Previous repair version marked corrupt entries as repaired without correcting them.
   // Recheck every row, including version 4; retain a snapshot for investigation.
   if(total>=1000){
    rows[deviceId]={...row,uncertainLegacyDailyCount:row.uncertainLegacyDailyCount||{attempts:row.attempts,checkedAttempts:row.checkedAttempts,submittedAttempts:row.submittedAttempts,mistakes:row.mistakes},attempts:0,checkedAttempts:0,submittedAttempts:0,mistakes:0,answerCounterVersion:2,dailyRepairVersion:5,updatedAt:Date.now()};
    changed=true;
   }else if(Number(row.dailyRepairVersion)<5){
    rows[deviceId]={...row,dailyRepairVersion:5};changed=true;
   }
  }
  return changed?rows:current;
 });
}
async function ownDailyAnswerCounts(subject,dayKey,childName){let ownChecked={checked:0,mistakes:0,submitted:0};if(uid&&RANKED_NAMES.includes(childName)){const ownActivityRows=await Promise.all(learningActivityIds(subject).map(async exercise=>{try{const activitySnapshot=await get(ref(db,`learningActivity/${uid}/${childName}/${exercise}`));const value=activitySnapshot.val();return value?[exercise,value]:null;}catch(error){console.warn('Einzelne Lernaktivität konnte nicht gelesen werden:',exercise,error);return null;}}));const ownActivity=Object.fromEntries(ownActivityRows.filter(Boolean)),ownProgress=dailyProgressFromActivity(ownActivity,dayKey),draftProgress={};for(const [exercise,entry] of Object.entries(ownActivity)){const answers=Array.isArray(entry?.live?.draftAnswers)?entry.live.draftAnswers:[],updated=Array.isArray(entry?.live?.draftUpdatedAt)?entry.live.draftUpdatedAt:[],items={};answers.forEach((answer,index)=>{const at=Number(updated[index])||0;if(!at||activityPeriodKeys(at).dayKey!==dayKey)return;const key=dailyAnswerItemKey(index,'draft');items[key]={count:String(answer||'').trim()?1:0,answerIndex:String(index),answer:String(answer||''),updatedAt:at};});if(Object.keys(items).length)draftProgress[exercise]={items};}const checked=dailyProgressCounts(ownProgress);ownChecked={...checked,submitted:dailySubmittedCount(draftProgress,ownProgress)};}return ownChecked;}
async function showChildDailyWeeklyOverview(){
 status.textContent='';
 app.innerHTML=card('<h2>🏆 Tages- und Wochenauswertung</h2><p>Wertungen werden geladen …</p>')+card(btn('Zur Startseite','home','alt'));
 try{
  await ensureFirebaseAuth();
  const childUsageName=SOLO_NAMES.includes(appUsageName)?appUsageName:(SOLO_NAMES.includes(soloName)?soloName:mathName);
  let appUsageHtml='';
  if(SOLO_NAMES.includes(childUsageName)){
   const usageExercises=[...new Set([...learningActivityIds('english'),...learningActivityIds('math'),...learningActivityIds('french')])],usageSnapshots=await Promise.all(usageExercises.map(async exercise=>{try{return await get(ref(db,`learningActivity/${uid}/${childUsageName}/${exercise}`));}catch(error){console.warn('App-Zeit-Eintrag konnte nicht gelesen werden:',exercise,error);return null;}})),usageDays={};
   for(const snapshot of usageSnapshots){const exercise=snapshot?.val();for(const [day,value] of Object.entries(exercise?.appUsageByDay||{}))usageDays[day]=(usageDays[day]||0)+(Number(value)||0);}
   const todayKey=activityPeriodKeys().dayKey,dateParts=todayKey.split('-').map(Number),todayUtc=new Date(Date.UTC(dateParts[0],dateParts[1]-1,dateParts[2]));
   const usageDateKeys=Array.from({length:7},(_,index)=>{const day=new Date(todayUtc);day.setUTCDate(day.getUTCDate()-(6-index));return day.toISOString().slice(0,10);});
   const usageDuration=milliseconds=>{const seconds=Math.floor(Math.max(0,Number(milliseconds)||0)/1000),minutes=Math.floor(seconds/60),hours=Math.floor(minutes/60);return hours?hours+' Std. '+String(minutes%60).padStart(2,'0')+' Min.':minutes?minutes+' Min. '+(seconds%60)+' Sek.':seconds+' Sek.';};
   const usageRows=usageDateKeys.map(day=>{const label=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',weekday:'short',day:'2-digit',month:'2-digit'}).format(new Date(day+'T12:00:00Z'));return '<div class="player"><div class="row"><strong>'+esc(label)+'</strong><span>'+esc(usageDuration(usageDays[day]||0))+'</span></div></div>';}).join('');
   const usageTotal=usageDateKeys.reduce((sum,day)=>sum+(Number(usageDays[day])||0),0);
   appUsageHtml='<section class="solo-section"><h3>⏱️ Meine App-Zeit · letzte 7 Tage</h3><p class="muted">Gezählt wird nur bei sichtbarer App und einer Eingabe oder Aktion innerhalb der letzten 60 Sekunden. Bei längerer Pause stoppt der Zähler automatisch.</p>'+usageRows+'<p><strong>Gesamt:</strong> '+esc(usageDuration(usageTotal))+'</p></section>';
  }else appUsageHtml='<section class="solo-section"><h3>⏱️ App-Zeit</h3><p class="muted">Wähle zuerst deinen Namen im Englisch- oder Mathebereich aus, damit deine App-Zeit zugeordnet wird.</p></section>';
  const {dayKey,weekKey}=activityPeriodKeys(),dateLabel=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',dateStyle:'full'}).format(new Date()),days=isoWeekDays(weekKey);
  await backfillTodayEnglishAnswers(dayKey);await backfillTodayEnglishVocabProgress(dayKey);
  let [todaySnap,weekRows]=await Promise.all([get(ref(db,'learningDailyLeaderboard/'+dayKey)),Promise.all(days.map(day=>get(ref(db,'learningDailyLeaderboard/'+day))))]);
  let today=todaySnap.val()||{};
  if(!Object.keys(today).length){await new Promise(resolve=>setTimeout(resolve,350));today=(await get(ref(db,'learningDailyLeaderboard/'+dayKey))).val()||{};}
  const weekDays=weekRows.map((snap,index)=>days[index]===dayKey?today:(snap.val()||{}));
  const ownDaily={english:await ownDailyAnswerCounts('english',dayKey,soloName),math:await ownDailyAnswerCounts('math',dayKey,mathName)};
  const dailyHtml=subject=>{
   const data=today[subject]||{};
   const ownName=subject==='math'?mathName:soloName,own=ownDaily[subject]||{checked:0,mistakes:0,submitted:0},totals={},ownRecordSeen=new Set();
   for(const [name,byUid] of Object.entries(data)){
    if(!RANKED_NAMES.includes(name))continue;
    const canonical=byUid?.[ADMIN_UID],hasCanonical=canonical&&Number(canonical.dailyRepairVersion)>=8,selectedRows=hasCanonical?[[name===ownName?uid:ADMIN_UID,canonical]]:Object.entries(byUid||{});
    for(const [rowUid,row] of selectedRows){
     const total=totals[name]||(totals[name]={name,attempts:0,checkedAttempts:0,mistakes:0,manualDailyOverride:false}),values=dailyRowTotals(row);
     let attempts=values.attempts,checkedAttempts=values.checkedAttempts,mistakes=values.mistakes;
     if(name===ownName&&rowUid===uid){attempts=Math.max(attempts,own.checked+own.submitted+Math.max(0,values.attempts-values.checkedAttempts));checkedAttempts=Math.max(checkedAttempts,own.checked);mistakes=Math.max(mistakes,own.mistakes);ownRecordSeen.add(name);}
     total.attempts+=attempts;total.checkedAttempts+=checkedAttempts;total.mistakes+=mistakes;total.manualDailyOverride=total.manualDailyOverride||Boolean(row?.manualDailyOverride);
    }
   }
   if(ownName&&RANKED_NAMES.includes(ownName)&&!ownRecordSeen.has(ownName)&&(own.checked||own.submitted)){
    const total=totals[ownName]||(totals[ownName]={name:ownName,attempts:0,checkedAttempts:0,mistakes:0,manualDailyOverride:false});
    total.attempts+=own.checked+own.submitted;total.checkedAttempts+=own.checked;total.mistakes+=own.mistakes;
   }
   applyDailyCounterOverride(totals,dayKey,subject);
   const rows=RANKED_NAMES.map(name=>{const value=totals[name]||{name,attempts:0,checkedAttempts:0,mistakes:0};return {...value,rate:value.checkedAttempts?value.mistakes/value.checkedAttempts:null};}).sort((a,b)=>b.attempts-a.attempts||(a.rate??Infinity)-(b.rate??Infinity)||RANKED_NAMES.indexOf(a.name)-RANKED_NAMES.indexOf(b.name));
   const noteHtml='';
   const cards=rows.map((row,index)=>'<article class="daily-score-card"><div class="daily-score-head"><span class="daily-rank">'+(row.attempts?(index===0?'🥇':index===1?'🥈':index===2?'🥉':'•'):'•')+'</span><strong>'+esc(row.name)+'</strong><span class="daily-attempts">'+row.attempts+'<small>Antworten</small></span></div><div class="daily-score-metrics'+(dayKey>=DAILY_COUNT_WINDOW_START_DAY?' daily-four':'')+'"><div><strong>'+row.checkedAttempts+'</strong><span>geprüft</span></div>'+(dayKey>=DAILY_COUNT_WINDOW_START_DAY?'<div><strong>'+(row.checkedAttempts-row.mistakes)+'</strong><span>richtig</span></div>':'')+'<div class="daily-wrong"><strong>'+row.mistakes+'</strong><span>falsch</span></div><div><strong>'+(row.rate===null?'—':(row.rate*100).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' %')+'</strong><span>Fehlerquote</span></div></div>'+(row.checkedAttempts?'<div class="daily-score-bar"><span style="width:'+Math.min(100,Math.max(0,(1-row.rate)*100))+'%"></span></div>':'<p class="daily-no-checks">Noch keine geprüften Antworten</p>')+'</article>').join('');
   return '<section class="solo-section daily-overview"><h3>'+(subject==='english'?'🇬🇧 Englisch':'🔢 Mathe')+' · Heute</h3>'+noteHtml+'<div class="daily-score-list">'+cards+'</div></section>';
  };
  const breakdown=childLearningDailyBreakdown(weekDays,weekKey),weekRanks=weeklyDailyWins(weekDays,weekKey),taskRows=await loadChildTaskProgress(days);
  const audit=breakdown.length?'<details><summary>Lernantworten je Tag anzeigen</summary><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th>Datum</th><th>Kind</th><th>Antworten</th><th>Geprüft</th><th>Richtig</th><th>Falsch</th><th>Fehlerquote</th></tr></thead><tbody>'+breakdown.flatMap(day=>day.rows.sort((a,b)=>b.attempts-a.attempts||a.rate-b.rate).map(row=>'<tr><td>'+esc(day.dayKey)+'</td><td>'+esc(row.name)+'</td><td>'+row.attempts+'</td><td>'+row.checkedAttempts+'</td><td>'+(row.checkedAttempts-row.mistakes)+'</td><td>'+row.mistakes+'</td><td>'+(row.checkedAttempts?(row.rate*100).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' %':'—')+'</td></tr>')).join('')+'</tbody></table></div></details>':'<p class="muted">Diese Woche noch keine Lernantworten erfasst.</p>';
  const excluded=breakdown.filter(day=>DAILY_WIN_EXCLUDED_DAYS[day.dayKey]).map(day=>'<p class="muted">'+esc(day.dayKey)+': nicht gewertet – '+esc(DAILY_WIN_EXCLUDED_DAYS[day.dayKey])+'</p>').join('');
  const weekHtml='<section class="solo-section"><h3>📅 Woche · '+esc(weekKey)+'</h3><p>Tagessiege zählen Lernantworten aus Englisch und Mathe, nicht Battles. Es zählen die Antworten je Tag; bei Gleichstand entscheidet die Fehlerquote. Bei exakt gleichem Ergebnis gewinnen beide Kinder.</p>'+excluded+audit+weekRanks.map(row=>'<div class="solo-game"><div class="row"><h3>'+(row.place===1?'🥇':row.place===2?'🥈':row.place===3?'🥉':'👤')+' '+esc(row.name)+(row.tied&&row.wins?' · Gleichstand':'')+'</h3><span class="small">'+row.wins+' '+(row.wins===1?'gewonnener Tag':'gewonnene Tage')+'</span></div></div>').join('')+'</section>';
  const styles='<style>.daily-overview{padding:16px!important}.daily-overview>h3{font-size:20px;margin:0 0 12px}.daily-note{display:grid;gap:3px;margin:0 0 12px;padding:10px 12px;border:1px solid #c9a95c;border-left:4px solid #f2c879;border-radius:11px;background:#382f20;color:#fff1ce;font-size:13px;line-height:1.4}.daily-note strong{font-size:13px}.daily-score-list{display:grid;gap:9px}.daily-score-card{padding:11px 12px;border:1px solid #39805d;border-left:4px solid #43d78b;border-radius:13px;background:linear-gradient(120deg,#15583b,#10452f)}.daily-score-head{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:8px}.daily-rank{font-size:20px}.daily-score-head>strong{font-size:18px}.daily-attempts{font-size:18px;font-weight:800;text-align:right;font-variant-numeric:tabular-nums}.daily-attempts small{display:block;font-size:10px;line-height:1.1;font-weight:600;color:#c4e3d1}.daily-score-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:9px}.daily-score-metrics.daily-four{grid-template-columns:repeat(4,minmax(0,1fr))}.daily-score-metrics>div{display:flex;align-items:baseline;gap:4px;flex-wrap:wrap;padding:6px 7px;border-radius:8px;background:#0d3a29}.daily-score-metrics strong{font-size:15px;font-variant-numeric:tabular-nums}.daily-score-metrics span{font-size:11px;color:#c4e3d1}.daily-score-metrics .daily-wrong strong{color:#ffd0c9}.daily-score-bar{height:4px;margin-top:8px;border-radius:9px;background:#7b403b;overflow:hidden}.daily-score-bar span{display:block;height:100%;border-radius:inherit;background:#75df9f}.daily-baseline,.daily-no-checks{margin:6px 0 0;font-size:12px;color:#c4e3d1}.child-task-day,.child-task-group{margin:8px 0;padding:9px 11px;border:1px solid #3b5870;border-radius:10px;background:#111b38}.child-task-day summary,.child-task-group summary{cursor:pointer}.child-task-group{margin-left:10px;background:#182344}.child-task-group ul{padding-left:22px}.child-task-group li{margin:8px 0}.child-task-group details{margin:4px 0 0;font-size:13px}@media(max-width:420px){.daily-score-metrics{gap:4px}.daily-score-metrics.daily-four{grid-template-columns:repeat(2,minmax(0,1fr))}.daily-score-metrics>div{padding:5px 4px;gap:3px}.daily-score-metrics strong{font-size:14px}.daily-score-metrics span{font-size:10px}}</style>';
  app.innerHTML=card('<h2>🏆 Tages- und Wochenauswertung</h2><p>'+esc(dateLabel)+'</p>'+styles+appUsageHtml+dailyHtml('english')+dailyHtml('math')+weekHtml+childTaskProgressHtml(taskRows,weekKey,dayKey))+card(btn('↻ Aktualisieren','dailyWeeklyOverview','alt'))+card(btn('Zur Startseite','home','alt'));
 }catch(error){console.error('Tages- und Wochenauswertung konnte nicht geladen werden:',error);app.innerHTML=card('<h2>🏆 Tages- und Wochenauswertung</h2><p class="error">Wertungen konnten nicht geladen werden: '+esc(error?.message||error)+'</p>')+card(btn('Erneut laden','dailyWeeklyOverview','alt'))+card(btn('Zur Startseite','home','alt'));}
}
async function showDailyLeaderboard(subject){
 const title=subject==='math'?'Mathe':'Englisch',back=subject==='math'?'mathChoose':'soloChangeName';
 status.textContent='';
 app.innerHTML=card(`<h2>🏆 ${title} · Tagesvergleich</h2><p>Wer hat heute die meisten Antworten bearbeitet und wer hat die niedrigste Fehlerquote?</p><p class="muted">Jede Eingabe wird sofort gespeichert und zählt direkt mit. „Prüfen“ zeigt die Rückmeldung und übernimmt Fehler in „Das muss ich noch lernen“.</p><p>Lade Tageswerte …</p>`)+card(btn('Zurück zum Lernen',back,'alt'));
 try{
  await ensureFirebaseAuth();
  const {dayKey}=activityPeriodKeys();
  if(subject==='english')await backfillTodayEnglishAnswers(dayKey);
  if(subject==='english')await backfillTodayEnglishVocabProgress(dayKey);
  // Today's same-device saves have a date and per-question wrong-answer map.
  let snapshot=await get(ref(db,`learningDailyLeaderboard/${dayKey}/${subject}`)),raw=snapshot.val()||{};for(let retry=0;retry<3&&!Object.keys(raw).length;retry++){await new Promise(resolve=>setTimeout(resolve,300));snapshot=await get(ref(db,`learningDailyLeaderboard/${dayKey}/${subject}`));raw=snapshot.val()||{};}
  // If the daily-counter write is blocked, rebuild this device's checked answers from the
  // already-synced per-answer learning activity. This keeps the child's view current too.
  let ownChecked={checked:0,mistakes:0,submitted:0};if(uid&&RANKED_NAMES.includes(soloName)){const ownActivityRows=await Promise.all(learningActivityIds(subject).map(async exercise=>{try{const activitySnapshot=await get(ref(db,`learningActivity/${uid}/${soloName}/${exercise}`));const value=activitySnapshot.val();return value?[exercise,value]:null;}catch(error){console.warn('Einzelne Lernaktivität konnte nicht gelesen werden:',exercise,error);return null;}}));const ownActivity=Object.fromEntries(ownActivityRows.filter(Boolean)),ownProgress=dailyProgressFromActivity(ownActivity,dayKey),draftProgress={};for(const [exercise,entry] of Object.entries(ownActivity)){const answers=Array.isArray(entry?.live?.draftAnswers)?entry.live.draftAnswers:[],updated=Array.isArray(entry?.live?.draftUpdatedAt)?entry.live.draftUpdatedAt:[],items={};answers.forEach((answer,index)=>{const at=Number(updated[index])||0;if(!at||activityPeriodKeys(at).dayKey!==dayKey)return;const key=dailyAnswerItemKey(index,'draft');items[key]={count:String(answer||'').trim()?1:0,answerIndex:String(index),answer:String(answer||''),updatedAt:at};});if(Object.keys(items).length)draftProgress[exercise]={items};}const checked=dailyProgressCounts(ownProgress);ownChecked={...checked,submitted:dailySubmittedCount(draftProgress,ownProgress)};}
  const totals={},ownRecordSeen=new Set();
  for(const [name,byUid] of Object.entries(raw)){if(!RANKED_NAMES.includes(name))continue;const t=totals[name]||(totals[name]={name,attempts:0,checkedAttempts:0,mistakes:0}),values=mergeDailyCounterRows(byUid,dayKey);t.attempts+=values.attempts;t.checkedAttempts+=values.checkedAttempts;t.mistakes+=values.mistakes;if(name===soloName){t.attempts=Math.max(t.attempts,ownChecked.checked+ownChecked.submitted);t.checkedAttempts=Math.max(t.checkedAttempts,ownChecked.checked);t.mistakes=Math.max(t.mistakes,ownChecked.mistakes);ownRecordSeen.add(name);}}
  if(soloName&&RANKED_NAMES.includes(soloName)&&!ownRecordSeen.has(soloName)&&(ownChecked.checked||ownChecked.submitted)){const t=totals[soloName]||(totals[soloName]={name:soloName,attempts:0,checkedAttempts:0,mistakes:0});t.attempts+=ownChecked.checked+ownChecked.submitted;t.checkedAttempts+=ownChecked.checked;t.mistakes+=ownChecked.mistakes;}
  applyDailyCounterOverride(totals,dayKey,subject);const rows=RANKED_NAMES.map(name=>{const value=totals[name]||{name,attempts:0,checkedAttempts:0,mistakes:0};return {...value,rate:value.checkedAttempts?100*value.mistakes/value.checkedAttempts:null};}),most=[...rows].sort((a,b)=>b.attempts-a.attempts||a.name.localeCompare(b.name)),fewest=[...rows].sort((a,b)=>Number(!a.checkedAttempts)-Number(!b.checkedAttempts)||(a.rate??Infinity)-(b.rate??Infinity)||b.attempts-a.attempts||a.name.localeCompare(b.name));
  const renderRow=(x,i,metric)=>{const ranked=metric==='attempts'?x.attempts>0:x.checkedAttempts>0,medal=ranked?(i===0?'🥇':i===1?'🥈':i===2?'🥉':'👤'):'👤',metricText=metric==='attempts'?`${x.attempts} Antworten bearbeitet`:(x.rate===null?'— Fehlerquote':`${x.rate.toFixed(1).replace('.',',')} % Fehler`);return `<div class="solo-game"><div class="row"><h3>${medal} ${esc(x.name)}</h3><span class="small">${metricText}</span></div><p>${x.checkedAttempts?`${x.mistakes} falsch von ${x.checkedAttempts} geprüften Antworten${x.manualAdjustment?' · Grundwert ohne Fehlerquote':''}`:x.manualAdjustment?'Fehlerquote für den Grundwert nicht verfügbar':'Noch keine geprüften Antworten'}</p></div>`;};
  const dateLabel=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',dateStyle:'full'}).format(new Date());const manualNote=Object.entries(DAILY_COUNTER_OVERRIDES[dayKey]?.[subject]||{}).map(([name,setting])=>name+': heute ausnahmsweise '+(typeof setting==='number'?setting:Number(setting?.count)||0)+' gesetzt').join('; ');
  let weekHtml='';try{weekHtml=await weekLeaderboardHtml();}catch(error){console.warn('Wochenauswertung konnte nicht geladen werden:',error);weekHtml='<p class="muted">Die Wochenauswertung ist gerade nicht verfügbar.</p>';}
  app.innerHTML=card(`<h2>🏆 ${title} · Tagesvergleich</h2><p>${esc(dateLabel)}</p>${manualNote?`<p class="muted">${esc(manualNote)}. Neue Antworten werden korrekt gezählt.</p>`:''}<section class="solo-section"><h3>Meiste Aufgaben</h3>${most.length?most.map((x,i)=>renderRow(x,i,'attempts')).join(''):'<p>Heute noch keine Antworten erfasst.</p>'}</section><section class="solo-section"><h3>Niedrigste Fehlerquote</h3>${fewest.length?fewest.map((x,i)=>renderRow(x,i,'rate')).join(''):'<p>Für die Fehlerquote sind heute noch keine Antworten erfasst.</p>'}</section><p class="muted">Gleichstände werden gemeinsam angezeigt. Entwürfe und geprüfte Antworten werden gezählt; eine geprüfte Antwort zählt dabei nicht doppelt. Die Fehlerquote berücksichtigt geprüfte Antworten.</p>${weekHtml}`)+card(btn('Zurück zum Lernen',back,'alt'));
 }catch(e){console.error('Tagesvergleich konnte nicht geladen werden:',e);const detail=String(e?.code||e?.message||e||'Unbekannter Fehler');app.innerHTML=card(`<h2>🏆 ${title} · Tagesvergleich</h2><p class="error">Tageswerte konnten nicht geladen werden: ${esc(detail)}</p><p>Bitte Verbindung und Firebase-Berechtigungen prüfen.</p>`)+card(btn('Zurück zum Lernen',back,'alt'));}
}
async function recordLearningActivity(name,exercise,increment=true,liveState=null){
 const now=Date.now(),dayKeyNow=activityPeriodKeys(now).dayKey;
 if(!learningTimeIsOpen(now)&&(increment||!countableDailyDraftAnswers(liveState,dayKeyNow).length))return;
 if(!SOLO_NAMES.includes(name)||!name||!exercise)return;
 // Do not silently drop the first activity while anonymous Firebase authentication is
 // still initializing. Every child/device must wait for a valid UID before writing.
 try{await ensureFirebaseAuth();}catch(error){
  console.warn('Firebase-Anmeldung vor Lernaktivität fehlgeschlagen:',error);
  if(!activitySyncWarned){activitySyncWarned=true;msg('Lernaktivität noch nicht gespeichert: Firebase-Anmeldung fehlgeschlagen. Bitte Verbindung prüfen und erneut versuchen.',true);}
  return;
 }
 if(!db||!uid)return;
 const {dayKey,weekKey}=activityPeriodKeys(now),path=`learningActivity/${uid}/${name}/${exercise}`;
 let requestedRunId=activeLearningRunIds.get(path)||'';
 if(increment||!requestedRunId)requestedRunId='run_'+now+'_'+String(uid).replace(/[^A-Za-z0-9_-]/g,'_')+'_'+Math.random().toString(36).slice(2,10);
 activeLearningRunIds.set(path,requestedRunId);
 try{await runTransaction(ref(db,path),current=>{const value=current&&typeof current==='object'?{...current}:{};if(value.dayKey!==dayKey){value.dayKey=dayKey;value.dayCount=0;}if(value.weekKey!==weekKey){value.weekKey=weekKey;value.weekCount=0;}if(increment){value.dayCount=(Number(value.dayCount)||0)+1;value.weekCount=(Number(value.weekCount)||0)+1;}value.lastAt=now;const sessionLive=liveState&&typeof liveState==='object'?{...liveState,updatedAt:now}:increment?{status:'Aufgabe geöffnet',done:0,total:0,draftAnswers:[],draftUpdatedAt:[],draftPrompts:[],updatedAt:now}:null;if(increment)value.live=sessionLive;else if(sessionLive)value.live=sessionLive;if(sessionLive){const byDay=value.progressByDay&&typeof value.progressByDay==='object'?{...value.progressByDay}:{};byDay[dayKey]={...sessionLive,updatedAt:now,taskTitle:String(sessionLive.taskTitle||exercise),exercise};value.progressByDay=Object.fromEntries(Object.entries(byDay).sort(([a],[b])=>a.localeCompare(b)).slice(-14));}const sessions=Array.isArray(value.sessions)?[...value.sessions]:[];if(increment||!sessions.length){sessions.push({runId:requestedRunId,startedAt:now,lastAt:now,live:sessionLive});activeLearningRunIds.set(path,requestedRunId);}else{const last=sessions[sessions.length-1],runId=String(last.runId||requestedRunId);sessions[sessions.length-1]={...last,runId,lastAt:now,live:sessionLive||last.live};activeLearningRunIds.set(path,runId);}value.sessions=sessions.slice(-100);return value;});activitySyncWarned=false;const subject=String(exercise).startsWith('math_')?'math':'english';const dailyState=liveState&&typeof liveState==='object'?liveState:{taskTitle:exercise,done:Math.max(1,Number(increment)||0),status:'Lernaktivität erfasst'};await updateDailyActivityProgress(name,subject,exercise,now,dailyState);}catch(e){console.error('Lernaktivität konnte nicht synchronisiert werden:',{name,exercise,uid,error:e});if(!activitySyncWarned){activitySyncWarned=true;const detail=String(e?.code||e?.message||'Unbekannter Firebase-Fehler');msg('Synchronisierung fehlgeschlagen ('+detail+'). Bitte Internetverbindung prüfen; Eingaben bleiben lokal erhalten.',true);}}
}
async function touchLearningActivity(name,exercise,liveState=null){return await recordLearningActivity(name,exercise,false,liveState);}
let appUsageName='',appUsageLastAt=Date.now(),appUsagePendingMs=0,appUsageWriting=false,appUsageWasVisible=false,appUsageLastInteractionAt=0;
function appUsageMarkActive(){appUsageLastInteractionAt=Date.now();}
function appUsageVisible(){return document.visibilityState==='visible'&&learningTimeIsOpen()&&!!appUsageName&&Date.now()-appUsageLastInteractionAt<=60000;}
function appUsageSetName(name){
 const next=SOLO_NAMES.includes(name)?name:'';
 if(next===appUsageName){appUsageLastAt=Date.now();return;}
 appUsageTick(true);appUsageName=next;appUsageLastAt=Date.now();appUsageWasVisible=appUsageVisible();
}
function appUsageTick(forceFlush=false){
 const now=Date.now(),delta=now-appUsageLastAt;
 if(appUsageWasVisible&&delta>0)appUsagePendingMs+=Math.min(delta,30000);
 appUsageLastAt=now;appUsageWasVisible=appUsageVisible();
 if((forceFlush||appUsagePendingMs>=30000)&&appUsagePendingMs>0)void appUsageFlush();
}
async function appUsageFlush(){
 if(appUsageWriting||!appUsagePendingMs||!appUsageName||!db||!uid)return;
 const name=appUsageName,delta=Math.floor(appUsagePendingMs),now=Date.now(),{dayKey,weekKey}=activityPeriodKeys(now);
 appUsagePendingMs=Math.max(0,appUsagePendingMs-delta);appUsageWriting=true;
 try{
  await runTransaction(ref(db,'learningActivity/'+uid+'/'+name+'/english_vocab_battle1'),current=>{
   const value=current&&typeof current==='object'?{...current}:{dayKey,dayCount:0,weekKey,weekCount:0,lastAt:now};
   if(value.dayKey!==dayKey){value.dayKey=dayKey;value.dayCount=0;}
   if(value.weekKey!==weekKey){value.weekKey=weekKey;value.weekCount=0;}
   value.lastAt=Math.max(Number(value.lastAt)||0,now);
   const byDay=value.appUsageByDay&&typeof value.appUsageByDay==='object'?{...value.appUsageByDay}:{};
   byDay[dayKey]=(Number(byDay[dayKey])||0)+delta;
   value.appUsageByDay=byDay;return value;
  });
 }catch(error){appUsagePendingMs+=delta;console.warn('App-Nutzungszeit konnte nicht gespeichert werden:',error);}
 finally{appUsageWriting=false;if(appUsagePendingMs>=30000)void appUsageFlush();}
}
async function restoreLearningActivityAt(name,exercise,timestamp){
 if(!learningTimeIsOpen())return;
 if(!db||!uid||!SOLO_NAMES.includes(name)||!exercise)return;
 const at=Number(timestamp)||Date.now(),{dayKey,weekKey}=activityPeriodKeys(at),path=`learningActivity/${uid}/${name}/${exercise}`;
 try{await runTransaction(ref(db,path),current=>{const value=current&&typeof current==='object'?{...current}:{};if(value.dayKey!==dayKey){value.dayKey=dayKey;value.dayCount=0;}if(value.weekKey!==weekKey){value.weekKey=weekKey;value.weekCount=0;}value.dayCount=Math.max(1,Number(value.dayCount)||0);value.weekCount=Math.max(1,Number(value.weekCount)||0);value.lastAt=Math.max(Number(value.lastAt)||0,at);if(!Array.isArray(value.sessions)||!value.sessions.length)value.sessions=[{startedAt:at,lastAt:at,live:null}];return value;});}catch(e){if(!activitySyncWarned){activitySyncWarned=true;msg('Lernaktivität konnte nicht übernommen werden. Bitte Firebase-Regeln prüfen.',true);}}
}
function mathActivityId(b){if(b<3)return `math_rational_battle${b+1}`;if(b===3)return 'math_rational_cards';if(b===4)return 'math_exam';if(b===5)return 'math_rational_exam';if(b===6)return 'math_proportional_practice';if(b>=7&&b<=9)return `math_proportional_exam${b-6}`;if(b>=10&&b<=18)return `math_proportional_practice_${MATH_PROPORTIONAL_PRACTICE_BLOCKS[b-10]?.id||''}`;return '';}
let errorEvalSubject='',errorEvalPeriod='',errorEvalTopics=[],errorEvalQueue=[],errorEvalCurrent=null,errorEvalName='',errorEvalMode='',errorPracticeVariant=null,errorPracticeVariantOffset=0;
const legacyLearningImportPending=new Set();
function learningErrorRecord(name,subject,topic,q,old,eventAt){
 const {dayKey,weekKey}=activityPeriodKeys(eventAt);
 return {attempted:true,source:'answer_check',subject,topic,prompt:String(q?.prompt||q?.q||q?.word||topic||''),type:String(q?.type||''),task:Number(q?.task)||0,instruction:String(q?.instruction||''),images:Array.isArray(q?.images)?q.images:null,image:String(q?.image||''),options:Array.isArray(q?.options)?q.options.map(String):null,correctIndex:Number.isInteger(q?.correct)?q.correct:null,accepted:Array.isArray(q?.accepted)?q.accepted.map(String):Array.isArray(q?.required)?q.required.map(String):null,required:Array.isArray(q?.required)?q.required.map(String):null,explanation:String(q?.explanation||q?.explain||''),answer:String(q?.answer||q?.answerText||''),submittedAnswer:String(q?.submittedAnswer||''),count:(Number(old?.count)||0)+1,lastWrongAt:eventAt,dayKey,weekKey,resolved:false,resolvedAt:null};
}
function reviewItemAt(item){const lastWrongAt=Number(item?.lastWrongAt)||0,resolvedAt=Number(item?.resolvedAt)||0;return item?.resolved===true?Math.max(lastWrongAt,resolvedAt)+1:lastWrongAt;}
function isFalsePositiveResolvedLearningRecord(item){
 const wrongAt=Number(item?.lastWrongAt)||0,resolvedAt=Number(item?.resolvedAt)||0;
 return item?.resolved===true&&wrongAt>0&&resolvedAt===wrongAt+1;
}

async function cleanupFalsePositiveLearningErrors(name,subject){
 if(!db||!uid||!RANKED_NAMES.includes(name))return;
 const cleanupKey=uid+':'+name+':'+subject;if(falsePositiveCleanupDone.has(cleanupKey))return;
 for(const exercise of childLearningExercises(subject)){
  const path=`learningActivity/${uid}/${name}/${exercise}`,snapshot=await get(ref(db,path)),value=snapshot.val();
  const falseItems=Object.entries(value?.errorItems||{}).filter(([,item])=>isFalsePositiveResolvedLearningRecord(item));
  if(!falseItems.length)continue;
  await runTransaction(ref(db,path),current=>{
   if(!current||typeof current!=="object")return current;
   const errors={...(current.errorItems||{})},checks={...(current.answerChecks||{})};let changed=false;
   for(const [index,item] of falseItems){
    if(!isFalsePositiveResolvedLearningRecord(errors[index]))continue;
    const checkedAt=Number(item.lastWrongAt)||Date.now(),period=activityPeriodKeys(checkedAt);
    if(!checks[index])checks[index]={attempted:true,source:"answer_check",subject:item.subject||subject,topic:item.topic||exercise,prompt:item.prompt||item.topic||exercise,dayKey:item.dayKey||period.dayKey,weekKey:item.weekKey||period.weekKey,checkedAt,lastWrongAt:0,correct:true};
    delete errors[index];changed=true;
   }
   return changed?{...current,errorItems:errors,answerChecks:checks}:current;
  });
 }
 falsePositiveCleanupDone.add(cleanupKey);
}
async function recordLearningError(name,subject,exercise,index,topic,q,correct,occurredAt=Date.now()){
 if(!learningTimeIsOpen()||!db||!uid||!SOLO_NAMES.includes(name)||!exercise||!String(q?.submittedAnswer??'').trim())return false;
 const eventAt=Number(occurredAt)||Date.now(),path=`learningActivity/${uid}/${name}/${exercise}`,acceptedAnswers=Array.isArray(q?.accepted)?q.accepted.map(String):(Array.isArray(q?.options)&&Number.isInteger(q?.correct)&&q.options[q.correct]!==undefined?[String(q.options[q.correct])]:(q?.answer!==undefined?[String(q.answer)]:null));
 let attemptId='',countRunKey='';
 // Keep the answer history, but aggregate repeated checks for one question in the same learning run.
 let activitySaved=false,duplicateInput=false;
 try{
  let changedItem=null;
  await runTransaction(ref(db,path),current=>{
   duplicateInput=false;
   const value=current&&typeof current==="object"?{...current}:{};
   const {dayKey,weekKey}=activityPeriodKeys(eventAt),key=String(index);
   if(value.dayKey!==dayKey){value.dayKey=dayKey;value.dayCount=0;}
   if(value.weekKey!==weekKey){value.weekKey=weekKey;value.weekCount=0;}
   value.lastAt=Math.max(Number(value.lastAt)||0,eventAt);
   const checks={...(value.answerChecks||{})},previous=checks[key]||{},errors={...(value.errorItems||{})},old=errors[key],sessions=Array.isArray(value.sessions)?value.sessions:[],lastSession=sessions[sessions.length-1]||{},runId=String(q?.runId||activeLearningRunIds.get(path)||String(lastSession.runId||('run_'+(Number(lastSession.startedAt)||eventAt)+'_'+String(uid).replace(/[^A-Za-z0-9_-]/g,'_')))),sameRun=Boolean(previous.attempted&&(previous.runId===runId||(!previous.runId&&Number(lastSession.startedAt)>0&&Number(previous.checkedAt)>=Number(lastSession.startedAt)))),wrongAt=correct?0:eventAt;
   countRunKey=[dayKey,runId,key].join('_');
   const sameCheckedAnswer=sameRun&&previous.eventId&&normalizeLearningAnswerForCount(previous.submittedAnswer)===normalizeLearningAnswerForCount(q?.submittedAnswer)&&previous.correct===Boolean(correct);
    if(sameCheckedAnswer){attemptId=String(previous.eventId);duplicateInput=true;return current;}

   attemptId='attempt_'+String(uid).replace(/[^A-Za-z0-9_-]/g,'_')+'_'+String(runId).replace(/[^A-Za-z0-9_-]/g,'_')+'_'+dayKey+'_'+String(index).replace(/[^A-Za-z0-9_-]/g,'_')+'_'+eventAt+'_'+Math.random().toString(36).slice(2,8);
   checks[key]={attempted:true,source:"answer_check",subject,topic,prompt:String(q?.prompt||q?.q||q?.word||topic||""),submittedAnswer:String(q?.submittedAnswer||""),accepted:acceptedAnswers,dayKey,weekKey,checkedAt:eventAt,lastWrongAt:wrongAt,correct:!!correct,eventId:attemptId,runId};
   value.answerChecks=checks;
   const answerEvents={...(value.answerEvents||{})},previousEvent=answerEvents[attemptId],eventWrongAt=Math.max(Number(previousEvent?.lastWrongAt)||0,wrongAt);
   if(correct)for(const [id,priorAttempt] of Object.entries(answerEvents))if(String(priorAttempt?.index)===key&&priorAttempt?.correct===false)answerEvents[id]={...priorAttempt,resolved:true,resolvedAt:Math.max(Number(priorAttempt.resolvedAt)||0,eventAt)};
   answerEvents[attemptId]={attempted:true,source:"answer_check",subject,topic,index:Number(index),prompt:String(q?.prompt||q?.q||q?.word||topic||""),submittedAnswer:String(q?.submittedAnswer||""),accepted:acceptedAnswers,dayKey,weekKey,checkedAt:eventAt,eventAt,lastWrongAt:eventWrongAt,correct:!!correct,resolved:false,runId};value.answerEvents=answerEvents;
   if(correct){
    if(old&&isFalsePositiveResolvedLearningRecord(old)){delete errors[key];changedItem=null;}
    else if(old){changedItem={...old,resolved:true,resolvedAt:Math.max(eventAt,Number(old.lastWrongAt)||0)+1};errors[key]=changedItem;}
    else changedItem=null;
   }else{changedItem=learningErrorRecord(name,subject,topic,q,old,eventAt);errors[key]=changedItem;}
   value.errorItems=errors;return value;
  });
  activitySaved=true;
  activitySyncWarned=false;
 }catch(e){if(!activitySyncWarned){activitySyncWarned=true;msg(`Lernantwort konnte nicht gespeichert werden (${e.code||e.message||'Firebase-Zugriff verweigert'}).`,true);}}
 const dailySaved=duplicateInput?true:await updateDailyLeaderboard(name,subject,eventAt,!correct,exercise,index,q?.prompt||q?.q||q?.word||topic,countRunKey||attemptId);
 return activitySaved;
}
function childLearningExercises(subject){if(subject==='math')return ['math_rational_battle1','math_rational_battle2','math_rational_battle3','math_rational_cards','math_exam','math_rational_exam','math_proportional_practice','math_proportional_exam1','math_proportional_exam2','math_proportional_exam3',...MATH_PROPORTIONAL_PRACTICE_BLOCKS.map(b=>`math_proportional_practice_${b.id}`),'math_proportional_worksheet','math_proportional_flashcards','math_proportional_diagrams','math_proportional_dreisatz',...FRACTION_MODULES.map(m=>`math_fraction_${m.id}`),...Object.keys(TRIANGLE_TASK_SETS).map(id=>`math_triangles_${id}`)];return learningActivityIds('english');}
async function mergeSharedLearningReview(name,subject,exercise,index,item){
 if(!item||(item.subject&&item.subject!==subject)||item.source==='live_battle'||item.source==='battle')return;
 const at=Number(item.lastWrongAt)||Date.now(),period=activityPeriodKeys(at),resolved=item.resolved===true;
 const normalized={...item,attempted:true,source:'answer_check',subject,topic:String(item.topic||exercise),prompt:String(item.prompt||item.q||item.word||exercise),count:Math.max(1,Number(item.count)||1),lastWrongAt:at,dayKey:String(item.dayKey||period.dayKey),weekKey:String(item.weekKey||period.weekKey),resolved};
 delete normalized.resolvedAt;
 if(resolved)normalized.resolvedAt=Math.max(Number(item.resolvedAt)||0,at)+1;
 const path=`learningReview/${name}/${subject}/${exercise}/${index}`;
 await runTransaction(ref(db,path),current=>!current||reviewItemAt(normalized)>=reviewItemAt(current)?normalized:current);
}
async function loadChildLearningActivity(name,subject){
 const ids=childLearningExercises(subject),rows=await Promise.all(ids.map(async id=>[id,(await get(ref(db,`learningActivity/${uid}/${name}/${id}`))).val()]));
 return Object.fromEntries(rows.filter(([,value])=>value));
}
async function importLegacyLearningErrors(subject,name){
 if(!db||!uid||!SOLO_NAMES.includes(name))return;
 const rows=[];
 const remoteRoot=subject==='math'?'mathProgress':'soloProgress';let remote={};try{remote=(await get(ref(db,`${remoteRoot}/${uid}/${name}`))).val()||{};}catch{}
 if(subject==='math'){
  for(let b=0;b<=18;b++){const local=mathLoad(name,b),cloud=remote[`battle${b+1}`]||{},state={...cloud,...local,index:Math.max(Number(local?.index)||0,Number(cloud?.done)||0),updatedAt:Math.max(Number(local?.updatedAt)||0,Number(cloud?.updatedAt)||0),mistakes:{...(cloud?.mistakes||{}),...(local?.mistakes||{})}};if(!Object.keys(state.mistakes).length)continue;let questions=b<3?MATH_BATTLES[b]:b===3?MATH_CARDS.map(([prompt,answer])=>({prompt,accepted:[answer]})):mathExamData(b)?.questions;if(!questions)continue;const exercise=mathActivityId(b),topic=mathExamData(b)?.title||RATIONAL_MATH_TITLES[b]||'Rationale Zahlen · Merkkarten';const attempted=Number.isInteger(Number(state.index))?Math.max(0,Number(state.index)):0;for(const [index,count] of Object.entries(state.mistakes)){const questionIndex=Number(index);if(Number(count)<=0||questionIndex<0||questionIndex>=attempted||!questions[questionIndex])continue;const raw=questions[Number(index)],q=raw.options?raw:{prompt:raw.prompt||raw.q,accepted:raw.accepted||[],explanation:raw.explanation||raw.explain||''};rows.push({exercise,index,topic,q,at:state.updatedAt});}}
  for(const module of FRACTION_MODULES){const local=fractionLoad(name,module.id),cloud=remote[`fraction_${module.id}`]||{},state={...cloud,...local,index:Math.max(Number(local?.index)||0,Number(cloud?.done)||0),updatedAt:Math.max(Number(local?.updatedAt)||0,Number(cloud?.updatedAt)||0),mistakes:{...(cloud?.mistakes||{}),...(local?.mistakes||{})}};const attempted=Math.max(0,Number(state?.index)||0);for(const [index,count] of Object.entries(state?.mistakes||{})){const questionIndex=Number(index);if(Number(count)>0&&questionIndex>=0&&questionIndex<attempted&&module.questions[questionIndex])rows.push({exercise:`math_fraction_${module.id}`,index:questionIndex,topic:`Bruchrechnung · ${module.title}`,q:module.questions[questionIndex],at:state.updatedAt});}}
 }else{
  for(let b=0;b<3;b++){const local=soloSaved(b),cloud=remote[`battle${b+1}`]||{},state={...cloud,...local,index:Math.max(Number(local?.index)||0,Number(cloud?.done)||0),updatedAt:Math.max(Number(local?.updatedAt)||0,Number(cloud?.updatedAt)||0),mistakes:{...(cloud?.mistakes||{}),...(local?.mistakes||{})}};const attempted=Math.max(0,Number(state?.index)||0);for(const [index,count] of Object.entries(state?.mistakes||{})){const questionIndex=Number(index);if(Number(count)>0&&questionIndex>=0&&questionIndex<attempted&&BATTLES[b]?.[questionIndex])rows.push({exercise:`english_vocab_battle${b+1}`,index:questionIndex,topic:`Vokabeln ${b+1}`,q:BATTLES[b][questionIndex],at:state.updatedAt});}}
  const listeningLocal=listenLoad(),listeningCloud=remote.listeningUnit2||{},listening={...listeningCloud,...listeningLocal,index:Math.max(Number(listeningLocal?.index)||0,Number(listeningCloud?.done)||0),updatedAt:Math.max(Number(listeningLocal?.updatedAt)||0,Number(listeningCloud?.updatedAt)||0),mistakes:{...(listeningCloud?.mistakes||{}),...(listeningLocal?.mistakes||{})}},listeningAttempted=Math.max(0,Number(listening.index)||0);for(const [index,count] of Object.entries((!listeningCloud.runId||/^solo-/.test(String(listeningCloud.runId)))?listening?.mistakes||{}:{})){const questionIndex=Number(index);if(Number(count)>0&&questionIndex>=0&&questionIndex<listeningAttempted&&LISTENING_QUESTIONS[questionIndex])rows.push({exercise:'english_listening',index:questionIndex,topic:'Listening · Activity weekend in Cardiff',q:LISTENING_QUESTIONS[questionIndex],at:listening.updatedAt});}
  for(let station=0;station<2;station++)for(let task=0;task<GRAMMAR[station].tasks.length;task++){const record=firstRead('grammar',station+'_'+task);for(const error of record?.errors||[]){if(!String(error.answer||'').trim())continue;const index=Number(error.position)-1,answers=String(error.correct||'').split(' / ').filter(Boolean),exercise=`english_grammar_${station+1}_task${task+1}`,question=GRAMMAR[station].tasks[task].items?.[index],prompt=question?`${question[0]} _____ ${question[1]}`:`${GRAMMAR[station].tasks[task].title} · Aufgabe ${index+1}`;if(answers.length)rows.push({exercise,index,topic:`${GRAMMAR[station].title} · ${GRAMMAR[station].tasks[task].title}`,q:{prompt,accepted:answers}});}}
  const workPages=[
   {exercise:'english_vocab_work_page1',topic:'Vokabelarbeit · Station 1 · Seite 1',answers:VOCAB_WORK_ANSWERS[1],values:vocabWorkLoad(1),saved:vocabWorkSavedResult(1)},
   {exercise:'english_vocab_work_page2',topic:'Vokabelarbeit · Station 1 · Seite 2',answers:VOCAB_WORK_ANSWERS[2],values:vocabWorkLoad(2),saved:vocabWorkSavedResult(2)},
   {exercise:'english_vocab_work_station2_page1',topic:'Vokabelarbeit · Station 2 · Seite 1',answers:VOCAB_WORK_STATION2_ANSWERS[1],values:vocabWorkStation2Load(1),saved:vocabWorkStation2SavedResult(1)},
   {exercise:'english_vocab_work_station2_page2',topic:'Vokabelarbeit · Station 2 · Seite 2',answers:VOCAB_WORK_STATION2_ANSWERS[2],values:vocabWorkStation2Load(2),saved:vocabWorkStation2SavedResult(2)}
  ];
  for(const page of workPages){if(!page.saved||!Array.isArray(page.values))continue;page.answers.forEach((accepted,index)=>{const answer=String(page.values[index]||'');if(answer.trim()&&!accepted.some(value=>grammarNormalize(value)===grammarNormalize(answer)))rows.push({exercise:page.exercise,index,topic:page.topic,q:{prompt:`${page.topic} · Aufgabe ${index+1}`,accepted}});});}
  const reading=readingLoad(),draft=reading;
  if(reading?.checked&&draft){const paragraphOptions=['1','2','3','4','-'];READING_HEADINGS.forEach((question,index)=>{if(question.correct==='-')return;const selected=String(draft.matches?.[index]||'').trim();if(selected&&selected!==question.correct)rows.push({exercise:'english_reading',index,topic:'Reading · Cardiff Castle · Überschriften',q:{prompt:question.text,options:paragraphOptions,correct:paragraphOptions.indexOf(question.correct),type:'tf'}});});const truthOptions=['Right','Wrong','Not in the text'];READING_STATEMENTS.forEach(([prompt,correct],index)=>{const selected=String(draft.truth?.[index]||'').trim();if(selected&&selected!==correct)rows.push({exercise:'english_reading',index:READING_HEADINGS.length+index,topic:'Reading · Cardiff Castle · Aussagen',q:{prompt,options:truthOptions,correct:truthOptions.indexOf(({right:'Right',wrong:'Wrong',not:'Not in the text'})[correct]),type:'tf'}});});}
 }
 if(!rows.length)return [];
 const existing=await loadChildLearningActivity(name,subject),latestByExercise=new Map();for(const row of rows){const old=latestByExercise.get(row.exercise)||0;latestByExercise.set(row.exercise,Math.max(old,Number(row.at)||0));}
 await Promise.all([...latestByExercise].map(([exercise,at])=>restoreLearningActivityAt(name,exercise,at)));
 await Promise.all(rows.filter(row=>!existing[row.exercise]?.errorItems?.[String(row.index)]).map(row=>recordLearningError(name,subject,row.exercise,row.index,row.topic,row.q,false,row.at||Date.now())));
  return rows;
}
function errorPeriodChoice(subject){errorEvalSubject=subject;errorEvalMode='analytics';errorEvalPeriod='';errorEvalTopics=[];errorEvalQueue=[];errorEvalCurrent=null;const names=SOLO_NAMES.map((n,i)=>btn(esc(n),`errorName${subject}_${i}`));app.innerHTML=card(`<h2>📊 ${subject==='math'?'Mathe':'Englisch'}-Auswertung</h2><p>Wähle dein Kind.</p><div class="name-actions">${names.join('')}</div>`)+card(btn('Zurück','home','alt'));}
function learningActivityLabel(exercise){
 const fixed={english_listening:'Listening',english_reading:'Reading',math_rational_cards:'Rationale Zahlen · Merkkarten',math_proportional_practice:'Proportional / Antiproportional · Übung',math_proportional_worksheet:'Proportional · Arbeitsblatt',math_proportional_flashcards:'Proportional · Lernkarten',math_proportional_diagrams:'Zuordnungen und Diagramme',math_proportional_dreisatz:'Proportional / Antiproportional · Dreisatz-Aufgaben'};
 if(fixed[exercise])return fixed[exercise];if(String(exercise).startsWith('math_triangles_')){const set=TRIANGLE_TASK_SETS[String(exercise).slice('math_triangles_'.length)];if(set)return 'Dreiecke · '+set.title;}
 let match=String(exercise).match(/^english_vocab_work_page(\\d+)$/);if(match)return 'Vokabelarbeit · Seite '+match[1];
 match=String(exercise).match(/^english_vocab_work_station2_page(\\d+)$/);if(match)return 'Vokabelarbeit · Station 2 · Seite '+match[1];
 match=String(exercise).match(/^english_grammar_(\\d+)_task(\\d+)$/);if(match){const task=GRAMMAR[Number(match[1])-1]?.tasks?.[Number(match[2])-1]?.title;return 'Grammatik · Station '+match[1]+(task?' · '+task:'');}
 match=String(exercise).match(/^english_writing_task(\\d+)$/);if(match)return 'Writing · Aufgabe '+match[1];
 match=String(exercise).match(/^math_rational_battle(\\d+)$/);if(match)return RATIONAL_MATH_TITLES[Number(match[1])-1]||'Rationale Zahlen · Battle '+match[1];
 match=String(exercise).match(/^math_fraction_(.+)$/);if(match){const module=FRACTION_MODULES.find(item=>item.id===match[1]);return module?'Bruchrechnung · '+module.title:'Bruchrechnung';}
 match=String(exercise).match(/^math_proportional_practice_(.+)$/);if(match){const block=MATH_PROPORTIONAL_PRACTICE_BLOCKS.find(item=>item.id===match[1]);return block?'Proportional / Antiproportional · '+block.title:'Proportional / Antiproportional';}
 if(exercise==='english_vocab_station2_task1')return 'Vokabeln · Übernachtungsorte';if(exercise==='english_vocab_station2_task2')return 'Vokabeln · Favourite holiday';return String(exercise).replace(/^(english|math)_/,'').replace(/_/g,' ');
}
function learningReviewSubjectChoice(name){
 if(!SOLO_NAMES.includes(name)){soloChooseName();return;}
 if(!db||!uid){msg('Verbindung wird hergestellt. Bitte gleich noch einmal öffnen.',true);return;}
 errorEvalName=name;errorEvalSubject='child';errorEvalMode='childReview';errorEvalPeriod='';errorEvalTopics=[];errorEvalQueue=[];errorEvalCurrent=null;
 app.innerHTML=card(`<h2>📘 ${esc(name)} · Fehler wiederholen</h2><p>Wähle ein Fach. Die Fehler werden getrennt angezeigt.</p><div class="name-actions">${btn('🇬🇧 Englisch · Fehler üben','reviewEnglishChild','english-learn-action')}</div>`)+card(btn('Zurück zum Lernen','reviewBack','alt'));
}
async function learningReview(name,subject=''){
 if(!SOLO_NAMES.includes(name)){soloChooseName();return;}

 if(!db||!uid){msg('Verbindung wird hergestellt. Bitte gleich noch einmal öffnen.',true);return;}
 soloName=name;mathName=name;localStorage.setItem('vb2solo_name',name);localStorage.setItem('vb2math_name',name);
 if(subject!=='english'&&subject!=='math'){learningReviewSubjectChoice(name);return;}
 errorEvalSubject=subject;errorEvalMode='childReview';errorEvalPeriod='';errorEvalName=name;errorEvalTopics=[];errorEvalQueue=[];errorEvalCurrent=null;
 app.innerHTML=card(`<h2>📘 ${esc(name)} · ${subject==='math'?'Mathe':'Englisch'}-Fehler</h2><p>Offene Fehler werden nach Thema geladen …</p>`);
 try{
  const data=await loadChildLearningActivity(name,subject),topics=new Map();
  for(const [exercise,entry] of Object.entries(data))for(const [index,item] of Object.entries(entry?.errorItems||{})){
   if(isRemovedVocabBattleActivity(exercise))continue;
   const itemSubject=item?.subject|| (exercise.startsWith('math_')?'math':'english');
   const hasAttemptEvidence=item?.attempted===true||Number(index)<Math.max(0,Number(entry?.live?.done)||0);
   if(itemSubject!==subject||(subject==='math'&&(/(?:^math_rational|^math_exam$|^rational_)/i.test(String(exercise))||/rational(?:e|en)?\s+zahlen|rational_/i.test(String(item?.topic||''))||/rational(?:e|en)?\s+zahlen/i.test(learningActivityLabel(exercise)) ))||item?.resolved===true||item?.source==='live_battle'||item?.source==='battle'||!hasAttemptEvidence)continue;
   const reviewItem={...item,subject};
   if(!reviewItem.image&&Array.isArray(reviewItem.images)&&reviewItem.images.length===1)reviewItem.image=String(reviewItem.images[0]||'');
   const station2Picture=String(exercise).match(/^english_vocab_work_station2_page1$/);
   if(station2Picture&&Number(index)<6)reviewItem.image=VOCAB_WORK_STATION2_BATTLE_QUESTIONS[Number(index)]?.image||'';
   const vocabWorkReview=vocabWorkReviewData(String(exercise),Number(index));
   if(vocabWorkReview){
    reviewItem.prompt=vocabWorkReview.prompt;
    reviewItem.instruction=vocabWorkReview.instruction;
    const station1=String(exercise).match(/^english_vocab_work_page(\d+)$/),station2=String(exercise).match(/^english_vocab_work_station2_page(\d+)$/);
    const canonicalAnswers=station1?VOCAB_WORK_ANSWERS[Number(station1[1])]?.[Number(index)]:station2?VOCAB_WORK_STATION2_ANSWERS[Number(station2[1])]?.[Number(index)]:null;
    if(Array.isArray(canonicalAnswers)){
     reviewItem.accepted=canonicalAnswers.map(String);
     reviewItem.answer='';
     reviewItem.type='text';
     delete reviewItem.options;
     delete reviewItem.correctIndex;
     delete reviewItem.required;
    }
   }
   if(isRemovedVocabBattleActivity(exercise))continue;
   const storedTitle=String(item.topic||''),title=storedTitle||learningActivityLabel(exercise),key=`${subject}::${title}`;
   if(!topics.has(key))topics.set(key,{title,subject,items:[]});
   topics.get(key).items.push({exercise,index,item:reviewItem});
  }
  errorEvalTopics=[...topics.values()].map(group=>({...group,items:group.items.sort((a,b)=>Number(a.item.lastWrongAt||0)-Number(b.item.lastWrongAt||0))}));
  const count=errorEvalTopics.reduce((total,group)=>total+group.items.length,0),label=subject==='math'?'🔢 Mathe':'🇬🇧 Englisch';
  const blocks=errorEvalTopics.length?errorEvalTopics.map((group,index)=>`<div class="player"><h3>${esc(group.title)}</h3><p>${group.items.length} Aufgabe${group.items.length===1?'':'n'} offen</p>${btn(`Jetzt üben (${group.items.length})`,`reviewTopic${index}`)}</div>`).join(''):'<p class="muted">Keine offenen Fehler in diesem Fach. ✅</p>';
  app.innerHTML=card(`<h2>📘 ${esc(name)} · ${label} · Das muss ich erneut lernen</h2><p>Jede Aufgabe bleibt hier, bis sie richtig gelöst ist. Danach wird sie aus dieser Liste entfernt.</p><p><strong>${count} Aufgabe${count===1?'':'n'} offen</strong></p>${blocks}`)+card(btn(`Zurück zum ${subject==='math'?'Mathe-':'Englisch-'}Lernen`,'reviewBack','alt'));
  const importKey=`vb2_legacy_review_import_${uid}_${name}_${subject}`;
  if(localStorage.getItem(importKey)!=='1'&&!legacyLearningImportPending.has(importKey)){
   legacyLearningImportPending.add(importKey);
   void importLegacyLearningErrors(subject,name).then(()=>{
    localStorage.setItem(importKey,'1');
    if(errorEvalMode==='childReview'&&errorEvalName===name&&errorEvalSubject===subject)void learningReview(name,subject);
   }).catch(error=>{if(errorEvalMode==='childReview'&&errorEvalName===name&&errorEvalSubject===subject)msg(`Ältere Fehler konnten nicht ergänzt werden (${error.code||error.message}).`,true);}).finally(()=>legacyLearningImportPending.delete(importKey));
  }
 }catch(e){msg('Wiederholaufgaben konnten nicht geladen werden: '+e.message,true);}
}
async function errorEvaluation(subject,period){
 const name=subject==='math'?mathName:soloName;if(!name||!SOLO_NAMES.includes(name)){errorPeriodChoice(subject);return;}if(!db||!uid){msg('Verbindung wird hergestellt. Bitte gleich noch einmal öffnen.',true);return;}
 errorEvalMode='analytics';errorEvalName=name;
 if(!period){errorEvalSubject=subject;errorEvalPeriod='';app.innerHTML=card(`<h2>📊 ${subject==='math'?'Mathe':'Englisch'}-Auswertung · ${esc(name)}</h2><p>Welchen Zeitraum möchtest du ansehen?</p><div class="name-actions">${btn('📅 Tägliche Auswertung','errorPeriod_day')}${btn('🗓️ Wöchentliche Auswertung','errorPeriod_week')}</div>`)+card(btn('Zurück','home','alt'));return;}
 errorEvalSubject=subject;errorEvalPeriod=period;app.innerHTML=card('<h2>Auswertung wird geladen …</h2>');
 try{await importLegacyLearningErrors(subject,name);const data=await loadChildLearningActivity(name,subject),keys=activityPeriodKeys(),topics=new Map();for(const [exercise,entry] of Object.entries(data)){if(isRemovedVocabBattleActivity(exercise)||exercise==='english_vocab_work_battle1'||exercise==='english_vocab_work_battle2')continue;for(const [index,item] of Object.entries(entry?.errorItems||{})){if(item?.subject!==subject)continue;const inPeriod=period==='day'?item.dayKey===keys.dayKey:item.weekKey===keys.weekKey;if(!inPeriod&&!item.resolved){/* offene Fehler bleiben sichtbar, bis sie richtig gelöst sind */}else if(!inPeriod)continue;const topic=String(item.topic||exercise);if(!topics.has(topic))topics.set(topic,[]);topics.get(topic).push({exercise,index,item});}}
  errorEvalTopics=[...topics.entries()].map(([title,items])=>({title,items:items.sort((a,b)=>Number(a.item.lastWrongAt||0)-Number(b.item.lastWrongAt||0))}));const openCount=errorEvalTopics.reduce((n,t)=>n+t.items.filter(x=>!x.item.resolved).length,0),periodLabel=period==='day'?'Heute':'Diese Woche';
  const activityField=period==='day'?'dayCount':'weekCount',activityKey=period==='day'?'dayKey':'weekKey',activityDate=period==='day'?keys.dayKey:keys.weekKey,activityTitle=period==='day'?'Heute geübt':'Diese Woche geübt',activityRows=Object.entries(data).filter(([exercise,entry])=>!isRemovedVocabBattleActivity(exercise)&&exercise!=='english_vocab_work_battle1'&&exercise!=='english_vocab_work_battle2'&&entry?.[activityKey]===activityDate&&Number(entry[activityField])>0).sort((a,b)=>Number(b[1].lastAt||0)-Number(a[1].lastAt||0));
  const activitySummary=activityRows.length?`<div class="player"><h3>${activityTitle}</h3>${activityRows.map(([exercise,entry])=>`<p>📘 ${esc(learningActivityLabel(exercise))} · ${Number(entry[activityField])}× gestartet oder fortgesetzt</p>`).join('')}</div>`:'';
  const blocks=errorEvalTopics.length?errorEvalTopics.map((t,i)=>{const open=t.items.filter(x=>!x.item.resolved).length,done=t.items.length-open;return `<div class="player"><h3>${esc(t.title)}</h3><p>${open} offen · ${done} richtig bearbeitet</p>${open?btn(`Fehler üben (${open})`,`errorTopic${i}`):'<p class="good">✅ Alle Fehler richtig bearbeitet</p>'}</div>`;}).join(''):'<p class="muted">Keine Fehler für diesen Zeitraum. Richtig beantwortete Aufgaben erscheinen hier nicht als Fehler.</p>';
  app.innerHTML=card(`<h2>📊 ${subject==='math'?'Mathe':'Englisch'} · ${periodLabel} · ${esc(name)}</h2><p>Nach Themen gebündelt. Offene Fehler bleiben hier, bis du sie richtig löst.</p>${activitySummary}<p><strong>${openCount} noch offen</strong></p>${blocks}<div class="name-actions">${btn('📅 Tägliche Auswertung','errorPeriod_day','alt')}${btn('🗓️ Wöchentliche Auswertung','errorPeriod_week','alt')}</div>`)+card(btn('Zurück zur Übersicht','errorSubjectHome','alt'));
 }catch(e){msg('Auswertung konnte nicht geladen werden: '+e.message,true);}
}
function errorPracticeStart(topicIndex){const topic=errorEvalTopics[topicIndex];if(!topic)return;errorEvalQueue=topic.items.filter(x=>!x.item.resolved);errorEvalCurrent={topicIndex,position:0};errorPracticeVariant=null;errorPracticeVariantOffset=0;errorPracticeShow();}
function similarErrorQuestion(entry,offset=1){
 const exercise=String(entry?.exercise||''),index=Number(entry?.index)||0;let bank=null;
 let match=exercise.match(/^english_vocab_battle([1-3])$/);if(match)bank=BATTLES[Number(match[1])-1];
 match=exercise.match(/^math_rational_battle([1-3])$/);if(match)bank=MATH_BATTLES[Number(match[1])-1];
 match=exercise.match(/^math_fraction_(.+)$/);if(match)bank=FRACTION_MODULES.find(x=>x.id===match[1])?.questions||null;
 if(exercise==='math_exam')bank=MATH_EXAM_BATTLE;else if(exercise==='math_rational_exam')bank=MATH_RATIONAL_EXAM_BATTLE;else if(exercise==='math_proportional_practice')bank=MATH_PROPORTIONAL_EXAM_BATTLE;
 match=exercise.match(/^math_proportional_exam([1-3])$/);if(match)bank=MATH_PROPORTIONAL_CLASSWORKS[Number(match[1])-1]?.questions||null;
 match=exercise.match(/^math_proportional_practice_(.+)$/);if(match)bank=MATH_PROPORTIONAL_PRACTICE_BLOCKS.find(x=>x.id===match[1])?.questions||null;
 match=exercise.match(/^english_grammar_([12])_task(\d+)$/);if(match){const task=GRAMMAR[Number(match[1])-1]?.tasks[Number(match[2])-1];if(task?.items?.length>1)bank=task.items.map(([before,after,accepted])=>({prompt:before+' _____ '+after,accepted}));}
 if(exercise==='english_listening')bank=LISTENING_QUESTIONS;
 match=exercise.match(/^english_vocab_work_(?:station2_)?page([12])$/);if(match){const station2=exercise.includes('station2'),page=Number(match[1]),answers=station2?VOCAB_WORK_STATION2_ANSWERS[page]:VOCAB_WORK_ANSWERS[page],prompts=station2?VOCAB_WORK_STATION2_REVIEW_PROMPTS[page]:VOCAB_WORK_REVIEW_PROMPTS[page];if(Array.isArray(answers))bank=answers.map((accepted,i)=>({prompt:prompts?.[i]||`Aufgabe ${i+1}`,instruction:station2?(page===1?'Name the first-aid item or complete the sentence.':'Complete the sentences or name the emergency services.'):(page===2?'Complete Julie’s message with the right words.':'Complete the vocabulary exercise.'),accepted}));}
 if(exercise==='english_reading'){
  const paragraphOptions=['1','2','3','4','-'],truthOptions=['Right','Wrong','Not in the text'];
  bank=[...READING_HEADINGS.map(q=>({prompt:q.text,options:paragraphOptions,correctIndex:paragraphOptions.indexOf(q.correct),type:'tf'})),...READING_STATEMENTS.map(([prompt,correct])=>({prompt,options:truthOptions,correctIndex:truthOptions.indexOf(({right:'Right',wrong:'Wrong',not:'Not in the text'})[correct]),type:'tf'}))];
 }
 if(!Array.isArray(bank)||bank.length<2)return null;
 const q=bank[(index+Math.max(1,Number(offset)||1))%bank.length];if(!q)return null;
 const correctIndex=Number.isInteger(q.correctIndex)?q.correctIndex:Number.isInteger(q.correct)?q.correct:null;
 const accepted=Array.isArray(q.accepted)?q.accepted:Array.isArray(q.required)?q.required:correctIndex!==null&&Array.isArray(q.options)?[q.options[correctIndex]]:q.answerText?[q.answerText]:[];
 return {...q,prompt:String(q.prompt||q.q||q.word||entry.item.prompt||''),accepted,correctIndex,answer:String(q.answer||q.answerText||'')};
}
function errorPracticeSimilar(){if(!errorEvalCurrent||!errorEvalQueue.length)return;const next=similarErrorQuestion(errorEvalQueue[0],errorPracticeVariantOffset+1);if(!next)return;errorPracticeVariant=next;errorPracticeVariantOffset++;errorPracticeShow();}
function errorPracticeShow(){
 if(!errorEvalCurrent)return;
 const group=errorEvalTopics[errorEvalCurrent.topicIndex];
 errorEvalQueue=group.items.filter(x=>!x.item.resolved);
 if(!errorEvalQueue.length){if(errorEvalMode==='childReview')void learningReview(errorEvalName,errorEvalSubject);else void errorEvaluation(errorEvalSubject,errorEvalPeriod);return;}
 const entry=errorEvalQueue[0],item=errorPracticeVariant||entry.item,worksheet={...item,q:item.prompt,answerText:item.answer},activeItemMarkup='<span hidden data-error-active-item="'+esc(JSON.stringify(item))+'"></span>';
 let input;
 if(item.type==='order')input=`${listeningControls(worksheet,'error')}<button data-error-listening-submit="order">Antwort prüfen</button>`;
 else if(item.options)input=`<div class="answers">${item.options.map((o,i)=>`<button data-error-answer="${i}">${item.subject==='math'?mathText(o):esc(o)}</button>`).join('')}</div>`;
 else input=`<label>Deine Antwort<textarea data-error-text rows="${item.type==='open'?3:1}" autocomplete="off" autocapitalize="none"></textarea></label>${btn('Antwort prüfen','errorTextCheck')}`;
 const exercise=String(entry.exercise||''),vocabBattle=exercise.match(/^english_vocab_battle([1-3])$/),mathBattle=exercise.match(/^math_rational_battle([1-3])$/),fraction=exercise.match(/^math_fraction_(.+)$/),images=[...new Set([...(Array.isArray(item.images)?item.images:[]),item.image].map(src=>String(src||'').trim()).filter(Boolean))];
 const heading=vocabBattle?`🇬🇧 ${errorEvalName} · Vokabeln ${vocabBattle[1]}`:mathBattle?`🔢 ${RATIONAL_MATH_TITLES[Number(mathBattle[1])-1]}`:fraction?`➗ ${FRACTION_MODULES.find(x=>x.id===fraction[1])?.shortTitle||group.title}`:exercise==='english_listening'?`🎧 ${errorEvalName} · Listening · Aufgabe ${item.task||Math.floor(Number(entry.index)/6)+1}`:exercise==='english_reading'?'📖 Reading · Cardiff Castle':`📘 ${errorEvalName} · ${group.title}`;
 const progress=vocabBattle?`<p>Frage ${Number(entry.index)+1}/30</p>`:mathBattle?`<p>Aufgabe ${Number(entry.index)+1}/30</p>`:fraction?`<p>Aufgabe ${Number(entry.index)+1} von ${FRACTION_MODULES.find(x=>x.id===fraction[1])?.questions.length||0}</p>`:'';
 const imageMarkup=images.map((src,index)=>'<img src="'+esc(src)+'" alt="Bild '+(index+1)+' zur Aufgabe" style="display:block;width:min(100%,340px);max-height:240px;object-fit:contain;background:#fff;border-radius:14px;border:2px solid #a9bad0;padding:8px;margin:12px auto">').join('');
 const audioMarkup=exercise==='english_listening'?'<audio controls preload="none" style="width:100%"><source src="./rl3_track3.mp3" type="audio/mpeg">Dein Browser unterstützt die Audiowiedergabe nicht.</audio><p class="muted">Höre dir den Beitrag an. Du kannst die Aufnahme erneut starten.</p>':'';
 const readingContext=exercise==='english_reading'?card(readingBattleTextCard()):'';
 app.innerHTML=card(`${activeItemMarkup}<p class="muted">${esc(heading)} · ${errorEvalQueue.length} noch offen</p>${readingContext}${progress}<h2>${item.subject==='math'?mathText(item.prompt||'Aufgabe'):esc(item.prompt||'Aufgabe')}</h2>${audioMarkup}${item.instruction?`<p class="muted">${esc(item.instruction)}</p>`:''}${imageMarkup}${item.type==='order'||item.task?listeningTaskImage(item.task):''}${input}<div id="error-feedback"></div>`)+card(btn('Zur Themenliste','errorRefresh','alt'));
}
async function errorPracticeAnswer(value){
 if(!errorEvalCurrent||!errorEvalQueue.length)return;
 const entry=errorEvalQueue[0],item=entry.item;let activeItem=null;try{activeItem=JSON.parse(document.querySelector('[data-error-active-item]')?.dataset.errorActiveItem||'null');}catch{}const practiceItem=activeItem||errorPracticeVariant||item,typed=String(value??'').trim();
 let correct;
 const accepted=Array.isArray(practiceItem.accepted)&&practiceItem.accepted.length?practiceItem.accepted:Array.isArray(practiceItem.required)&&practiceItem.required.length?practiceItem.required:practiceItem.answer?[practiceItem.answer]:[];
 if(practiceItem.type==='order')correct=Array.isArray(value)&&value.map(String).join(',')===(practiceItem.accepted||[]).join(',');
 else if(Array.isArray(practiceItem.options)&&practiceItem.correctIndex!==null&&practiceItem.correctIndex!==undefined&&Number.isInteger(Number(practiceItem.correctIndex)))correct=Number(value)===Number(practiceItem.correctIndex);
 else if(Array.isArray(practiceItem.options)){const selected=practiceItem.options[Number(value)];correct=Boolean(selected)&&accepted.some(x=>grammarNormalize(x)===grammarNormalize(selected));}
 else if(practiceItem.type==='open'){const required=Array.isArray(practiceItem.required)&&practiceItem.required.length?practiceItem.required:accepted;correct=required.length>0&&required.every(term=>grammarNormalize(typed).includes(grammarNormalize(term)));}
 else correct=accepted.some(x=>grammarNormalize(x)===grammarNormalize(typed));
 const subject=errorEvalSubject==='math'||errorEvalSubject==='english'?errorEvalSubject:(item.subject||(entry.exercise.startsWith('math_')?'math':'english'));
 const reviewRunId=entry.reviewRunId||(entry.reviewRunId='review_'+Date.now()+'_'+String(entry.index));const saved=await recordLearningError(errorEvalName,subject,entry.exercise,entry.index,item.topic,{...item,submittedAnswer:Array.isArray(value)?value.join(', '):typed,runId:reviewRunId},correct);
 if(!saved){const fb=document.querySelector('#error-feedback');if(fb)fb.innerHTML='<p class="error">Der Lernstand konnte nicht gespeichert werden. Bitte Verbindung prüfen und erneut versuchen.</p>';return;}
 if(correct){
  item.resolved=true;errorEvalQueue.shift();
  if(errorEvalMode==='childReview'){
   errorPracticeVariant=null;errorPracticeVariantOffset=0;
   if(errorEvalQueue.length){msg('✅ Richtig. Die gelöste Aufgabe wurde entfernt.',false);errorPracticeShow();}
   else await learningReview(errorEvalName,errorEvalSubject);
   return;
  }
  errorPracticeVariant=null;errorPracticeVariantOffset=0;
  const feedback=document.querySelector('#error-feedback');
  if(feedback)feedback.innerHTML='<p class="good"><strong>✅ Richtig! Die Aufgabe ist erledigt und aus der offenen Liste entfernt.</strong></p>'+btn(errorEvalQueue.length?'Weiter ➜':'Zur Themenliste','errorPracticeNext');
  else errorPracticeShow();
  return;
 }
 const fb=document.querySelector('#error-feedback');
 if(fb){const answer=Array.isArray(practiceItem.options)&&practiceItem.correctIndex!==null&&practiceItem.correctIndex!==undefined?String(practiceItem.options[practiceItem.correctIndex]??''):accepted.join(' / ');const explanation=String(practiceItem.explanation||practiceItem.explain||practiceItem.steps||'');const similar=similarErrorQuestion(entry,errorPracticeVariantOffset+1);fb.innerHTML='<p class="error"><strong>❌ Deine Eingabe war falsch.</strong></p>'+(answer?'<p><strong>Richtige Lösung:</strong> '+esc(answer)+'</p>':'')+(explanation?'<p style="white-space:pre-line"><strong>Erklärung:</strong> '+mathText(explanation)+'</p>':'')+(similar?'<p>Jetzt übst du mit einer ähnlichen neuen Aufgabe.</p><button type="button" data-error-similar>Ähnliche Aufgabe üben</button>':'<p>Die Aufgabe bleibt offen. Sie verschwindet erst nach einer richtigen Antwort.</p>'); }
}
function subjectNameForErrors(){return errorEvalSubject==='math'?mathName:soloName;}
function errorPracticeNext(){if(errorEvalCurrent&&errorEvalQueue.length){errorPracticeShow();return;}if(errorEvalMode==='childReview')void learningReview(errorEvalName,errorEvalSubject);else void errorEvaluation(errorEvalSubject,errorEvalPeriod);}
function errorEvaluationAction(action){if(action==='dailyWeeklyOverview'){void showChildDailyWeeklyOverview();return true;}if(action==='dailyLeaderboardEnglish'){void showDailyLeaderboard('english');return true;}if(action==='dailyLeaderboardMath'){void showDailyLeaderboard('math');return true;}const reviewMatch=action.match(/^reviewChild(\d)$/);if(reviewMatch){void learningReview(SOLO_NAMES[Number(reviewMatch[1])]);return true;}if(action==='reviewEnglishChild'){void learningReview(soloName,'english');return true;}if(action==='reviewMathChild'){if(mathNeedName('reviewMathChild'))return true;void learningReview(mathName,'math');return true;}if(action==='reviewSwitchEnglish'){void learningReview(errorEvalName,'english');return true;}if(action==='reviewSwitchMath'){void learningReview(errorEvalName,'math');return true;}if(action==='reviewSubjectBack'){learningReviewSubjectChoice(errorEvalName);return true;}if(/^reviewTopic\d+$/.test(action)){errorPracticeStart(Number(action.slice(11)));return true;}if(action==='errorMath'){errorPeriodChoice('math');return true;}if(action==='errorEnglish'){errorPeriodChoice('english');return true;}if(action.startsWith('errorName')){const [,subject,index]=action.match(/^errorName(math|english)_(\d)$/)||[];if(!subject)return true;const name=SOLO_NAMES[Number(index)];if(subject==='math'){mathName=name;localStorage.setItem('vb2math_name',name);}else{soloName=name;localStorage.setItem('vb2solo_name',name);}errorEvaluation(subject);return true;}if(action==='errorPeriod_day'||action==='errorPeriod_week'){errorEvaluation(errorEvalSubject,action.endsWith('day')?'day':'week');return true;}if(/^errorTopic\d+$/.test(action)){errorPracticeStart(Number(action.slice(10)));return true;}if(action==='errorPracticeNext'){errorPracticeNext();return true;}if(action==='errorRefresh'){if(errorEvalMode==='childReview')void learningReview(errorEvalName,errorEvalSubject);else void errorEvaluation(errorEvalSubject,errorEvalPeriod);return true;}if(action==='reviewBack'){if(errorEvalName&&errorEvalMode==='childReview'){soloName=errorEvalName;mathName=errorEvalName;if(errorEvalSubject==='math')mathHome();else soloHome();}else if(errorEvalName){soloName=errorEvalName;mathName=errorEvalName;soloHome();}else home();return true;}if(action==='errorSubjectHome'){if(errorEvalSubject==='math')mathHome();else soloHome();return true;}if(action==='errorTextCheck'){const value=document.querySelector('[data-error-text]')?.value||'';void errorPracticeAnswer(value);return true;}return false;}
let soloName=localStorage.getItem('vb2solo_name')||'';if(soloName&&!SOLO_NAMES.includes(soloName)){localStorage.removeItem('vb2solo_name');soloName='';}
let dashboardUnsubscribe=null,soloHeartbeat=null;
function resetStamp(name,subject='english'){
 return Math.max(Number(resetState.all)||0,Number(resetState[name])||0,Number(resetState[`${subject}_${name}`])||0);
}
function clearLocalLearning(name,subject){
 const prefixes=subject==='math'?[`vb2math_${name}_battle_`]:[`vb2solo_${name}_battle_`,`vb2first_${name}_`,`vb2grammar_${name}_`,`vb2gap_${name}_`,`vb2listen_${name}_`,`vb2writing_${name}_`];
 for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&prefixes.some(p=>k.startsWith(p)))localStorage.removeItem(k);}
 if(subject==='math'){for(const m of FRACTION_MODULES)localStorage.removeItem('vb2math_'+name+'_fraction_'+m.id);if(mathName===name)mathRun=null;}
 if(subject==='english'&&soloName===name){solo=null;stopSoloHeartbeat();grammarStation=null;grammarTask=null;}
}
function applyResetState(state){
 resetState=state&&typeof state==='object'?state:{};
 let activeEnglish=false,activeMath=false;
 for(const name of SOLO_NAMES){
  for(const subject of ['english','math']){
   const stamp=resetStamp(name,subject),seenKey=`vb2reset_seen_${subject}_${name}`;
   // Preserve previous legacy reset acknowledgement when upgrading.
   const oldSeen=Number(localStorage.getItem(`vb2reset_seen_${name}`)||0);
   const seen=Math.max(Number(localStorage.getItem(seenKey)||0),oldSeen);
   if(stamp>seen){
    clearLocalLearning(name,subject);
    localStorage.setItem(seenKey,String(stamp));
    if(subject==='english'&&soloName===name)activeEnglish=true;
    if(subject==='math'&&mathName===name)activeMath=true;
   }
  }
  for(const mod of FRACTION_MODULES){
   const stamp=Number(resetState[name+'__math_fraction_'+mod.id])||0;
   const seenKey='vb2reset_seen_math_'+name+'_fraction_'+mod.id;
   if(stamp>Number(localStorage.getItem(seenKey)||0)){
    localStorage.removeItem('vb2math_'+name+'_fraction_'+mod.id);
    localStorage.setItem(seenKey,String(stamp));
    if(mathName===name&&fractionRun?.id===mod.id){fractionRun=null;activeMath=true;}
   }
  }
  const vocabWorkResetKeys={
   vocabWork1:[`vb2vocabwork_${name}_station1_page1`,`vb2vocabwork_result_${name}_station1_page1`],
   vocabWork2:[`vb2vocabwork_${name}_station1_page2`,`vb2vocabwork_result_${name}_station1_page2`],
   vocabWorkStation2Page1:[`vb2vocabwork_${name}_station2_page1`,`vb2vocabwork_result_${name}_station2_page1`],
   vocabWorkStation2Page2:[`vb2vocabwork_${name}_station2_page2`,`vb2vocabwork_result_${name}_station2_page2`]
  };
  for(const [moduleId,keys] of Object.entries(vocabWorkResetKeys)){
   const stamp=Number(resetState[`${name}__${moduleId}`])||0,seenKey=`vb2reset_seen_english_${name}_${moduleId}`;
   if(stamp>Number(localStorage.getItem(seenKey)||0)){
    for(const key of keys)localStorage.removeItem(key);
    localStorage.setItem(seenKey,String(stamp));
    if(soloName===name)activeEnglish=true;
   }
  }
  const examStamp=Number(resetState[name+'__math_battle6']
)||0,examSeenKey=`vb2reset_seen_math_${name}_battle6`;
  if(examStamp>Number(localStorage.getItem(examSeenKey)||0)){
   localStorage.removeItem(mathKey(name,5));
   localStorage.setItem(examSeenKey,String(examStamp));
   if(mathName===name&&mathRun?.b===5){mathRun=null;activeMath=true;}
  }
  const proportionalStamp=Number(resetState[name+'__math_proportional'])||0,proportionalSeenKey=`vb2reset_seen_math_${name}_proportional`;
 
 if(proportionalStamp>Number(localStorage.getItem(proportionalSeenKey)||0)){
   localStorage.removeItem(mathKey(name,6));
   localStorage.setItem(proportionalSeenKey,String(proportionalStamp));
   if(mathName===name&&mathRun?.b===6){mathRun=null;activeMath=true;}
  }
  for(let index=0;index<MATH_PROPORTIONAL_CLASSWORKS.length;index++){

   const b=7+index,stamp=Number(resetState[name+'__math_proportional_exam'+(index+1)])||0,seenKey=`vb2reset_seen_math_${name}_proportional_exam${index+1}`;
   if(stamp>Number(localStorage.getItem(seenKey)||0)){
    localStorage.removeItem(mathKey(name,b));localStorage.setItem(seenKey,String(stamp));
    if(mathName===name&&mathRun?.b===b){mathRun=null;activeMath=true;}
   }
  }
  for(let index=0;index<MATH_PROPORTIONAL_PRACTICE_BLOCKS.length;index++){
   const block=MATH_PROPORTIONAL_PRACTICE_BLOCKS[index],b=10+index,stamp=Number(resetState[name+'__math_proportional_practice_'+block.id])||0,seenKey=`vb2reset_seen_math_${name}_proportional_practice_${block.id}`;
   if(stamp>Number(localStorage.getItem(seenKey)||0)){
    localStorage.removeItem(mathKey(name,b));localStorage.setItem(seenKey,String(stamp));
    if(mathName===name&&mathRun?.b===b){mathRun=null;activeMath=true;}
   }
  }
 }
 resetReady=true;
 if(activeMath&&mathName){mathHome();msg('Mathe-Lernstand zurückgesetzt. Englisch bleibt erhalten.');}
 else if(activeEnglish&&soloName){soloHome();msg('Englisch-Lernstand zurückgesetzt. Mathe bleibt erhalten.');}
}
function watchResets(){
 if(resetUnsubscribe){resetUnsubscribe();resetUnsubscribe=null;}
 resetReady=false;
 const resetData={base:{},english:{},math:{}},loaded={base:false,english:false,math:false};
 const apply=()=>{applyResetState({...resetData.base,...resetData.english,...resetData.math});resetReady=Object.values(loaded).every(Boolean);};
 const resetError=(key,label)=>(e)=>{loaded[key]=true;apply();msg(label+': '+e.message+'. Bitte Firebase-Verbindung prüfen; vorhandene Lernstände werden nicht gelöscht.',true);};
 const offBase=onValue(ref(db,'learningResets'),snap=>{resetData.base=snap.val()||{};loaded.base=true;apply();},resetError('base','Reset-Abgleich fehlgeschlagen'));
 const offEnglish=onValue(ref(db,'learningResetsEnglish'),snap=>{resetData.english=snap.val()||{};loaded.english=true;apply();},resetError('english','Englisch-Reset konnte nicht geladen werden'));
 const offMath=onValue(ref(db,'learningResetsMath'),snap=>{resetData.math=snap.val()||{};loaded.math=true;apply();},resetError('math','Mathe-Reset konnte nicht geladen werden'));
 resetUnsubscribe=()=>{offBase();offEnglish();offMath();};
}

function stopSoloHeartbeat(){if(soloHeartbeat!==null){clearInterval(soloHeartbeat);soloHeartbeat=null;}}
function startSoloHeartbeat(){stopSoloHeartbeat();soloHeartbeat=setInterval(()=>{if(solo&&soloName)void syncSolo();},30000);}
function stopDashboard(){if(dashboardUnsubscribe){dashboardUnsubscribe();dashboardUnsubscribe=null;}}
function stopClock(){if(clock!==null){clearInterval(clock);clock=null;}lastClockText='';}
function battleOverviewActivities(subject){
 if(subject==='math')return [
  ...FRACTION_MODULES.map(item=>({id:`fraction_${item.id}`,label:`Bruchrechnung · ${item.title}`})),
  ...RATIONAL_MATH_TITLES.slice(0,3).map((label,i)=>({id:`rational_${i+1}`,label})),
  {id:'proportional_exam',label:'Proportional-/Antiproportional-Klassenarbeit'}
 ];
 return [
  {id:'vocab_work_station1',label:'Vokabelarbeit · Station 1'},
  {id:'vocab_work_station2',label:'Vokabelarbeit · Station 2'},
  {id:'grammar_station1',label:'Grammatik · Station 1'},
  {id:'grammar_station2',label:'Grammatik · Station 2'},
  {id:'listening',label:'Listening-Battle'},
  {id:'reading',label:'Reading-Battle'},
  {id:'writing',label:'Writing-Battle'}
 ];
}
function competitionRank(entries){
 const sorted=[...entries].sort((a,b)=>Number(b.correct)-Number(a.correct)||String(a.name).localeCompare(String(b.name),'de'));let last=null,place=0;
 return sorted.map((row,index)=>{if(index===0||Number(row.correct)!==last)place=index+1;last=Number(row.correct);const tied=(index>0&&Number(sorted[index-1].correct)===last)||(index+1<sorted.length&&Number(sorted[index+1].correct)===last);return {row,place,tied,bonus:[10,8,5,3][place-1]||0};});
}
function legacyBattleResult(profile,activity){
 let legacy=null,correct=0,maxCorrect=0;
 if(/^vocab_[123]$/.test(activity.id)){
  const battle=Number(activity.id.slice(-1));legacy=profile[`battle${battle}`];if(!legacy||(!legacy.finished&&Number(legacy.done)<30))return null;
  correct=Number.isFinite(Number(legacy.correct))?Number(legacy.correct):Math.floor((Number(legacy.score)||0)/10);maxCorrect=30;
 }else if(activity.id==='grammar_station1'||activity.id==='grammar_station2'){
  legacy=profile[`grammarStation${activity.id.endsWith('1')?'1':'2'}`];if(!legacy?.finished||!legacy.runId)return null;
  correct=Number(legacy.correct);maxCorrect=Number(legacy.total);
 }else if(activity.id==='listening'){
  legacy=profile.listeningUnit2;if(!legacy?.finished||!/^battle-/.test(String(legacy.runId||'')))return null;
  correct=Math.round((Number(legacy.score)||0)/10);maxCorrect=Number(legacy.total)||LISTENING_TOTAL_POINTS;
 }else if(activity.id==='writing'){
  legacy=profile.writingBattleUnit2;if(!legacy?.finished||!/^writing-/.test(String(legacy.runId||'')))return null;
  correct=Math.round((Number(legacy.score)||0)/10);maxCorrect=Number(legacy.total)||WRITING_BATTLE.length;
 }else return null;
 if(!Number.isFinite(correct)||!Number.isFinite(maxCorrect)||maxCorrect<=0)return null;
 return {correct,maxCorrect,finished:true,updatedAt:Number(legacy.updatedAt)||0};
}
function battleResultsMenu(){
 app.innerHTML=card(`<h2>🏆 Battle-Auswertung</h2><p>Wähle ein Fach. Die Ergebnisse werden aus derselben gemeinsamen Wertung geladen wie auf der Schiedsrichterseite.</p><div class="solo-actions">${btn('🇬🇧 Englisch','battleSeriesEnglish')}${btn('🔢 Mathe','battleSeriesMath')}</div>`)+card(btn('Zurück zur Startseite','home','alt'));
}
function isRemovedVocabBattleResult(result,key=''){const id=String(result?.originalActivity||result?.activity||'');return /^english_vocab_battle[123]$/.test(id)||/^vocab_[123]$/.test(id)||/(?:^|_)vocab_[123](?:_|$)/.test(id)||/(?:^|_)vocab_[123](?:_|$)/.test(String(key||''));}
async function showBattleSeries(subject){
 stopSoloHeartbeat();const title=subject==='math'?'Mathe':'Englisch';
 app.innerHTML=card('<h2>🏆 '+title+' · Battle-Wochenwertung</h2><p>Ergebnisse werden geladen …</p>')+card(btn('Zurück','home','alt'));
 try{
  const snap=await get(ref(db,'battleRankings/'+subject)),data=snap.val()||{},weekKey=activityPeriodKeys().weekKey;
  const weeks=new Set([weekKey]);
  for(const [key,entries] of Object.entries(data)){
   const retained=Object.values(entries||{}).some(rec=>!isRemovedVocabBattleResult(rec,key));if(!retained)continue;
   if(isRemovedVocabBattleActivity('',key)||Object.values(entries||{}).some(rec=>isRemovedVocabBattleResult(rec,key)))continue;
   const match=key.match(/^week_(\d{4}-W\d{2})_/);
   if(match)weeks.add(match[1]);
   else for(const rec of Object.values(entries||{}))if(!isRemovedVocabBattleResult(rec,key)&&rec?.finished&&Number(rec.updatedAt)>0)weeks.add(activityPeriodKeys(Number(rec.updatedAt)).weekKey);
  }
  const selected=Array.from(weeks).sort().reverse();
  const weeklyTables=selected.map(week=>{
   const rows=RANKED_NAMES.map(name=>({name,points:0,played:0,correct:0}));
   const records=[];
   for(const [key,byName] of Object.entries(data)){
    if(isRemovedVocabBattleActivity('',key)||Object.values(byName||{}).some(rec=>isRemovedVocabBattleResult(rec,key)))continue;
    const match=key.match(/^week_(\d{4}-W\d{2})_/);
    if(match&&match[1]!==week)continue;
    for(const row of rows){
     const result=byName?.[row.name];if(!result?.finished||isRemovedVocabBattleResult(result,key))continue;
     const at=Number(result.updatedAt)||0;
     if(!match&&(!at||activityPeriodKeys(at).weekKey!==week))continue;
     const battlePoints=Math.max(0,Number(result.bonusPoints)||0),weeklyPoints=Math.max(0,Number(result.weeklyBonusPoints)||0);
     row.points+=battlePoints+weeklyPoints;row.correct+=Math.max(0,Number(result.correct)||0);row.played++;
     records.push({name:row.name,label:String(result.label||result.originalActivity||result.activity||'Battle'),points:battlePoints+weeklyPoints,at});
    }
   }
   rows.sort((a,b)=>b.points-a.points||b.correct-a.correct||a.name.localeCompare(b.name,'de'));
   const range=isoWeekDays(week),period=range.length?range[0].slice(8,10)+'.'+range[0].slice(5,7)+'. – '+range[6].slice(8,10)+'.'+range[6].slice(5,7)+'.'+range[6].slice(0,4):'';
   const table='<div style="display:grid;gap:8px;margin:12px 0">'+rows.map((row,index)=>{
    const medal=row.played?(index===0?'🥇':index===1?'🥈':index===2?'🥉':(index+1)+'.'):'–';
    return '<div style="display:grid;grid-template-columns:42px minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:'+(index===0&&row.played?'rgba(244,192,80,.15)':'rgba(255,255,255,.055)')+';border:1px solid rgba(255,255,255,.10)"><span style="font-size:20px;text-align:center">'+medal+'</span><div><strong style="font-size:17px">'+esc(row.name)+'</strong><div style="opacity:.75;font-size:12px">'+row.played+' '+(row.played===1?'Battle':'Battles')+'</div></div><strong style="font-size:22px;white-space:nowrap">'+row.points+' <span style="font-size:12px;font-weight:400;opacity:.8">Pkt.</span></strong></div>';
   }).join('')+'</div>';
   records.sort((a,b)=>b.at-a.at);
   const history=records.length?'<details><summary>Einzelne Battle-Ergebnisse ('+records.length+')</summary><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th>Datum</th><th>Kind</th><th>Battle</th><th>Punkte</th></tr></thead><tbody>'+records.map(row=>'<tr><td>'+(row.at?esc(new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(row.at))):'–')+'</td><td>'+esc(row.name)+'</td><td>'+esc(row.label)+'</td><td>+'+row.points+'</td></tr>').join('')+'</tbody></table></div></details>':'<p class="muted">Noch keine Battles in dieser Woche.</p>';
   return '<details '+(week===weekKey?'open ':'')+'style="margin:14px 0"><summary style="font-size:17px"><strong>'+(week===weekKey?'🏆 Aktuelle Woche':'📅 Vergangene Woche')+'</strong> · '+esc(period)+'</summary>'+table+history+'</details>';
  }).join('');
  app.innerHTML=card('<h2>🏆 '+title+' · Battle-Wochenwertung</h2><p>Montag–Sonntag · abgeschlossene Battles. Diese Battle-Punkte sind getrennt von der Lernwertung.</p>'+weeklyTables)+card('<div class="solo-actions">'+btn('↻ Aktualisieren',subject==='math'?'battleSeriesMath':'battleSeriesEnglish')+btn('Fach wählen','battleResultsMenu','alt')+btn('Zur Startseite','home','alt')+'</div>');
 }catch(e){app.innerHTML=card('<h2>🏆 '+title+' · Battle-Wochenwertung</h2><p class="error">Auswertung konnte nicht geladen werden: '+esc(e.message)+'</p>')+card(btn('Zur Startseite','home','alt'));}
}
function showEnglishSeries(){return showBattleSeries('english');}
function showGrammarSeries(){return showBattleSeries('english');}
let unit2StartAfterName=false;
const UNIT2_VOCAB_DATA={
 1:{
  1:{title:'Name the sports. Fill in the table.',prompts:['Task 1 · water sports · word 1','Task 1 · water sports · word 2','Task 1 · water sports · word 3','Task 1 · ball sports · word 1','Task 1 · ball sports · word 2','Task 1 · ball sports · word 3','Task 1 · winter sport · word 1'],accepted:[['swimming'],['canoeing'],['rafting'],['rugby'],['netball'],['basketball'],['skiing']]},
  2:{title:'Find the opposites (↔).',prompts:['Task 2 · opposite of big','Task 2 · opposite of quiet','Task 2 · opposite of quick','Task 2 · opposite of interesting','Task 2 · opposite of safe','Task 2 · opposite of easy','Task 2 · opposite of good','Task 2 · opposite of fit'],accepted:[['small'],['loud'],['slow'],['boring'],['dangerous'],['hard','difficult'],['bad'],['unfit']]},
  3:{title:'Finish the sentences.',prompts:['Task 3 · Rugby is a very fast and ___ sport.','Task 3 · There are lots of trees in the ___.','Task 3 · Let’s take a ___ to the mountains next weekend.','Task 3 · You can ___ up a mountain or a tree.','Task 3 · To find out what you can or can’t do in a sport, you have to learn the ___.'],accepted:[['tough'],['wood','woods'],['trip'],['climb'],['rules']]},
  4:{title:'Julie is Beth’s friend. Complete her message with the right words.',prompts:['Task 4 · Julie’s message · blank 1','Task 4 · Julie’s message · blank 2','Task 4 · Julie’s message · blank 3','Task 4 · Julie’s message · blank 4','Task 4 · Julie’s message · blank 5','Task 4 · Julie’s message · blank 6','Task 4 · Julie’s message · blank 7','Task 4 · Julie’s message · blank 8','Task 4 · Julie’s message · blank 9','Task 4 · Julie’s message · blank 10'],accepted:[['outdoor'],['dangerous'],['equipment'],['safe'],['patient'],['talented'],['competitive'],['successful'],['cheeky'],['exhausted']]}
 },
 2:{
  1:{title:'What is it? Write the right word under each picture.',prompts:['Task 1 · picture 1','Task 1 · picture 2','Task 1 · picture 3','Task 1 · picture 4','Task 1 · picture 5','Task 1 · picture 6'],accepted:[['plaster'],['bandage'],['ambulance'],['tooth'],['tablet','medicine'],['cast']]},
  2:{title:'Complete the sentences with the right words.',prompts:['Task 2 · There has been an ___.','Task 2 · It started to ___ badly.','Task 2 · Your ___ is part of your leg.','Task 2 · When you ___ your ankle…','Task 2 · Don’t ___ your hand.','Task 2 · Call 999 for the ___ services.'],accepted:[['accident'],['bleed'],['knee'],['sprain','twist','hurt'],['burn'],['emergency']]},
  3:{title:'Put in the right verb.',prompts:['Task 3 · have or make an accident','Task 3 · invite or call the operator','Task 3 · give or ask your name','Task 3 · speak or say where you are','Task 3 · stay with or wait for the hurt person','Task 3 · take or bring a person to hospital'],accepted:[['have'],['call'],['give'],['say'],['stay with'],['take']]},
  4:{title:'Name the four emergency services in the UK.',prompts:['Task 4 · emergency service 1','Task 4 · emergency service 2','Task 4 · emergency service 3','Task 4 · emergency service 4'],accepted:[['police'],['fire brigade','fire service'],['ambulance'],['coastguard','coast guard']]}
 }
};
const UNIT2_VOCAB_IMAGES=['station2-plaster.png','station2-bandage.jpg','station2-ambulance.jpg','station2-tooth.png','station2-tablet.png','station2-cast.jpg'];
const UNIT2_SPORT_CATEGORIES=[
 ['swimming','canoeing','rafting','surfing','sailing','diving','kayaking','rowing','water skiing','waterskiing','windsurfing','wakeboarding','paddleboarding','snorkelling','snorkeling','water polo'],
 ['football','soccer','rugby','netball','basketball','volleyball','handball','tennis','table tennis','ping pong','baseball','softball','cricket','golf','squash','badminton','field hockey','hockey','water polo'],
 ['skiing','snowboarding','cross-country skiing','cross country skiing','ice skating','figure skating','speed skating','sledging','sledding','bobsleigh','bobsled','curling','biathlon','snowshoeing','ice hockey']
];
function unit2SportFits(index,value){
 const category=index<3?0:index<6?1:2,answer=unit2VocabNormalize(value);
 return UNIT2_SPORT_CATEGORIES[category].some(word=>unit2VocabNormalize(word)===answer);
}

const unit2VocabSyncTimers=new Map();let unit2VocabActive={station:0,task:0};
function unit2VocabKey(station,task){return 'vb2_unit2_vocab_'+soloName+'_station'+station+'_task'+task;}
function unit2VocabState(station,task){
 const total=UNIT2_VOCAB_DATA[station]?.[task]?.accepted.length||0;
 try{const saved=JSON.parse(localStorage.getItem(unit2VocabKey(station,task))||'null');if(saved&&Array.isArray(saved.answers))return {answers:Array.from({length:total},(_,i)=>String(saved.answers[i]||'')),times:Array.from({length:total},(_,i)=>Number(saved.times?.[i])||0),results:Array.from({length:total},(_,i)=>typeof saved.results?.[i]==='boolean'?saved.results[i]:null),runId:String(saved.runId||'')};}catch{}
 return {answers:Array(total).fill(''),times:Array(total).fill(0),results:Array(total).fill(null),runId:''};
}
function unit2VocabSave(station,task,state){try{localStorage.setItem(unit2VocabKey(station,task),JSON.stringify(state));}catch{}}
function unit2VocabNormalize(value){return String(value||'').normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?,;:]+$/g,'').replace(/\s+/g,' ');}
function unit2VocabFilled(state){return state.answers.filter(value=>String(value||'').trim()).length;}
function unit2VocabTouch(station,task,state){
 const data=UNIT2_VOCAB_DATA[station][task],activity='english_unit2_vocab_station'+station+'_task'+task;
 touchLearningActivity(soloName,activity,{taskTitle:'Englisch Unit 2 · Vokabeln · Station '+station+' · Aufgabe '+task,done:unit2VocabFilled(state),total:data.accepted.length,status:'Eingaben live gespeichert',draftAnswers:state.answers,draftUpdatedAt:state.times,draftPrompts:data.prompts});
}
function unit2VocabCollect(station,task){
 if(!soloName)return;
 const state=unit2VocabState(station,task);
 app.querySelectorAll('[data-u2-vocab-station="'+station+'"][data-u2-vocab-task="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.u2VocabIndex);if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  const next=String(field.value||'');if(next!==state.answers[index])state.results[index]=null;
  if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
  state.answers[index]=next;
 });
 unit2VocabSave(station,task,state);
 const syncKey=station+':'+task,oldTimer=unit2VocabSyncTimers.get(syncKey);if(oldTimer)clearTimeout(oldTimer);
 const timer=setTimeout(()=>{unit2VocabSyncTimers.delete(syncKey);const latest=unit2VocabState(station,task);if(latest.answers.some(answer=>String(answer||'').trim()))void unit2VocabTouch(station,task,latest);},250);
 unit2VocabSyncTimers.set(syncKey,timer);
}
function unit2VocabInput(station,task,index,state,inline){
 const result=state.results[index],color=result===true?'#15804b':result===false?'#c33232':'#31536c',data=UNIT2_VOCAB_DATA[station][task];
 return '<input class="'+(inline?'u2-vocab-inline':'u2-vocab-answer')+'" data-u2-vocab-station="'+station+'" data-u2-vocab-task="'+task+'" data-u2-vocab-index="'+index+'" aria-label="'+esc(data.prompts[index])+'" autocomplete="off" autocapitalize="none" spellcheck="false" '+(result===true?'disabled ':'')+'value="'+esc(state.answers[index]||'')+'" style="border-color:'+color+'">';
}
function unit2VocabTaskContent(station,task,state){
 const field=(i,inline)=>unit2VocabInput(station,task,i,state,inline);
 if(station===1&&task===1){
  const cells=[[0,3,6],[1,4,-1],[2,5,-1]];
  return '<p>Vocabulary</p><div class="u2-vocab-table-wrap"><table class="u2-vocab-table"><thead><tr><th>water sports</th><th>ball sports</th><th>winter sport</th></tr></thead><tbody>'+cells.map(row=>'<tr>'+row.map(index=>'<td>'+(index<0?'':field(index,false))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 }
 if(station===1&&task===2){
  const rows=[['1. big','2. quiet','3. quick','4. interesting'],['5. safe','6. easy','7. good','8. fit']];
  return '<div class="u2-vocab-columns">'+rows.map((col,side)=>'<div>'+col.map((label,j)=>{const index=side*4+j;return '<div class="player"><strong>'+label+' ↔</strong>'+field(index,false)+'</div>';}).join('')+'</div>').join('')+'</div>';
 }
 if(station===1&&task===3){
  const starts=['1. Rugby is a very fast and','2. There are lots of trees in the','3. Let’s take a','4. You can','5. To find out what you can or can’t do in a sport, you have to learn the'];
  const ends=['sport.','.','.','up a mountain or a tree.','.'];
  return '<div>'+starts.map((text,i)=>'<div class="player">'+text+' '+field(i,true)+' '+ends[i]+'</div>').join('')+'</div>';
 }
 if(station===1&&task===4){
  return '<div class="u2-vocab-letter"><p>Hi Beth,</p><p>How was your trip to the activity centre?</p><p>You know I love '+field(0,true)+' (Freizeit-) activities, so I tried canoeing last weekend. Our group took a trip down the River Wye.</p><p>The trip wasn’t '+field(1,true)+' (gefährlich), of course, but we had to wear special '+field(2,true)+' (Ausrüstung) to keep us '+field(3,true)+' (sicher).</p><p>Guess what? I wasn’t so bad. We had a friendly and '+field(4,true)+' (geduldig) instructor. She said I was very '+field(5,true)+' (begabt). ☺</p><p>Mara was there too. She’s a really '+field(6,true)+' (leistungsorientiert) girl and always wants to be most '+field(7,true)+' (erfolgreich). She was even '+field(8,true)+' (frech) to me. Well, forget about that …</p><p>The canoeing trip was great fun. In the evening I was '+field(9,true)+' (erschöpft) too, but I had a fantastic day.</p><p>See you soon!<br>Julie</p></div>';
 }
 if(station===2&&task===1){
  return '<div class="u2-vocab-pictures">'+UNIT2_VOCAB_IMAGES.map((src,i)=>'<div class="player"><img src="'+src+'" alt="Picture '+(i+1)+'"><p>'+(i+1)+'.</p>'+field(i,false)+'</div>').join('')+'</div>';
 }
 if(station===2&&task===2){
  const lines=[
   '1. “Look, there has been an ___ . We must call an ambulance!”',
   '2. When I cut my finger, it started to ___ badly.',
   '3. Your ___ is a part of your leg.',
   '4. When you ___ your ankle, you should put a bandage on it.',
   '5. “Yummy! Our pizza is ready. Let’s take it out.” — “Be careful! It’s hot. Don’t ___ your hand when you take it out.”',
   '6. Call 999 for the ___ services in the UK.'
  ];
  return '<div>'+lines.map((line,i)=>'<div class="player">'+line.replace('___',field(i,true))+'</div>').join('')+'</div>';
 }
 if(station===2&&task===3){
  const lines=['1. You ___ (have / make) an accident.','2. You ___ (invite / call) the operator.','3. You ___ (give / ask) your name on the phone.','4. You ___ (speak / say) where you are.','5. You ___ (stay with / wait for) the hurt person.','6. You ___ (take / bring) a person to hospital.'];
  return '<div>'+lines.map((line,i)=>'<div class="player">'+line.replace('___',field(i,true))+'</div>').join('')+'</div>';
 }
 return '<div class="u2-vocab-columns">'+[0,1].map(side=>'<div>'+[0,1].map(row=>{const index=side*2+row;return '<div class="player"><strong>'+(index+1)+'.</strong>'+field(index,false)+'</div>';}).join('')+'</div>').join('')+'</div>';
}
function unit2VocabFeedback(station,task,state){
 const checked=state.results.filter(value=>typeof value==='boolean').length;if(!checked)return '';
 const right=state.results.filter(value=>value===true).length,wrong=state.results.filter(value=>value===false).length;
 return '<p><strong>'+right+' von '+checked+' geprüften Antworten richtig.</strong></p>'+(wrong?'<p class="error">'+wrong+' Antwort'+(wrong===1?' ist':'en sind')+' noch nicht richtig. Du findest sie unter „Das muss ich noch lernen“.</p>':'<p class="good">✅ Alle bisher geprüften Antworten sind richtig.</p>');
}
function unit2VocabOpenTask(station,task){
 if(!soloName){soloChooseName();return;}
 unit2VocabActive={station,task};const data=UNIT2_VOCAB_DATA[station][task],state=unit2VocabState(station,task);
 const css='<style>.u2-vocab-table-wrap{overflow-x:auto}.u2-vocab-table{width:100%;min-width:470px;border-collapse:collapse}.u2-vocab-table th,.u2-vocab-table td{border:1px solid #53647b;padding:7px}.u2-vocab-columns{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:4px}.u2-vocab-answer{width:100%;min-height:42px;margin:7px 0 0;padding:8px}.u2-vocab-inline{display:inline-block;width:min(56vw,210px);min-width:105px;min-height:42px;margin:4px;padding:7px}.u2-vocab-letter{line-height:1.75}.u2-vocab-pictures{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.u2-vocab-pictures img{display:block;width:100%;height:100px;object-fit:contain;background:#fff;border-radius:8px;padding:5px}.u2-vocab-pictures .player{min-width:0}.u2-vocab-pictures p{margin:4px 0}@media(max-width:420px){.u2-vocab-pictures{grid-template-columns:1fr 1fr}.u2-vocab-inline{width:50vw}}</style>';
 const filled=unit2VocabFilled(state),sheet=unit2VocabTaskContent(station,task,state);
 app.innerHTML=card(css+childLearningIdentity(soloName)+'<h2>🇬🇧 Englisch · Unit 2 · Vocabulary · Station '+station+' · Aufgabe '+task+'</h2><p>'+esc(data.title)+'</p><p class="muted">Trage die Antworten in die leeren Felder ein. Die Lösungen sind ausgeblendet. Deine Eingaben werden automatisch gespeichert.</p><p class="muted">'+filled+' von '+data.accepted.length+' Antworten eingetragen</p>'+sheet)+card('<div class="solo-actions">'+btn('Antworten prüfen','u2Check'+station+'_'+task)+btn('Zurück zur Station '+station,'u2Station'+station,'alt')+'</div>')+card(unit2VocabFeedback(station,task,state));
}
async function unit2VocabCheck(station,task){
 if(!soloName)return;const data=UNIT2_VOCAB_DATA[station][task],state=unit2VocabState(station,task);
 app.querySelectorAll('[data-u2-vocab-station="'+station+'"][data-u2-vocab-task="'+task+'"]').forEach(field=>{const index=Number(field.dataset.u2VocabIndex),next=String(field.value||'');if(next!==state.answers[index])state.results[index]=null;state.answers[index]=next;if(next.trim()&&!state.times[index])state.times[index]=Date.now();if(!next.trim())state.times[index]=0;});
 if(!unit2VocabFilled(state)){msg('Schreibe zuerst mindestens eine Antwort.',true);return;}
 try{await ensureFirebaseAuth();}catch(error){msg('Die Antwortkontrolle ist noch nicht bereit. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 if(!state.runId)state.runId='u2vocab_'+soloName+'_'+station+'_'+task+'_'+activityPeriodKeys().dayKey;
 const exercise='english_unit2_vocab_station'+station+'_task'+task,topic='Englisch Unit 2 · Vocabulary · Station '+station+' · Aufgabe '+task;let saveFailed=false;
 for(let index=0;index<state.answers.length;index++){
  const submitted=String(state.answers[index]||'').trim();if(!submitted)continue;
  const accepted=data.accepted[index],correct=station===1&&task===1?unit2SportFits(index,submitted):accepted.some(answer=>unit2VocabNormalize(answer)===unit2VocabNormalize(submitted));
  const saved=await recordLearningError(soloName,'english',exercise,index,topic,{prompt:data.prompts[index],accepted,submittedAnswer:submitted,runId:state.runId},correct,state.times[index]||Date.now());
  if(!saved)saveFailed=true;state.results[index]=correct;
 }
 unit2VocabSave(station,task,state);unit2VocabTouch(station,task,state);unit2VocabOpenTask(station,task);
 if(saveFailed)msg('Die Antworten wurden angezeigt, aber nicht alle Ergebnisse konnten online gespeichert werden. Bitte Verbindung prüfen.',true);
}
function unit2VocabMenu(){
 if(!soloName){soloChooseName();return;}
 app.innerHTML=card('<h2>🇬🇧 Englisch · Unit 2</h2>'+childLearningIdentity(soloName)+'<p>Hier sammelst du die Aufgaben und Materialien aus Unit 2.</p><div class="name-actions">'+btn('📗 Vokabeln · Station 1','u2Station1','english-vocab-action')+btn('📗 Vokabeln · Station 2','u2Station2','english-vocab-action')+btn('📘 Grammatik · Station 1','u2GrammarStation1','english-grammar-action')+btn('📘 Grammatik · Station 2','u2GrammarStation2','english-grammar-action')+btn('🎧 Listening · Activity weekend in Cardiff','u2ListeningMenu','english-vocab-action')+btn('📖 Mediation · Margam Country Park','u2MediationMenu','english-reading-action')+'</div>')+card(btn('Zur Startseite','home','alt'));
}
function unit2VocabStation(station){
 if(!soloName){soloChooseName();return;}
 const tasks=UNIT2_VOCAB_DATA[station],title='🇬🇧 Englisch Unit 2 · Vokabeln · Station '+station;
 app.innerHTML=card('<h2>'+title+'</h2>'+childLearningIdentity(soloName)+'<p>Die Aufgaben stehen in der Reihenfolge des Arbeitsblatts. Schreibe die Lösungen selbst in die Felder; die blauen Lösungseinträge sind nicht zu sehen.</p>'+Object.keys(tasks).map(task=>{const state=unit2VocabState(station,Number(task)),filled=unit2VocabFilled(state);return '<div class="player"><strong>Aufgabe '+task+' · '+esc(tasks[task].title)+'</strong><p class="muted">'+filled+' von '+tasks[task].accepted.length+' Antworten eingetragen</p>'+btn('Aufgabe '+task,'u2Task'+station+'_'+task)+'</div>';}).join(''))+card(btn('Zurück zu Englisch · Unit 2','englishUnit2','alt'));
}
function unit2VocabStart(){
 if(!soloName){unit2StartAfterName=true;soloChooseName();return;}
 unit2VocabMenu();
}
const UNIT2_GRAMMAR_DATA={
 1:{
  1:{title:'Put in the right adverbs.',prompts:['Beth rode __ (careful).','Katie won the rock climbing competition __ (easy).','Jerry can run __ (fast).','Their teacher calls __ (loud) to them.','Tom works __ (hard).','Tom plays __ (brilliant).'],accepted:[['carefully'],['easily'],['fast'],['loudly'],['hard'],['brilliantly']]},
  2:{title:'Adjective or adverb? Put in the right form.',prompts:['Everyone was __ (excited).','Climbing is a __ (dangerous) sport.','You aren’t __ (careful).','Keep them __ (safe).','They started to climb __ (slow).','They were all __ (hungry).','It will rain __ (heavy).','They ate their sandwiches __ (quick).','Everything went __ (good).','They got back home __ (safe).'],accepted:[['excited'],['dangerous'],['careful'],['safe'],['slowly'],['hungry'],['heavily'],['quickly'],['well'],['safely']]},
  3:{title:'Put in the right form.',prompts:['Beth enjoyed __ at the activity centre.','Mark hurt __ when he tried horse riding.','The rugby players watched __ in a video.','This morning I made __ breakfast.','Did you do your homework __?','We made __ pizza for dinner.','Laura and her friend haven’t seen __ for a long time.'],accepted:[['herself'],['himself'],['themselves'],['myself'],['yourself'],['ourselves'],['each other']]},
  4:{title:'Write four sentences about rugby. Use adjectives and adverbs.',prompts:['Task 4 · sentence 1 about rugby','Task 4 · sentence 2 about rugby','Task 4 · sentence 3 about rugby','Task 4 · sentence 4 about rugby'],accepted:null}
 },
 2:{
  1:{title:'Linda has been very busy today. What has happened? Put in the right verb forms.',prompts:['A little boy has __ (burn) his hand.','A young girl has __ (break) her leg.','Linda has __ (give) a woman some tablets.','Four people have __ (have) an accident.','Two women have __ (sprain) their ankles.','Three men have __ (hurt) their heads.'],accepted:[['burnt','burned'],['broken'],['given'],['had'],['sprained'],['hurt']]},
  2:{title:'Megan works for the emergency services. What has she already done today? Make sentences.',prompts:['Task 2 · sentence about working on the computer','Task 2 · sentence about opening the window','Task 2 · sentence about hanging up her uniform','Task 2 · sentence about drinking tea','Task 2 · sentence about making a phone call','Task 2 · sentence about writing a message'],accepted:[['megan has already worked on the computer'],['she has already opened the window','she has opened the window already'],['she has already hung up her uniform','she has hung her uniform up already'],['she has already drunk tea','she has drunk tea already'],['she has already made a phone call','she has made a phone call already'],['she has already written a message','she has written a message already']]},
  3:{title:'Look at the picture. What has happened? Write six sentences in the present perfect. You can use these verbs.',prompts:['Task 3 · sentence about the accident picture 1','Task 3 · sentence about the accident picture 2','Task 3 · sentence about the accident picture 3','Task 3 · sentence about the accident picture 4','Task 3 · sentence about the accident picture 5','Task 3 · sentence about the accident picture 6'],accepted:null}
 }
};
const UNIT2_GRAMMAR_WORD_BANKS={
 '1-3':['myself','yourself','himself','herself','ourselves','themselves','each other'],
 '1-4':['popular','fast','quick','slow','easy','safe','…'],
 '2-2':['work on the computer','open the window','hang up her uniform','drink tea','make a phone call','write a message'],
 '2-3':['be ✓','fall off','hurt','come','arrive','put','take']
};
function unit2GrammarKey(station,task){return 'vb2_unit2_grammar_'+soloName+'_station'+station+'_task'+task;}
function unit2GrammarState(station,task){
 const data=UNIT2_GRAMMAR_DATA[station]?.[task],total=data?.prompts.length||0;
 try{const saved=JSON.parse(localStorage.getItem(unit2GrammarKey(station,task))||'null');if(saved&&Array.isArray(saved.answers))return {answers:Array.from({length:total},(_,i)=>String(saved.answers[i]||'')),times:Array.from({length:total},(_,i)=>Number(saved.times?.[i])||0),results:Array.from({length:total},(_,i)=>typeof saved.results?.[i]==='boolean'?saved.results[i]:null),runId:String(saved.runId||''),checked:!!saved.checked};}catch{}
 return {answers:Array(total).fill(''),times:Array(total).fill(0),results:Array(total).fill(null),runId:'',checked:false};
}
function unit2GrammarSave(station,task,state){try{localStorage.setItem(unit2GrammarKey(station,task),JSON.stringify(state));}catch{}}
function unit2GrammarNormalize(value){return String(value||'').normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?,;:]/g,'').replace(/\s+/g,' ');}
function unit2GrammarFilled(state){return state.answers.filter(value=>String(value||'').trim()).length;}
function unit2GrammarTouch(station,task,state){
 const data=UNIT2_GRAMMAR_DATA[station][task],activity='english_unit2_grammar_station'+station+'_task'+task;
 touchLearningActivity(soloName,activity,{taskTitle:'Englisch Unit 2 · Grammatik · Station '+station+' · Aufgabe '+task,done:unit2GrammarFilled(state),total:data.prompts.length,status:'Eingaben live gespeichert',draftAnswers:state.answers,draftUpdatedAt:state.times,draftPrompts:data.prompts});
}
async function syncSavedUnit2GrammarDrafts(name){
 if(!db||!uid||!SOLO_NAMES.includes(name))return;
 for(const station of [1,2])for(const task of Object.keys(UNIT2_GRAMMAR_DATA[station]||{}).map(Number)){
  const state=unit2GrammarState(station,task),answers=countableDailyDraftAnswers({draftAnswers:state.answers,draftUpdatedAt:state.times});
  if(!answers.length)continue;
  const exercise='english_unit2_grammar_station'+station+'_task'+task;
  await updateDailyDraftAnswers(name,'english',Date.now(),exercise,answers);
 }
}
function unit2GrammarCollect(station,task){
 if(!soloName)return;
 const state=unit2GrammarState(station,task);
 app.querySelectorAll('[data-u2-grammar-station="'+station+'"][data-u2-grammar-task="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.u2GrammarIndex);if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  const next=String(field.value||'');if(next!==state.answers[index]){state.results[index]=null;state.checked=false;}
  state.answers[index]=next;if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
 });
 unit2GrammarSave(station,task,state);clearTimeout(unit2GrammarSyncTimer);
 unit2GrammarSyncTimer=setTimeout(()=>{const latest=unit2GrammarState(station,task);if(latest.answers.some(answer=>String(answer||'').trim()))unit2GrammarTouch(station,task,latest);},400);
}
let unit2GrammarSyncTimer=null;
function unit2GrammarInput(station,task,index,state,multiline){
 const data=UNIT2_GRAMMAR_DATA[station][task],result=state.results[index],color=result===true?'#15804b':result===false?'#c33232':'#31536c',tag=multiline?'textarea':'input';
 const value=esc(state.answers[index]||''),attrs=' class="u2-grammar-answer" data-u2-grammar-station="'+station+'" data-u2-grammar-task="'+task+'" data-u2-grammar-index="'+index+'" aria-label="'+esc(data.prompts[index])+'" autocomplete="off" autocapitalize="off" spellcheck="false" style="border-color:'+color+'"';
 return multiline?'<textarea'+attrs+' rows="2">'+value+'</textarea>':'<input'+attrs+' '+(result===true?'disabled ':'')+'value="'+value+'">';
}
function unit2GrammarBank(station,task){const words=UNIT2_GRAMMAR_WORD_BANKS[station+'-'+task];return words?'<div class="u2-grammar-bank" aria-label="Words in the box">'+words.map(word=>'<span>'+esc(word)+'</span>').join('')+'</div>':'';}
function unit2GrammarTaskContent(station,task,state){
 const field=(i,multi)=>unit2GrammarInput(station,task,i,state,!!multi),bank=unit2GrammarBank(station,task);
 if(station===1&&task===1){
  const starts=['1. When Beth tried horse riding, she rode','2. Katie won the rock climbing competition','3. Jerry is a fantastic rugby player because he can run','4. When the students play rugby, their teacher calls','5. Tom works','6. Everyone says that Tom plays'];
  const hints=['(careful).','(easy).','(fast).','(loud) to them.','(hard) to become a good tennis player.','(brilliant).'];
  return '<div>'+starts.map((line,i)=>'<div class="player">'+line+' '+field(i,false)+' <span class="muted">'+hints[i]+'</span></div>').join('')+'</div>';
 }
 if(station===1&&task===2){
  const starts=['Last week Mark’s class went on a school trip. They tried outdoor rock climbing. Everyone was','Their instructor told them that climbing is a','sport if you aren’t','So the students borrowed helmets and other equipment to keep them','Then they started to climb','After some time they were all','“Oh, look at the weather,” the instructor said. “It’s going to rain','The students ate their sandwiches','and climbed down again. Everything went','and they got back home'];
  const hints=['(excited).','(dangerous)','(careful).','(safe).','(slow).','(hungry).','(heavy) soon. Let’s go back!','(quick)','(good)','(safe).'];
  return '<div>'+starts.map((line,i)=>'<div class="u2-grammar-line">'+line+' '+field(i,false)+' <span class="muted">'+hints[i]+'</span></div>').join('')+'</div>';
 }
 if(station===1&&task===3){
  const starts=['1. Beth enjoyed','2. Mark hurt','3. The rugby players watched','4. This morning I made','5. Teacher: “Did you do your homework','6. We made','7. Laura and her friend haven’t seen'];
  const ends=['at the activity centre.','when he tried horse riding.','in a video of the last rugby game.','breakfast.','?”','','for a long time.'];
  return bank+'<div>'+starts.map((line,i)=>'<div class="player">'+line+' '+field(i,false)+' '+ends[i]+'</div>').join('')+'</div>';
 }
 if(station===1&&task===4){
  const starts=['Rugby','It is','The players','You can learn'];
  return bank+'<p>Write four complete sentences. The word box contains ideas to use.</p>'+starts.map((line,i)=>'<div class="player">'+line+' '+field(i,true)+'</div>').join('');
 }
 if(station===2&&task===1){
  const starts=['1. A little boy has','2. A young girl has','3. Linda has','4. Four people have','5. Two women have','6. Three men have'];
  const verbs=['(burn) his hand.','(break) her leg.','(give) a woman some tablets.','(have) an accident.','(sprain) their ankles.','(hurt) their heads.'];
  return '<div class="u2-grammar-picture-layout"><img src="grammar2-linda.svg" alt="Linda, a doctor, talking to a patient"><div>'+starts.map((line,i)=>'<div class="u2-grammar-line">'+line+' '+field(i,false)+' <span class="muted">'+verbs[i]+'</span></div>').join('')+'</div></div>';
 }
 if(station===2&&task===2){
  return '<div class="u2-grammar-picture-layout"><img src="grammar2-task2.png" alt="Megan at work in an emergency services office"><div>'+bank+'</div></div><p>Write a sentence for each activity. Use the present perfect.</p>'+Array.from({length:6},(_,i)=>'<div class="player">'+(i+1)+'. '+field(i,true)+'</div>').join('');
 }
 if(station===2&&task===3){
  return '<img class="u2-grammar-wide-picture" src="grammar2-task3.png" alt="An accident scene with an ambulance, police officers and a doctor">'+bank+'<p><em>Example: There has been an accident.</em></p>'+Array.from({length:6},(_,i)=>'<div class="player">'+(i+1)+'. '+field(i,true)+'</div>').join('');
 }
 return '';
}
function unit2GrammarFeedback(station,task,state){
 const data=UNIT2_GRAMMAR_DATA[station][task],checked=state.results.filter(value=>typeof value==='boolean').length;
 if(!data.accepted)return state.checked?'<p class="good">Deine Sätze wurden gespeichert. Lass sie prüfen.</p>':'';
 if(!checked)return '';
 const right=state.results.filter(value=>value===true).length,wrong=state.results.filter(value=>value===false).length;
 return '<p><strong>'+right+' von '+checked+' geprüften Antworten richtig.</strong></p>'+(wrong?'<p class="error">'+wrong+' Antwort'+(wrong===1?' ist':'en sind')+' noch nicht richtig. Du findest sie unter „Das muss ich noch lernen“.</p>':'<p class="good">✅ Alle bisher geprüften Antworten sind richtig.</p>');
}
function unit2GrammarOpenTask(station,task){
 if(!soloName){soloChooseName();return;}
 const data=UNIT2_GRAMMAR_DATA[station][task],state=unit2GrammarState(station,task);
 const css='<style>.u2-grammar-bank{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 16px}.u2-grammar-bank span{display:inline-block;padding:6px 11px;background:#b9b9b9;color:#161616;border-radius:6px;font-weight:650}.u2-grammar-answer{display:block;width:100%;min-height:44px;margin:7px 0 0;padding:9px;font:inherit;line-height:1.35;resize:vertical}.u2-grammar-picture-layout{display:grid;grid-template-columns:minmax(115px,30%) minmax(0,1fr);gap:12px;align-items:start}.u2-grammar-picture-layout>img{width:100%;max-height:300px;object-fit:contain;background:#fff;border-radius:8px}.u2-grammar-line{padding:10px 0;border-bottom:1px solid #53647b;line-height:1.5}.u2-grammar-wide-picture{display:block;width:100%;height:auto;margin:10px 0;border-radius:8px}.u2-grammar-picture-layout .u2-grammar-bank{margin-top:0}@media(max-width:560px){.u2-grammar-picture-layout{grid-template-columns:1fr}.u2-grammar-picture-layout>img{max-height:220px;object-position:left center}.u2-grammar-line{padding:8px 0}}</style>';
 const sheet=unit2GrammarTaskContent(station,task,state);
 app.innerHTML=card(css+childLearningIdentity(soloName)+'<h2>🇬🇧 Englisch · Unit 2 · Grammatik · Station '+station+' · Aufgabe '+task+'</h2><p>'+esc(data.title)+'</p><p class="muted">Die Bilder und Wörter in den Kästchen gehören zur Aufgabe. Trage die Antworten in die leeren Felder ein. Die blauen Lösungen werden nicht angezeigt.</p>'+sheet)+card('<div class="solo-actions">'+btn('Antworten prüfen','u2GrammarCheck'+station+'_'+task)+btn('Zur Grammatik · Station '+station,'u2GrammarStation'+station,'alt')+'</div>')+card(unit2GrammarFeedback(station,task,state));
 if(countableDailyDraftAnswers({draftAnswers:state.answers,draftUpdatedAt:state.times}).length)unit2GrammarTouch(station,task,state);
}
async function unit2GrammarCheck(station,task){
 if(!soloName)return;const data=UNIT2_GRAMMAR_DATA[station][task],state=unit2GrammarState(station,task);
 app.querySelectorAll('[data-u2-grammar-station="'+station+'"][data-u2-grammar-task="'+task+'"]').forEach(field=>{const index=Number(field.dataset.u2GrammarIndex),next=String(field.value||'');if(next!==state.answers[index])state.results[index]=null;state.answers[index]=next;if(next.trim()&&!state.times[index])state.times[index]=Date.now();if(!next.trim())state.times[index]=0;});
 if(!unit2GrammarFilled(state)){msg('Schreibe zuerst mindestens eine Antwort.',true);return;}
 const activity='english_unit2_grammar_station'+station+'_task'+task;
 if(!data.accepted){state.checked=true;unit2GrammarSave(station,task,state);unit2GrammarTouch(station,task,state);void recordLearningActivity(soloName,activity);unit2GrammarOpenTask(station,task);return;}
 try{await ensureFirebaseAuth();}catch(error){msg('Die Antwortkontrolle ist noch nicht bereit. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 if(!state.runId)state.runId='u2grammar_'+soloName+'_'+station+'_'+task+'_'+activityPeriodKeys().dayKey;
 const topic='Englisch Unit 2 · Grammatik · Station '+station+' · Aufgabe '+task;let saveFailed=false;
 for(let index=0;index<state.answers.length;index++){
  const submitted=String(state.answers[index]||'').trim();if(!submitted)continue;
  const accepted=data.accepted[index],correct=accepted.some(answer=>unit2GrammarNormalize(answer)===unit2GrammarNormalize(submitted));
  const saved=await recordLearningError(soloName,'english',activity,index,topic,{prompt:data.prompts[index],accepted,submittedAnswer:submitted,runId:state.runId},correct,state.times[index]||Date.now());
  if(!saved)saveFailed=true;state.results[index]=correct;
 }
 state.checked=true;unit2GrammarSave(station,task,state);unit2GrammarTouch(station,task,state);unit2GrammarOpenTask(station,task);
 if(saveFailed)msg('Die Antworten wurden angezeigt, aber nicht alle Ergebnisse konnten online gespeichert werden. Bitte Verbindung prüfen.',true);
}
function unit2GrammarMenu(station){
 if(!soloName){soloChooseName();return;}
 app.innerHTML=card('<h2>🇬🇧 Englisch · Unit 2 · Grammatik · Station '+station+'</h2>'+childLearningIdentity(soloName)+'<p>Wähle die Aufgabe. Die Bilder und Wortkästen aus dem Arbeitsblatt bleiben sichtbar; die blauen Lösungen sind ausgeblendet.</p>'+Object.keys(UNIT2_GRAMMAR_DATA[station]).map(task=>{const data=UNIT2_GRAMMAR_DATA[station][task],state=unit2GrammarState(station,Number(task));return '<div class="player"><strong>Aufgabe '+task+' · '+esc(data.title)+'</strong><p class="muted">'+unit2GrammarFilled(state)+' von '+data.prompts.length+' Antworten eingetragen</p>'+btn('Aufgabe '+task,'u2GrammarTask'+station+'_'+task)+'</div>';}).join(''))+card(btn('Zurück zu Englisch · Unit 2','englishUnit2','alt'));
}
const UNIT2_LISTENING_DATA={
 1:{title:'Listen to the radio programme and put the photos in the right order.',prompts:['Photo 1 · order in the recording','Photo 2 · order in the recording','Photo 3 · order in the recording','Photo 4 · order in the recording','Photo 5 · order in the recording','Photo 6 · order in the recording'],accepted:[['2'],['6'],['4'],['1'],['5'],['3']]},
 2:{title:'What can you do at the activity weekend in Cardiff? Write down five sports.',prompts:['Sport 1 · activity weekend in Cardiff','Sport 2 · activity weekend in Cardiff','Sport 3 · activity weekend in Cardiff','Sport 4 · activity weekend in Cardiff','Sport 5 · activity weekend in Cardiff'],accepted:[['zip line','zipline','zip-lining','zip lining'],['canoeing','rafting','canoeing/rafting','canoeing / rafting'],['ride your bike','cycling','bike riding'],['go to a skateboard park','skateboarding','skateboard park'],['table tennis','football','netball']]},
 3:{title:'Listen again. Right or wrong? Tick the correct box for each sentence.',prompts:['The radio programme has the best tips for the weekend.','Maisie Reedman is part of the radio team.','The zip line in Cardiff is the longest in Europe.','They will close some roads in the city centre.','You need a helmet for some sports.'],accepted:[['right'],['wrong'],['wrong'],['right'],['right']]},
 4:{title:'Complete the sentences with the right information.',prompts:['There will be an activity weekend in the ___ of Wales.','You can try lots of different ___ there.','You can try out water sports like ___.','Lots of ___ will be there to help and answer questions.','They hope that lots of ___ will come.'],accepted:[['capital','capital city'],['sports','activities','sports/activities'],['canoeing','rafting','canoeing/rafting'],['volunteers'],['guests','people']]},
 5:{title:'Answer the questions. Write complete sentences.',prompts:['Why is it a good idea to visit Cardiff this weekend?','What’s so special about the zip line near Mount Snowdon?','Why is it safe to ride your bike or skateboard in the city centre?','What can you do there if you don’t want to do sports?','How do you know where you can find which activity?'],accepted:null}
};
const UNIT2_LISTENING_PHOTOS=['listening-photo-zipline.jpg','listening-wales-sign.jpg','listening-photo-skateboard.jpg','listening-photo-radio.jpg','listening-photo-refreshments.jpg','listening-photo-rafting.jpg'];
function unit2ListeningKey(task){return 'vb2_unit2_listening_'+soloName+'_task'+task;}
function unit2ListeningState(task){
 const total=UNIT2_LISTENING_DATA[task]?.prompts.length||0;
 try{const saved=JSON.parse(localStorage.getItem(unit2ListeningKey(task))||'null');if(saved&&Array.isArray(saved.answers))return {answers:Array.from({length:total},(_,i)=>String(saved.answers[i]||'')),times:Array.from({length:total},(_,i)=>Number(saved.times?.[i])||0),results:Array.from({length:total},(_,i)=>typeof saved.results?.[i]==='boolean'?saved.results[i]:null),runId:String(saved.runId||''),checked:!!saved.checked};}catch{}
 return {answers:Array(total).fill(''),times:Array(total).fill(0),results:Array(total).fill(null),runId:'',checked:false};
}
function unit2ListeningSave(task,state){try{localStorage.setItem(unit2ListeningKey(task),JSON.stringify(state));}catch{}}
function unit2ListeningNormalize(value){return String(value||'').normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?,;:]/g,'').replace(/\s+/g,' ');}
function unit2ListeningFilled(state){return state.answers.filter(value=>String(value||'').trim()).length;}
function unit2ListeningTouch(task,state){
 const data=UNIT2_LISTENING_DATA[task],activity='english_unit2_listening_task'+task;
 touchLearningActivity(soloName,activity,{taskTitle:'Englisch Unit 2 · Listening · Aufgabe '+task,done:unit2ListeningFilled(state),total:data.prompts.length,status:'Eingaben live gespeichert',draftAnswers:state.answers,draftUpdatedAt:state.times,draftPrompts:data.prompts});
}
function unit2ListeningCollect(task){
 if(!soloName)return;
 const state=unit2ListeningState(task);
 app.querySelectorAll('[data-u2-listening-task="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.u2ListeningIndex);if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  let next='';
  if(field.type==='checkbox'){
   if(field.checked)next=String(field.value||'');
   else if(state.answers[index]===field.value)next='';
  }else next=String(field.value||'');
  if(next!==state.answers[index]){state.results[index]=null;state.checked=false;}
  state.answers[index]=next;if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
 });
 unit2ListeningSave(task,state);clearTimeout(unit2ListeningSyncTimer);
 unit2ListeningSyncTimer=setTimeout(()=>{const latest=unit2ListeningState(task);if(latest.answers.some(answer=>String(answer||'').trim()))unit2ListeningTouch(task,latest);},400);
}
let unit2ListeningSyncTimer=null;
function unit2ListeningInput(task,index,state,kind){
 const data=UNIT2_LISTENING_DATA[task],result=state.results[index],color=result===true?'#15804b':result===false?'#c33232':'#31536c',value=esc(state.answers[index]||''),attrs=' data-u2-listening-task="'+task+'" data-u2-listening-index="'+index+'" aria-label="'+esc(data.prompts[index])+'" autocomplete="off" autocapitalize="off" spellcheck="false"';
 if(kind==='checkbox')return '<label class="u2-listening-choice"><input type="checkbox"'+attrs+' value="right" '+(state.answers[index]==='right'?'checked ':'')+'> right</label><label class="u2-listening-choice"><input type="checkbox"'+attrs+' value="wrong" '+(state.answers[index]==='wrong'?'checked ':'')+'> wrong</label>';
 const tag=kind==='textarea'?'textarea':'input',typ=kind==='number'?'number':'text';
 return kind==='textarea'?'<textarea class="u2-listening-answer"'+attrs+' rows="3" style="border-color:'+color+'">'+value+'</textarea>':'<input class="u2-listening-answer" type="'+typ+'"'+attrs+(kind==='number'?' min="1" max="6" step="1" inputmode="numeric"':'')+' '+(result===true?'disabled ':'')+'value="'+value+'" style="border-color:'+color+'">';
}
function unit2ListeningTaskContent(task,state){
 const field=(i,kind)=>unit2ListeningInput(task,i,state,kind);
 if(task===1)return '<div class="u2-listening-photo-grid">'+UNIT2_LISTENING_PHOTOS.map((src,i)=>'<div class="player"><img src="'+src+'" alt="Photo '+(i+1)+'"><p>Photo '+(i+1)+' · order:</p>'+field(i,'number')+'</div>').join('')+'</div>';
 if(task===2)return '<div class="u2-listening-picture-layout"><img src="listening-cartoon-bat.jpg" alt="Cartoon from the activity weekend worksheet"><div>'+Array.from({length:5},(_,i)=>'<div class="player">'+(i+1)+'. '+field(i,'text')+'</div>').join('')+'</div></div>';
 if(task===3){
  const statements=UNIT2_LISTENING_DATA[3].prompts;
  return '<div class="u2-listening-tf-head"><span></span><strong>right</strong><strong>wrong</strong></div>'+statements.map((statement,i)=>'<div class="u2-listening-tf-row"><span>'+(i+1)+'. '+esc(statement)+'</span><span class="u2-listening-tf-options">'+field(i,'checkbox')+'</span></div>').join('');
 }
 if(task===4){
  const starts=['1. There will be an activity weekend in the','2. You can try lots of different','3. You can try out water sports like','4. Lots of','5. They hope that lots of'];
  const ends=['of Wales.','there.','.','will be there to help and answer questions.','will come.'];
  return '<div class="u2-listening-picture-layout"><img src="listening-wales-sign.jpg" alt="Welcome to Wales sign"><div>'+starts.map((line,i)=>'<div class="player">'+line+' '+field(i,'text')+' '+ends[i]+'</div>').join('')+'</div></div>';
 }
 return '<div>'+UNIT2_LISTENING_DATA[5].prompts.map((prompt,i)=>'<div class="player"><strong>'+(i+1)+'. '+esc(prompt)+'</strong>'+field(i,'textarea')+'</div>').join('')+'</div>';
}
function unit2ListeningFeedback(task,state){
 const data=UNIT2_LISTENING_DATA[task],checked=state.results.filter(value=>typeof value==='boolean').length;
 if(!data.accepted)return state.checked?'<p class="good">Deine vollständigen Antworten sind gespeichert. Lass sie prüfen.</p>':'';
 if(!checked)return '';
 const right=state.results.filter(value=>value===true).length,wrong=state.results.filter(value=>value===false).length;
 return '<p><strong>'+right+' von '+checked+' geprüften Antworten richtig.</strong></p>'+(wrong?'<p class="error">'+wrong+' Antwort'+(wrong===1?' ist':'en sind')+' noch nicht richtig. Du findest sie unter „Das muss ich noch lernen“.</p>':'<p class="good">✅ Alle bisher geprüften Antworten sind richtig.</p>');
}
function unit2ListeningOpenTask(task){
 if(!soloName){soloChooseName();return;}
 const data=UNIT2_LISTENING_DATA[task],state=unit2ListeningState(task);
 const css='<style>.u2-listening-photo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.u2-listening-photo-grid .player{min-width:0}.u2-listening-photo-grid img{display:block;width:100%;height:130px;object-fit:cover;border-radius:8px}.u2-listening-answer{display:block;width:100%;min-height:44px;margin:7px 0 0;padding:9px;font:inherit}.u2-listening-photo-grid input[type=number]{text-align:center;font-size:20px;font-weight:800}.u2-listening-picture-layout{display:grid;grid-template-columns:minmax(120px,32%) minmax(0,1fr);gap:12px;align-items:start}.u2-listening-picture-layout>img{display:block;width:100%;max-height:250px;object-fit:contain;background:#fff;border-radius:8px}.u2-listening-tf-head,.u2-listening-tf-row{display:grid;grid-template-columns:minmax(0,1fr) 70px 70px;gap:8px;align-items:center}.u2-listening-tf-head{padding:8px;text-align:center}.u2-listening-tf-row{padding:12px 4px;border-top:1px solid #53647b}.u2-listening-tf-options{display:contents}.u2-listening-choice{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:13px}.u2-listening-choice input{width:26px;height:26px;accent-color:#69d5cb;margin:0}.u2-listening-picture-layout .player{min-width:0}@media(max-width:560px){.u2-listening-picture-layout{grid-template-columns:1fr}.u2-listening-picture-layout>img{max-height:210px;object-position:left center}.u2-listening-tf-head,.u2-listening-tf-row{grid-template-columns:minmax(0,1fr) 54px 54px;gap:4px}.u2-listening-tf-row{font-size:14px}}</style>';
 const audio='<audio controls preload="none" style="width:100%;margin:8px 0 16px" src="rl3_track3.mp3">Audio abspielen</audio>';
 app.innerHTML=card(css+childLearningIdentity(soloName)+'<h2>🎧 Englisch · Unit 2 · Listening</h2><p><strong>An activity weekend in Cardiff</strong></p>'+audio+'<p>'+esc(data.title)+'</p><p class="muted">Bearbeite die Aufgaben mit den Bildern. Bei Aufgabe 3 kreuzt du für jeden Satz genau ein Feld an.</p>'+unit2ListeningTaskContent(task,state))+
  card('<div class="solo-actions">'+btn('Antworten prüfen','u2ListeningCheck'+task)+btn('Zur Listening-Auswahl','u2ListeningMenu','alt')+'</div>')+card(unit2ListeningFeedback(task,state));
}
async function unit2ListeningCheck(task){
 if(!soloName)return;const data=UNIT2_LISTENING_DATA[task],state=unit2ListeningState(task);
 app.querySelectorAll('[data-u2-listening-task="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.u2ListeningIndex);if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  let next=field.type==='checkbox'?(field.checked?String(field.value||''):(state.answers[index]===field.value?'':state.answers[index])):String(field.value||'');
  if(next!==state.answers[index])state.results[index]=null;state.answers[index]=next;
  if(next.trim()&&!state.times[index])state.times[index]=Date.now();if(!next.trim())state.times[index]=0;
 });
 if(!unit2ListeningFilled(state)){msg('Bearbeite zuerst mindestens eine Antwort.',true);return;}
 const activity='english_unit2_listening_task'+task;
 if(!data.accepted){state.checked=true;unit2ListeningSave(task,state);unit2ListeningTouch(task,state);void recordLearningActivity(soloName,activity);unit2ListeningOpenTask(task);return;}
 try{await ensureFirebaseAuth();}catch(error){msg('Die Antwortkontrolle ist noch nicht bereit. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 if(!state.runId)state.runId='u2listen_'+soloName+'_'+task+'_'+activityPeriodKeys().dayKey;
 const topic='Englisch Unit 2 · Listening · Aufgabe '+task;let saveFailed=false;
 for(let index=0;index<state.answers.length;index++){
  const submitted=String(state.answers[index]||'').trim();if(!submitted)continue;
  const accepted=data.accepted[index],correct=accepted.some(answer=>unit2ListeningNormalize(answer)===unit2ListeningNormalize(submitted));
  const saved=await recordLearningError(soloName,'english',activity,index,topic,{prompt:data.prompts[index],accepted,submittedAnswer:submitted,runId:state.runId},correct,state.times[index]||Date.now());
  if(!saved)saveFailed=true;state.results[index]=correct;
 }
 state.checked=true;unit2ListeningSave(task,state);unit2ListeningTouch(task,state);unit2ListeningOpenTask(task);
 if(saveFailed)msg('Die Antworten wurden angezeigt, aber nicht alle Ergebnisse konnten online gespeichert werden. Bitte Verbindung prüfen.',true);
}
function unit2ListeningMenu(){
 if(!soloName){soloChooseName();return;}
 app.innerHTML=card('<h2>🎧 Englisch · Unit 2 · Listening</h2>'+childLearningIdentity(soloName)+'<p>An activity weekend in Cardiff</p>'+Object.keys(UNIT2_LISTENING_DATA).map(task=>{const data=UNIT2_LISTENING_DATA[task],state=unit2ListeningState(Number(task));return '<div class="player"><strong>Aufgabe '+task+' · '+esc(data.title)+'</strong><p class="muted">'+unit2ListeningFilled(state)+' von '+data.prompts.length+' Antworten eingetragen</p>'+btn('Aufgabe '+task,'u2ListeningTask'+task)+'</div>';}).join(''))+card(btn('Zurück zu Englisch · Unit 2','englishUnit2','alt'));
}
const UNIT2_MEDIATION_TASKS={
 1:{title:'Dein 9-jähriger Cousin und du wollt einen Tag im Margam Country Park verbringen. Dein Cousin kann noch nicht so gut Englisch. Hilf ihm, die Broschüre zu verstehen.',prompts:['Wo genau befindet sich der Margam Country Park?','Was wird für Besucher angeboten, die sportliche Aktivitäten mögen? Nenne 3 Beispiele.','Bei wem ist Go Ape besonders beliebt?','Welche verschiedenen Aktivitäten macht man bei Go Ape genau? Nenne 3 Beispiele.','Welche Voraussetzungen muss man für Go Ape mitbringen? Nenne 3 Beispiele.','Was kann man in dem Park machen, wenn man Sport nicht so gerne mag? Nenne 3 Beispiele.']},
 2:{title:'Beantworte diese zusätzlichen Fragen auf Deutsch.',prompts:['Kannst du mit deinem 9-jährigen Cousin auch bei Go Ape teilnehmen? Begründe.','Welche Rolle haben die instructors bei Go Ape? Nenne 2 Details.','Was könnte „Go Ape“ bedeuten? Erkläre mit eigenen Worten.','Welche 2 Arten von Tieren leben im Margam Country Park?']}
};
function unit2MediationKey(task){return 'vb2_unit2_mediation_'+soloName+'_task'+task;}
function unit2MediationState(task){
 const total=UNIT2_MEDIATION_TASKS[task]?.prompts.length||0;
 try{const saved=JSON.parse(localStorage.getItem(unit2MediationKey(task))||'null');if(saved&&Array.isArray(saved.answers))return {answers:Array.from({length:total},(_,i)=>String(saved.answers[i]||'')),times:Array.from({length:total},(_,i)=>Number(saved.times?.[i])||0),checked:!!saved.checked};}catch{}
 return {answers:Array(total).fill(''),times:Array(total).fill(0),checked:false};
}
function unit2MediationSaveState(task,state){try{localStorage.setItem(unit2MediationKey(task),JSON.stringify(state));}catch{}}
function unit2MediationFilled(state){return state.answers.filter(value=>String(value||'').trim()).length;}
function unit2MediationTouch(task,state){
 const data=UNIT2_MEDIATION_TASKS[task],activity='english_unit2_mediation_task'+task;
 touchLearningActivity(soloName,activity,{taskTitle:'Englisch Unit 2 · Mediation · Aufgabe '+task,done:unit2MediationFilled(state),total:data.prompts.length,status:'Deutsche Antworten live gespeichert',draftAnswers:state.answers,draftUpdatedAt:state.times,draftPrompts:data.prompts});
}
let unit2MediationSyncTimer=null;
function unit2MediationCollect(task){
 if(!soloName)return;const state=unit2MediationState(task);
 app.querySelectorAll('[data-u2-mediation-task="'+task+'"]').forEach(field=>{const index=Number(field.dataset.u2MediationIndex);if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;const next=String(field.value||'');if(next!==state.answers[index])state.checked=false;state.answers[index]=next;if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();});
 unit2MediationSaveState(task,state);clearTimeout(unit2MediationSyncTimer);
 unit2MediationSyncTimer=setTimeout(()=>{const latest=unit2MediationState(task);if(latest.answers.some(answer=>String(answer||'').trim()))unit2MediationTouch(task,latest);},400);
}
function unit2MediationEnglishText(){
 return '<h3>Visit Margam Country Park!</h3><p>Do you love nature? Would you like to do some fun activities with your family or friends? Then you should visit Margam Country Park. The beautiful, large park is in the south of Wales, not far from the cities of Swansea and Cardiff.</p><p>At Margam Country Park there is something for everyone.</p><p>If you like sport activities, you can go to the adventure playground or go geocaching. At the Margam Activity Centre you can try outdoor activities like canoeing, kayaking or mountain biking.</p><p>Another fun activity is Go Ape. It’s a fun activity up in the trees and it’s very popular with young people. When you Go Ape, you can climb ladders, cross tunnels and bridges and swing from tree to tree like Tarzan. You can fly down exciting zip lines too.</p><h4>Important information</h4><ul><li>To do Go Ape you should be strong and fit.</li><li>You don’t need special sports equipment, but you should wear good shoes and comfortable clothes.</li><li>You must be 10 years old or older.</li><li>You must have a minimum height of 1.40 metres and a maximum weight of 130 kilograms.</li><li>The instructors will give you more information about safety and risks before you start. They help you to stay safe.</li></ul><p>If you don’t like sport activities, you can walk through the park or ride the Margam Park Train and enjoy the beautiful nature. You can also visit Margam Castle and even go on a scary Margam Ghost Walk in the dark.</p><p>Lots of animals live in the park. You can watch different farm animals and a deer herd. And what about a barbecue at the end of your visit to the park?</p>';
}
function unit2MediationGermanText(){
 return '<h3>Besuche den Margam Country Park!</h3><p>Liebst du die Natur? Möchtest du mit deiner Familie oder deinen Freunden tolle Aktivitäten unternehmen? Dann solltest du den Margam Country Park besuchen. Der schöne, große Park liegt im Süden von Wales, nicht weit von den Städten Swansea und Cardiff.</p><p>Im Margam Country Park ist für alle etwas dabei.</p><p>Wenn du sportliche Aktivitäten magst, kannst du zum Abenteuerspielplatz gehen oder Geocaching ausprobieren. Im Margam Activity Centre kannst du Outdoor-Aktivitäten wie Kanufahren, Kajakfahren oder Mountainbiking ausprobieren.</p><p>Eine weitere tolle Aktivität ist Go Ape. Das ist ein Abenteuer hoch oben in den Bäumen und bei jungen Leuten sehr beliebt. Bei Go Ape kannst du Leitern hinaufklettern, durch Tunnel und über Brücken gehen und wie Tarzan von Baum zu Baum schwingen. Außerdem kannst du über aufregende Seilrutschen hinunterflitzen.</p><h4>Wichtige Informationen</h4><ul><li>Für Go Ape solltest du stark und fit sein.</li><li>Du brauchst keine besondere Sportausrüstung, aber du solltest gute Schuhe und bequeme Kleidung tragen.</li><li>Du musst mindestens 10 Jahre alt sein.</li><li>Du musst mindestens 1,40 Meter groß sein und darfst höchstens 130 Kilogramm wiegen.</li><li>Die Betreuer informieren dich vor dem Start über Sicherheit und mögliche Gefahren. Sie helfen dir, sicher zu bleiben.</li></ul><p>Wenn du sportliche Aktivitäten nicht so gerne magst, kannst du durch den Park spazieren oder mit der Margam Park Train fahren und die schöne Natur genießen. Du kannst auch Margam Castle besuchen oder im Dunkeln an einer gruseligen Margam-Geisterwanderung teilnehmen.</p><p>Im Park leben viele Tiere. Du kannst verschiedene Bauernhoftiere und eine Hirschherde beobachten. Und wie wäre es zum Abschluss deines Parkbesuchs mit einem Barbecue?</p>';
}
function unit2MediationRead(){
 app.innerHTML=card('<h2>🇬🇧 Mediation · Margam Country Park</h2><p>Lies zuerst die englische Broschüre. Bei Bedarf kannst du den deutschen Text darunter öffnen.</p><div class="u2-mediation-text">'+unit2MediationEnglishText()+'</div><details class="u2-mediation-translation"><summary>🇩🇪 Deutsche Übersetzung anzeigen</summary><div class="u2-mediation-text">'+unit2MediationGermanText()+'</div></details>')+card('<div class="solo-actions">'+btn('Zur Mediation','u2MediationMenu','alt')+'</div>');
}
function unit2MediationOpenTask(task){
 if(!soloName){soloChooseName();return;}
 const data=UNIT2_MEDIATION_TASKS[task],state=unit2MediationState(task),fields=data.prompts.map((prompt,i)=>'<div class="player"><strong>'+(i+1)+'. '+esc(prompt)+'</strong><textarea class="u2-mediation-answer" data-u2-mediation-task="'+task+'" data-u2-mediation-index="'+i+'" aria-label="'+esc(prompt)+'" autocomplete="off" autocapitalize="sentences" spellcheck="true" rows="3">'+esc(state.answers[i]||'')+'</textarea></div>').join('');
 const css='<style>.u2-mediation-answer{display:block;width:100%;min-height:84px;margin:10px 0 0;padding:10px;font:inherit;line-height:1.45;resize:vertical}.u2-mediation-text{line-height:1.55}.u2-mediation-text p{margin:12px 0}.u2-mediation-translation{margin-top:16px;padding:12px;border:1px solid #53647b;border-radius:12px;background:#172235}.u2-mediation-translation summary{cursor:pointer;font-weight:800}</style>';
 const textDetails='<details class="u2-mediation-translation"><summary>📖 Broschüre lesen · Englisch</summary><div class="u2-mediation-text">'+unit2MediationEnglishText()+'</div></details><details class="u2-mediation-translation"><summary>🇩🇪 Deutsche Übersetzung anzeigen</summary><div class="u2-mediation-text">'+unit2MediationGermanText()+'</div></details>';
 app.innerHTML=card(css+childLearningIdentity(soloName)+'<h2>🇬🇧 Unit 2 · Mediation · Aufgabe '+task+'</h2><p>'+esc(data.title)+'</p>'+textDetails+fields+'<p class="muted">Antworte auf Deutsch. Deine Antworten werden gespeichert; die Musterlösungen bleiben ausgeblendet.</p>')+card('<div class="solo-actions">'+btn('Antworten speichern','u2MediationSave'+task)+btn('Zur Mediation','u2MediationMenu','alt')+'</div>')+card(state.checked?'<p class="good">Deine Antworten sind gespeichert.</p>':'');
}
function unit2MediationSubmit(task){
 const state=unit2MediationState(task);
 app.querySelectorAll('[data-u2-mediation-task="'+task+'"]').forEach(field=>{const index=Number(field.dataset.u2MediationIndex);if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;state.answers[index]=String(field.value||'');if(state.answers[index].trim()&&!state.times[index])state.times[index]=Date.now();if(!state.answers[index].trim())state.times[index]=0;});
 if(!unit2MediationFilled(state)){msg('Schreibe zuerst mindestens eine Antwort.',true);return;}
 state.checked=true;unit2MediationSaveState(task,state);unit2MediationTouch(task,state);void recordLearningActivity(soloName,'english_unit2_mediation_task'+task);unit2MediationOpenTask(task);
}
function unit2MediationMenu(){
 if(!soloName){soloChooseName();return;}
 const count=Object.keys(UNIT2_MEDIATION_TASKS).length;
 app.innerHTML=card('<h2>🇬🇧 Englisch · Unit 2 · Mediation</h2>'+childLearningIdentity(soloName)+'<p>Verstehe die Broschüre über den Margam Country Park. Du kannst auch eine deutsche Übersetzung öffnen.</p>'+btn('📖 Broschüre lesen · Englisch und Deutsch','u2MediationRead')+Object.keys(UNIT2_MEDIATION_TASKS).map(task=>{const state=unit2MediationState(Number(task));return '<div class="player"><strong>Aufgabe '+task+' · '+esc(UNIT2_MEDIATION_TASKS[task].title)+'</strong><p class="muted">'+unit2MediationFilled(state)+' von '+UNIT2_MEDIATION_TASKS[task].prompts.length+' Antworten eingetragen</p>'+btn('Aufgabe '+task,'u2MediationTask'+task)+'</div>';}).join(''))+card(btn('Zurück zu Englisch · Unit 2','englishUnit2','alt'));
}
function home(){stopDashboard();stopSoloHeartbeat();if(!learningTimeIsOpen()){if(unsubscribe){unsubscribe();unsubscribe=null;}stopClock();status.textContent='';app.innerHTML=card('<h2>⏰ Lernzeit beendet</h2><p>Die Kinderseite ist täglich von 6:30 bis 21:00 Uhr (Berliner Zeit) geöffnet. Bitte komm innerhalb dieser Zeit wieder.</p>');return;}if(unsubscribe){unsubscribe();unsubscribe=null;}stopClock();code='';role='';slot='';room=null;solo=null;busy=false;previousStageKey='';joinExpectedRoomType='';status.textContent='';app.innerHTML=card('<div class="solo-actions">'+btn('🏆 Tages- und Wochenauswertung','dailyWeeklyOverview')+'</div>')+card(`<h2>📚 Alleine lernen</h2><div class="name-actions">${btn('🇬🇧 Englisch','solo','english-learn-action')}${btn('🇬🇧 Englisch · Unit 2','englishUnit2','english-vocab-action')}${btn('🧮 Mathe','mathNewHome','math-learn-action')}</div>`);}
function listen(){if(unsubscribe)unsubscribe();stopClock();unsubscribe=onValue(ref(db,`rooms/${code}`),snap=>{room=snap.val();if(!room){msg('Raum nicht gefunden oder gelöscht.',true);return;}render();},e=>msg('Firebase-Zugriff verweigert: '+e.message,true));}
function current(){const m=room?.meta||{},b=Number(m.battle||1)-1,i=Number(m.index||0),localIndex=i%30;if(m.mode==='math-exam')return MATH_PROPORTIONAL_CLASSWORKS[0].questions[i%MATH_PROPORTIONAL_CLASSWORKS[0].questions.length];if(m.mode==='fractions'){const questions=FRACTION_MODULES[b]?.questions||[];return questions[i%Math.max(questions.length,1)];}if(m.mode==='reading')return READING_QUIZ[i];if(m.mode==='listening')return LISTENING_QUESTIONS[i];return (m.subject==='math'?MATH_BATTLES:BATTLES)[b]?.[localIndex];}
async function awardRoomPointsOnce(roomPath,slotId,questionKey,points){const result=await runTransaction(ref(db,`${roomPath}/slots/${slotId}`),current=>{if(!current||!current.uid)return;const awarded={...(current.awarded||{})},key=String(questionKey);if(awarded[key])return current;awarded[key]=true;return {...current,score:(Number(current.score)||0)+(Number(points)||0),awarded};});return result.committed;}
function roomQuestionCount(m=room?.meta||{}){return m.mode==='math-exam'?MATH_PROPORTIONAL_CLASSWORKS[0].questions.length:m.mode==='fractions'?(FRACTION_MODULES[Number(m.battle||1)-1]?.questions.length||0):m.mode==='reading'?READING_QUIZ.length:m.mode==='listening'?LISTENING_QUESTIONS.length:30;}
function roomTitle(m=room?.meta||{}){const n=Number(m.battle||1);return m.mode==='math-exam'?'Proportional / Antiproportional · Klassenarbeit 1':m.mode==='fractions'?FRACTION_MODULES[n-1]?.title||'Bruchrechnung':m.mode==='reading'?'Reading · A trip to Cardiff Castle':m.mode==='listening'?'Listening · Activity weekend in Cardiff':m.subject==='math'?RATIONAL_MATH_TITLES[n-1]||RATIONAL_MATH_TITLES[0]:'Englisch-Battle '+n;}
function questionDurationMs(m=room?.meta||{}){return m.mode==='listening'?60000:m.mode==='vocab'||(!m.mode&&m.subject!=='math')?VOCAB_QUESTION_MS:OTHER_QUESTION_MS;}
function questionDurationSeconds(m=room?.meta||{}){return Math.round(questionDurationMs(m
)/1000);}
function players(){return Object.entries(room?.slots||{}).map(([id,p])=>({id,...p})).filter(p=>SOLO_NAMES.includes(p.name)).sort((a,b)=>(Number(b.score)||0)-(Number(a.score)||0));}
function rankByScore(entries,scoreOf=row=>Number(row.score)||0){const sorted=[...entries].sort((a,b)=>scoreOf(b)-scoreOf(a)||String(a.name||'').localeCompare(String(b.name||''),'de'));let place=0,lastScore;return sorted.map((row,index)=>{const score=scoreOf(row);if(index===0||score!==lastScore)place=index+1;lastScore=score;const tied=(index>0&&scoreOf(sorted[index-1])===score)||(index+1<sorted.length&&scoreOf(sorted[index+1])===score);return {row,place,tied,points:pointsForRank(place,tied)};});}
function battleBonusPoints(place){return [10,8,5,3][Number(place)-1]||0;}
function pointsForRank(place,tied=false){return battleBonusPoints(place);}
function isEnglishSeriesRoom(m=room?.meta||{}){return m.subject==='english'&&(m.mode==='vocab'||!m.mode)&&Number(m.battle)>=1&&Number(m.battle)<=3;}
function englishSeriesPoints(place,tied=false){return battleBonusPoints(place);}
function roster(){return rankByScore(players()).map(({row:p,place,tied})=>{const listening=room?.meta?.mode==='listening',points=Math.floor((Number(p.score)||0)/10),score=listening?`${points}/${LISTENING_TOTAL_POINTS} Punkte`:String(Number(p.score)||0),award=room?.meta?.stage==='finished'?(listening?` · +${battleBonusPoints(place)} Battle-Punkte${tied?' (Gleichstand)':''}`:` · ${points} richtig · +${battleBonusPoints(place)} Battle-Punkte${tied?' (Gleichstand)':''}`):'';return `<div class="player row"><span>${place}. ${esc(p.name)}</span><span class="score">${score}${award}</span></div>`;}).join('')||'<p>Noch keine Spieler.</p>'; }

function chooseBattle(){app.innerHTML=card(`<h2>🎮 Battle auswählen</h2><p>Welches Battle soll gespielt werden?</p><label>Battle<select id="battle-choice"><option value="1">Battle 1 – 30 Fragen</option><option value="2">Battle 2 – 30 Fragen</option><option value="3">Battle 3 – 30 Fragen</option></select></label>${btn('Raum erstellen','createRoom')}`)+card(btn('Zurück','home','alt'));}

function readingBattleTextCard(){const text=readingBattleLanguage==='de'?READING_TEXT_DE:READING_TEXT_EN;return `<h3>📖 A trip to Cardiff Castle · Lesetext</h3><div class="buttons">${btn('🇬🇧 English','readingRoomEn',readingBattleLanguage==='en'?'':'alt')}${btn('🇩🇪 Deutsch','readingRoomDe',readingBattleLanguage==='de'?'':'alt')}</div>${READING_ILLUSTRATION}<div style="line-height:1.7">${String(text||'').split(/\n\s*\n/).filter(Boolean).map(paragraph=>`<p style="white-space:pre-line">${esc(paragraph)}</p>`).join('')}</div>`;}
function countdown(){const m=room?.meta||{};if(m.stage!=='question'&&m.stage!=='reveal')return '';const remaining=Math.max(0,Math.ceil((Number(m.deadline||0)-Date.now())/1000));return m.stage==='question'?`⏱️ Noch ${remaining} Sekunden`:`⏳ Weiter in ${remaining} Sekunden`;}
function render(){if(!room)return;const m=room.meta||{},q=current(),stage=m.stage||'lobby',questionNumber=['math-exam','fractions','reading','listening'].includes(m.mode)?Number(m.index||0)+1:Number(m.index||0)%30+1;const stageKey=`${m.battle}:${m.index}:${stage}`;let s=card(`<p class="muted">Raumcode</p><div class="big">${esc(code)}</div><p>${esc(roomTitle(m))} · ${stage==='lobby'?'Warteraum':stage==='question'?`Frage ${questionNumber} von ${roomQuestionCount(m)}`:stage==='reveal'?'Auswertung':'Battle beendet'}</p>${roster()}`);if(m.mode==='reading'&&(stage==='lobby'||stage==='question'))s+=card(readingBattleTextCard());
if(role==='host'){
 if(stage==='lobby')s+=card(`<h2>Schiedsrichter</h2><p>Battle ${m.battle} starten – 30 Fragen mit je ${questionDurationSeconds(m)} Sekunden. Danach erscheint die Rangliste.</p>${btn('▶️ Battle starten','start')}`);
 if(stage==='question'){const a=room.answers?.[m.index]||{};s+=card(`<h2>${m.mode==='listening'?`🎧 Listening · Aufgabe ${q.task}`:`Frage ${Number(m.index)%30+1}`}</h2>${m.mode==='listening'?'<audio controls preload="none" style="width:100%"><source src="./rl3_track3.mp3" type="audio/mpeg"></audio>':''}<p>${m.subject==='math'?mathText(q?.q||''):esc(q?.q||'')}</p>${m.mode==='listening'?listeningControls(q,'host',true):''}<h2 id="countdown">${countdown()}</h2><p>Antworten: ${Object.keys(a).length} von ${players().length}</p><p class="muted">Automatische Auswertung nach ${questionDurationSeconds(m)} Sekunden</p>`);}
 if(stage==='reveal')s+=card(`<h2>Richtige Antwort</h2><p class="good">${m.mode==='listening'?esc(q?.answerText||''):m.subject==='math'?mathText(q?.options[q.correct]??''):esc(q?.options[q.correct]??'')}</p><h2 id="countdown">${countdown()}</h2>`);
 if(stage==='finished')s+=card(`<h2>🏆 Battle ${m.battle} beendet!</h2><p>Rangliste nach 30 Fragen:</p>${roster()}${btn('🔄 Neues Spiel','reset')}`);
 s+=card(btn('Zur Startseite','home','alt'));
}else{
 const myAnswer=room.answers?.[m.index]?.[uid];
 if(stage==='lobby')s+=card('<h2>Warteraum</h2><p>Warte, bis der Schiedsrichter das Battle startet.</p>');
 if(stage==='question'&&q){const answered=myAnswer!==undefined;s+=card(m.mode==='listening'?`<h2>🎧 Listening · Aufgabe ${q.task}</h2><audio controls preload="none" style="width:100%"><source src="./rl3_track3.mp3" type="audio/mpeg"></audio>${listeningTaskImage(q.task)}<p class="muted">${esc(q.instruction||'')}</p><p>${esc(q.q)}</p>${listeningControls(q,'battle',answered||Date.now()>=Number(m.deadline||0))}${answered?'<p>Antwort abgegeben. Warte auf die Auswertung.</p>':'<button data-listening-submit="battle">Antwort abgeben</button>'}<h2 id="countdown">${countdown()}</h2>`:`<h2>${m.subject==='math'?mathText(q.q):esc(q.q)}</h2><h2 id="countdown">${countdown()}</h2><div class="answers">${q.options.map((o,i)=>`<button ${answered||Date.now()>=Number(m.deadline||0)?'disabled':''} data-answer="${i}" class="${answered&&Number(myAnswer.choice)===i?'picked':''}">${m.subject==='math'?mathText(o):esc(o)}</button>`).join('')}</div><p class="muted">${answered?'Antwort abgegeben. Warte auf die Auswertung.':'Wähle eine Antwort innerhalb von '+questionDurationSeconds(m)+' Sekunden.'}</p>`);}
 if(stage==='reveal')s+=card(`<h2>Auflösung</h2><p>Richtig: <strong class="good">${m.mode==='listening'?esc(q?.answerText||''):m.subject==='math'?mathText(q?.options[q.correct]??''):esc(q?.options[q.correct]??'')}</strong></p><h2 id="countdown">${countdown()}</h2>`);
 if(stage==='finished')s+=card('<h2>🏆 Battle ${m.battle} geschafft!</h2><p>Die Rangliste steht oben.</p>');
 s+=card(btn('Zur Startseite','home','alt'));
}
app.innerHTML=s;
if(stageKey!==previousStageKey){previousStageKey=stageKey;lastClockText='';}
if(stage==='question'||stage==='reveal'){if(clock===null)clock=setInterval(tick,250);tick();}else stopClock();}
function tick(){if(!room)return;const m=room.meta||{},stage=m.stage;if(stage!=='question'&&stage!=='reveal'){stopClock();return;}const text=countdown();if(text!==lastClockText){const el=document.querySelector('#countdown');if(el)el.textContent=text;lastClockText=text;}if(stage==='question'&&Date.now()>=Number(m.deadline||0)){document.querySelectorAll('[data-answer]').forEach(el=>el.disabled=true);}if(role!=='host'||busy||!m.deadline||Date.now()<Number(m.deadline))return;if(stage==='question')void automaticReveal();else if(stage==='reveal')void automaticNext();}
async function makeRoom(){const battle=Number(document.querySelector('#battle-choice')?.value||1);if(!uid){msg('Verbindung wird hergestellt. Bitte kurz warten.',true);return;}code=String(Math.floor(100000+Math.random()*900000));role='host';slot='';try{await set(ref(db,`rooms/${code}/meta`),{hostUid:uid,stage:'lobby',battle,index:(battle-1)*30,createdAt:Date.now()});listen();}catch(e){msg('Raum konnte nicht erstellt werden: '+e.message,true);}}
async function joinWithTimeout(promise,message){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),12000);})]);}finally{clearTimeout(timer);}}
function joinForm(label='Spiel beitreten',expectedRoomType=''){joinExpectedRoomType=expectedRoomType;app.innerHTML=card(`<h2>${esc(label)}</h2><label>Raumcode<input id="roomcode" inputmode="numeric" maxlength="6" placeholder="6-stelliger Code"></label><label>Dein Name<select id="playername">${names.map(n=>`<option>${n}</option>`).join('')}</select></label><div id="join-feedback" aria-live="polite"></div>${btn('Beitreten','enter')}`)+card(btn('Zurück','home','alt'));}
async function enter(){
 const c=document.querySelector('#roomcode').value.trim(),name=document.querySelector('#playername').value;appUsageSetName(name); if(!names.includes(name)){msg('Dieser Spielername ist nicht verfügbar.',true);return;}
 if(!uid){try{await ensureFirebaseAuth();}catch(e){msg('Anmeldung fehlgeschlagen: '+e.message,true);return;}}
 if(!/^\d{6}$/.test(c)){msg('Bitte sechsstelligen Code eingeben.',true);return;}
 const joinButton=document.querySelector('[data-action="enter"]');if(joinButton){joinButton.disabled=true;joinButton.textContent='Verbinde …';}msg('Verbindung zum Raum wird hergestellt …');
 try{
  // Grammar and vocabulary-work rooms live under grammarRooms. With the current
  // rules, reading a missing rooms/<code> path is denied, so check the requested
  // grammar room first instead of letting that denial stop the lookup.
  const preferGrammar=joinExpectedRoomType==='grammar'||joinExpectedRoomType==='vocab-work-1'||joinExpectedRoomType==='vocab-work-2';
  let grammarSnap=null,roomSnap=null,firstReadError=null;
  if(preferGrammar){msg('Grammatikraum wird gesucht …');grammarSnap=await joinWithTimeout(get(ref(db,`grammarRooms/${c}`)),'Die Datenbank antwortet nicht. Bitte Internetverbindung prüfen und erneut versuchen.');if(!grammarSnap.exists()){msg('Raumcode nicht gefunden. Prüfe die sechs Ziffern.',true);return;}}
  else{
   try{msg('Raum wird gesucht …');roomSnap=await joinWithTimeout(get(ref(db,`rooms/${c}`)),'Die Datenbank antwortet nicht. Bitte Internetverbindung prüfen und erneut versuchen.');}catch(e){firstReadError=e;}
   if(!roomSnap?.exists()){
    try{msg('Grammatikraum wird gesucht …');grammarSnap=await joinWithTimeout(get(ref(db,`grammarRooms/${c}`)),'Die Datenbank antwortet nicht. Bitte Internetverbindung prüfen und erneut versuchen.');}catch(e){if(firstReadError)throw firstReadError;throw e;}
   }
  }
  if(roomSnap?.exists()){
   const r=roomSnap.val(),meta=r.meta||{};
   if(meta.mode==='vocab-work'){msg('Diese Battle-Art ist auf der Kinderseite nicht verfügbar.',true);return;}
   if(joinExpectedRoomType){const isMath=meta.subject==='math',matches=joinExpectedRoomType==='fractions'?isMath&&meta.mode==='fractions':joinExpectedRoomType==='math-exam'?isMath&&meta.mode==='math-exam':joinExpectedRoomType==='rational'?isMath&&(meta.mode==='vocab'||meta.mode==='rational'||!meta.mode):!isMath&&(meta.mode==='vocab'||!meta.mode);if(!matches){msg('Dieser Code gehört zu einem anderen Battle. Bitte nimm den Code für den ausgewählten Button.',true);return;}}
   let s=Object.keys(r.slots||{}).find(k=>r.slots[k]?.name===name&&r.slots[k]?.uid===uid);
   if(!s){if(meta.stage!=='lobby'){msg('Das Battle läuft bereits. Bitte einen neuen Raum im Warteraum öffnen.',true);return;}s=String(names.indexOf(name)+1);if(r.slots?.[s]){msg('Dieser Name ist schon vergeben. Bitte anderen Namen wählen.',true);return;}msg('Du wirst in den Warteraum eingetragen …');const slotWrite=set(ref(db,`rooms/${c}/slots/${s}`),{name,uid,score:0});slotWrite.catch(e=>msg('Eintrag konnte nicht gespeichert werden: '+e.message,true));}
   code=c;role='player';slot=s;status.textContent='';listen();return;
  }
  if(grammarSnap?.exists()){
   const r=grammarSnap.val(),meta=r.meta||{};
   if(joinExpectedRoomType==='grammar'&&meta.station===undefined){msg('Dieser Code gehört nicht zum Grammatik-Battle. Bitte den Grammatik-Raumcode verwenden.',true);return;}if(joinExpectedRoomType==='vocab-work-1'&&meta.kind!=='vocab-work'){msg('Dieser Code gehört nicht zum Vokabelarbeit-Battle Station 1.',true);return;}
   if(joinExpectedRoomType==='vocab-work-2'&&meta.kind!=='vocab-work-station2'){msg('Dieser Code gehört nicht zum Vokabelarbeit-Battle Station 2.',true);return;}
   let s=Object.keys(r.slots||{}).find(k=>r.slots[k]?.name===name&&r.slots[k]?.uid===uid);
   if(!s){if(meta.stage!=='lobby'){msg('Das Battle läuft bereits. Bitte den nächsten Raum abwarten.',true);return;}s=String(names.indexOf(name)+1);if(r.slots?.[s]){msg('Dieser Name ist schon vergeben. Bitte anderen Namen wählen.',true);return;}msg('Du wirst in den Warteraum eingetragen …');const slotWrite=set(ref(db,`grammarRooms/${c}/slots/${s}`),{name,uid,score:0});slotWrite.catch(e=>msg('Eintrag konnte nicht gespeichert werden: '+e.message,true));}
   status.textContent='';if(meta.kind==='writing'){wbCode=c;wbSlot=s;wbListen();return;}
   if(meta.kind==='vocab-work'||meta.kind==='vocab-work-station2'||meta.station!==undefined){gbCode=c;gbRole='player';gbSlot=s;gbListen();return;}
  }
  msg('Raumcode nicht gefunden. Prüfe die sechs Ziffern.',true);
 }catch(e){msg('Beitritt fehlgeschlagen: '+e.message,true);}finally{const button=document.querySelector('[data-action="enter"]');if(button&&app.contains(button)){button.disabled=false;button.textContent='Beitreten';}}
}
async function automaticReveal(){if(busy||role!=='host'||!room||room.meta?.hostUid!==uid||room.meta.stage!=='question')return;busy=true;const battle=room.meta.battle,index=Number(room.meta.index);try{const q=current();if(!q)throw new Error('Frage nicht gefunden');const ans=room.answers?.[index]||{};for(const p of players()){const correct=Number(ans[p.uid]?.choice)===q.correct;await awardRoomPointsOnce(`rooms/${code}`,p.id,index,correct?10:0);}if(room?.meta?.battle===battle&&room?.meta?.index===index&&room?.meta?.stage==='question')await update(ref(db,`rooms/${code}/meta`),{stage:'reveal',deadline:Date.now()+REVEAL_MS});}catch(e){msg('Automatische Auswertung fehlgeschlagen: '+e.message,true);}finally{busy=false;}}
async function automaticNext(){if(busy||role!=='host'||!room||room.meta?.hostUid!==uid||room.meta.stage!=='reveal')return;busy=true;const m={...room.meta},index=Number(m.index)||0;try{const special=['math-exam','fractions','reading','listening'].includes(m.mode),lastQuestion=special?index>=roomQuestionCount(m)-1:index%30>=roomQuestionCount(m)-1;if(lastQuestion)await update(ref(db,`rooms/${code}/meta`),{stage:'finished',deadline:0});else {const nextIndex=index+1;await update(ref(db,`rooms/${code}/meta`),{stage:'question',index:nextIndex,battle:Number(m.battle),deadline:Date.now()+questionDurationMs(m)});}}catch(e){msg('Nächste Frage konnte nicht gestartet werden: '+e.message,true);}finally{busy=false;}}
async function hostAction(a){if(role!=='host'||!room||room.meta?.hostUid!==uid){msg('Nur der Schiedsrichter darf das.',true);return;}const m=room.meta;try{if(a==='start'){if(players().length<1){msg('Mindestens ein Spieler muss beitreten.',true);return;}await update(ref(db,`rooms/${code}/meta`),{stage:'question',index:(Number(m.battle)-1)*30,deadline:Date.now()+questionDurationMs(m)});}if(a==='reset'){await remove(ref(db,`rooms/${code}/answers`));for(const p of players())await update(ref(db,`rooms/${code}/slots/${p.id}`),{score:0,awarded:{}});await update(ref(db,`rooms/${code}/meta`),{stage:'lobby',battle:Number(m.battle),index:(Number(m.battle)-1)*30,deadline:0});}}catch(e){msg('Aktion fehlgeschlagen: '+e.message,true);}}
async function answer(i){if(role!=='player'||room?.meta?.stage!=='question'||!uid)return;const n=room.meta.index;if(Date.now()>=Number(room.meta.deadline||0)){msg('Die Antwortzeit ist abgelaufen.',true);return;}if(room.answers?.[n]?.[uid]!==undefined)return;try{await set(ref(db,`rooms/${code}/answers/${n}/${uid}`),{choice:i,at:Date.now()});}catch(e){msg('Antwort konnte nicht gespeichert werden: '+e.message,true);}}

// Solo: 30 reguläre Fragen, danach falsch beantwortete Wörter wiederholen.
// Wiederholungen geben keine zusätzlichen Punkte; alle Zustände bleiben lokal gespeichert.
function cleanMistakes(v){const out={};if(!v||typeof v!=='object')return out;for(const [k,n] of Object.entries(v)){const i=Number(k);if(Number.isInteger(i)&&i>=0&&i<30&&Number.isFinite(Number(n))&&Number(n)>0)out[i]=Math.min(9999,Math.floor(Number(n)));}return out;}
function mistakeRows(b,m){return Object.entries(cleanMistakes(m)).map(([idx,count])=>{const q=BATTLES[b]?.[Number(idx)];if(!q)return null;return {word:q.word||q.q,translation:q.options[q.correct],count,idx:Number(idx)};}).filter(Boolean).sort((a,b)=>b.count-a.count||a.word.localeCompare(b.word,'de'));}
function firstMistakeSection(type,id,title,answers){
 const r=firstRead(type,id);
 if(!r)return `<div class="player"><strong>${esc(title)}</strong><p class="muted">Noch kein erster Versuch gespeichert.</p></div>`;
 if(r.selfCheck){
  const entered=(r.inputs||[]).filter(x=>String(x||'').trim()).length;
  return `<div class="player"><strong>${esc(title)}</strong><p>${entered} von ${r.total} Sätzen im ersten Versuch ausgefüllt · Selbstkontrolle</p><details><summary>Erste Antworten ansehen</summary>${(r.inputs||[]).map((x,i)=>`<p><strong>${i+1}.</strong> ${esc(x||'(leer)')}</p>`).join('')}</details></div>`;
 }
 const mistakes=Array.isArray(r.errors)?r.errors:[];
 return `<div class="player"><strong>${esc(title)}</strong><p>Erster Versuch: ${Number(r.correct)||0} von ${r.total} richtig · ${mistakes.length} Fehler</p>${mistakes.length?`<details><summary>Fehler ansehen (${mistakes.length})</summary>${mistakes.map(x=>`<p><strong>Nr. ${Number(x.position)}:</strong> ${esc(x.answer||'(leer)')} → <strong>${esc(x.correct||'')}</strong></p>`).join('')}</details>`:'<p class="good">Alles richtig! 🎉</p>'}</div>`;
}
function soloKey(b){return `${key}_${soloName}_battle_${b+1}`;}
function soloSave(){if(!solo)return;solo.updatedAt=Date.now();localStorage.setItem(soloKey(solo.battle),JSON.stringify(solo));touchLearningActivity(soloName,`english_vocab_battle${solo.battle+1}`,{done:Math.min(30,Number(solo.index)||0),total:30,score:Number(solo.score)||0,finished:!!solo.finished,status:'Fortschritt live'});void syncSolo();}
function soloSaved(b){try{const s=JSON.parse(localStorage.getItem(soloKey(b))||'null');if(!s||s.battle!==b||!Number.isInteger(s.index)||s.index<0||s.index>30||!Number.isFinite(s.score))return null;
 // Alte Speicherstände vor Einführung des Wiederholungsmodus bleiben kompatibel.
 s.wrong=Array.isArray(s.wrong)?s.wrong.filter(n=>Number.isInteger(n)&&n>=0&&n<30):[];
 s.mistakes=cleanMistakes(s.mistakes);s.review=!!s.review;s.reviewPos=Number.isInteger(s.reviewPos)&&s.reviewPos>=0?s.reviewPos:0;
 if(s.reviewPos>=s.wrong.length)s.reviewPos=0;
 return s;
}catch{return null;}}
async function syncSolo(){
 if(!learningTimeIsOpen())return;
 if(!uid||!db||!solo||!soloName||!resetReady)return;
 const currentSolo=solo,name=soloName,device=uid;
 const savedAt=Number(currentSolo.updatedAt)||Date.now();
 try{

  // Always check the current server reset before uploading old work.
  const rs=await get(ref(db,'learningResets'));
  applyResetState(rs.val());
  if(!resetReady||solo!==currentSolo||soloName!==name||savedAt<=resetStamp(name,'english'))return;
  await update(ref(db,`soloProgress/${device}/${name}/battle${currentSolo.battle+1}`),{
   name,battle:currentSolo.battle+1,done:currentSolo.index,
   correct:Math.floor(currentSolo.score/10),score:currentSolo.score,
   finished:!!currentSolo.finished,mistakes:cleanMistakes(currentSolo.mistakes),updatedAt:savedAt
  });
 }catch(e){msg('Online-Speicherung noch nicht möglich: '+e.message,true);}
}
function soloChooseName(){if(!resetReady){msg('Lernstände werden abgeglichen. Bitte kurz warten.',true);return;}stopSoloHeartbeat();app.innerHTML=card(`<h2>📚 Wer lernt gerade?</h2><p>Wähle deinen Namen, damit der Schiedsrichter deinen Lernfortschritt sehen kann.</p><div class="buttons">${SOLO_NAMES.map((n,i)=>btn(esc(n),`soloName${i}`)).join('')}</div>`)+card(btn('Zurück','home','alt'));}
function soloSetName(i){soloName=SOLO_NAMES[i];localStorage.setItem('vb2solo_name',soloName);if(unit2StartAfterName){unit2StartAfterName=false;unit2VocabMenu();return;}if(soloNameReturn==='reading'){soloNameReturn='';readingLearnHome();return;}soloHome();}
const VOCAB_ST2_TASK1_ACCEPTED=[['hostel'],['caravan'],['bed and breakfast','bed & breakfast','b&b','b and b'],['campsite','camp site']];
const VOCAB_ST2_TASK2_ACCEPTED=['trip','comfortable','simple','buffet','no way','freeze','insects','monsters','agree','either'].map(word=>[word]);
const VOCAB_ST2_TASK2_WORDS=['no way','trip','either','freeze','buffet','comfortable','monsters','simple','agree','insects'];
let vocabSt2SyncTimer=null;
function vocabSt2Key(task){return 'vb2_vocab_station2_'+soloName+'_task'+task;}
function vocabSt2NewState(task){const total=task===1?4:10;return {runId:'vocabst2_'+Date.now()+'_'+Math.random().toString(36).slice(2,9),answers:Array(total).fill(''),checked:Array(total).fill(false)};}
function vocabSt2State(task){try{const old=JSON.parse(localStorage.getItem(vocabSt2Key(task))||'null'),total=task===1?4:10;if(old&&Array.isArray(old.answers)&&Array.isArray(old.checked))return {runId:String(old.runId||('vocabst2_'+Date.now())),answers:Array.from({length:total},(_,i)=>String(old.answers[i]||'')),checked:Array.from({length:total},(_,i)=>!!old.checked[i])};}catch{}return vocabSt2NewState(task);}
function vocabSt2Save(task,state){try{localStorage.setItem(vocabSt2Key(task),JSON.stringify(state));}catch{}}
function vocabSt2Normalize(value){return grammarNormalize(String(value||'').normalize('NFKC').replace(/[’‘]/g,"'").replace(/[.!?,;:]+$/g,'').replace(/\s+/g,' '));}
function vocabSt2Accept(task,index){return task===1?VOCAB_ST2_TASK1_ACCEPTED[index]:VOCAB_ST2_TASK2_ACCEPTED[index];}
function vocabSt2Image(task,index){return task===1?[VOCAB_STATION2_IMAGES.hostel,VOCAB_STATION2_IMAGES.caravan,VOCAB_STATION2_IMAGES.bed_breakfast,VOCAB_STATION2_IMAGES.campsite][index]:VOCAB_STATION2_IMAGES.family;}
function vocabSt2Prompt(task,index){
 if(task===1)return ['William would like to stay at a hostel.','Charlie would like to stay in a caravan.','Riley would like to stay at a bed and breakfast.','Sienna would like to stay at a campsite.'][index];
 const prompts=[
  'William: When I was a teenager, I went on a ___ to Edinburgh and stayed at a hostel.',
  'William: They were clean and ___ but still very ___ .',
  'William: They were clean and comfortable but still very ___ .',
  'William: I also remember the big ___ for breakfast.',
  "William: There's ___ I'll sleep in a tent!",
  "William: I'll ___ at night and I don't like getting cold.",
  "Sienna: My mum doesn't want to go camping because she's afraid of all the ___ .",
  'Sienna: I would bring my torch and scare all the ___ with it at night.',
  "Sienna: I know my dad won't ___ with me either because he doesn't like getting cold.",
  "Sienna: I know my dad won't agree with me ___ because he doesn't like getting cold."
 ];
 return 'Word bank: '+VOCAB_ST2_TASK2_WORDS.join(', ')+' · '+prompts[index];
}
function vocabSt2Touch(task,state){
 const exercise='english_vocab_station2_task'+task,total=task===1?4:10,done=state.checked.filter(Boolean).length;
 touchLearningActivity(soloName,exercise,{taskTitle:task===1?'Vokabeln · Unterkunftsbilder':'Vokabeln · Favourite holiday',done,total,status:done?'Antworten eingegeben':'Eingaben',draftAnswers:state.answers,draftUpdatedAt:Array(total).fill(Date.now()),draftPrompts:state.answers.map((_,i)=>vocabSt2Prompt(task,i))});
}
function vocabSt2ScheduleLive(task){
 clearTimeout(vocabSt2SyncTimer);vocabSt2SyncTimer=setTimeout(()=>{const state=vocabSt2State(task);if(state.answers.some((answer,i)=>String(answer||'').trim()&&!state.checked[i]))vocabSt2Touch(task,state);},500);
}

const GRAMMAR_ST1_TOTALS={1:6,2:4,3:4};
const GRAMMAR_ST1_ACCEPTED={
 1:[['who'],['which'],['whose'],['who'],['whose'],['which']],
 2:[['who was born in Helensburgh'],['which is on the west coast of Scotland'],['which has his name'],['who go to John Logie Baird School']],
 3:[["It's a man whose home town was Jedburgh"],["It's a person who wanted to work for the church first"],["It's an inventor who invented the kaleidoscope"],["It's an inventor whose invention still makes lots of children happy"]]
};
const GRAMMAR_ST1_PROMPTS={
 1:[
  'Grammar · Station 1 · Task 1 · John Logie Baird was an engineer _____ came from Scotland.',
  'Grammar · Station 1 · Task 1 · He was born in 1888 in a town _____ is on Scotland’s west coast.',
  'Grammar · Station 1 · Task 1 · He was the inventor _____ experiments helped people to invent the TV.',
  'Grammar · Station 1 · Task 1 · Around 1900 there were a lot of people _____ wanted to invent the TV.',
  'Grammar · Station 1 · Task 1 · But John Logie Baird was the first person _____ machine worked.',
  'Grammar · Station 1 · Task 1 · In 1926 he presented his invention _____ made the first TV pictures.'
 ],
 2:[
  'Grammar · Station 1 · Task 2 · John Logie Baird was an inventor _____',
  'Grammar · Station 1 · Task 2 · Helensburgh is a town _____',
  'Grammar · Station 1 · Task 2 · There is a school in Helensburgh _____',
  'Grammar · Station 1 · Task 2 · The students _____ wear a school uniform.'
 ],
 3:[
  'Grammar · Station 1 · Task 3 · man / home town was Jedburgh',
  'Grammar · Station 1 · Task 3 · person / wanted to work for the church first',
  'Grammar · Station 1 · Task 3 · inventor / invented the kaleidoscope',
  'Grammar · Station 1 · Task 3 · inventor / invention still makes lots of children happy'
 ]
};
const GRAMMAR_ST1_POSITIONS={
 1:[[49.5,22,19],[39,25.5,19],[43.8,29.1,19],[42.5,32.7,18],[38,36.6,19],[44.5,40.3,18]],
 2:[[36,63.3,58],[38,70.2,56],[41.5,76.5,53],[31.5,83.6,47]],
 3:[[23,24.9,59],[23,33.2,59],[12,44.8,64],[12,56.5,64]]
};
let grammarSt1SyncTimer=null;
function grammarSt1Key(task){return 'vb2_grammar_station1_'+soloName+'_task'+task;}
function grammarSt1Normalize(value){return String(value||'').normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?,;:]+$/g,'').replace(/\s+/g,' ');}
function grammarSt1State(task){
 const total=GRAMMAR_ST1_TOTALS[task]||0;
 try{const saved=JSON.parse(localStorage.getItem(grammarSt1Key(task))||'null');if(saved&&Array.isArray(saved.answers))return {answers:Array.from({length:total},(_,i)=>String(saved.answers[i]||'')),times:Array.from({length:total},(_,i)=>Number(saved.times?.[i])||0),results:Array.from({length:total},(_,i)=>typeof saved.results?.[i]==='boolean'?saved.results[i]:null),runId:String(saved.runId||'')};}catch{}
 return {answers:Array(total).fill(''),times:Array(total).fill(0),results:Array(total).fill(null),runId:''};
}
function grammarSt1Save(task,state){try{localStorage.setItem(grammarSt1Key(task),JSON.stringify(state));}catch{}}
function grammarSt1Touch(task,state){
 const exercise='english_grammar_station1_task'+task,now=Date.now(),done=state.answers.filter(value=>String(value||'').trim()).length;
 touchLearningActivity(soloName,exercise,{taskTitle:'Grammatik · Station 1 · Aufgabe '+task,done,total:GRAMMAR_ST1_TOTALS[task],status:'Eingaben live gespeichert',draftAnswers:state.answers,draftUpdatedAt:state.times,draftPrompts:GRAMMAR_ST1_PROMPTS[task]});
}
function grammarSt1Collect(task){
 if(!soloName)return;
 const state=grammarSt1State(task);
 app.querySelectorAll('[data-grammar-st1="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.grammarIndex),next=String(field.value||'');
  if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  if(next!==state.answers[index])state.results[index]=null;
  state.answers[index]=next;
  if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
 });
 grammarSt1Save(task,state);
 clearTimeout(grammarSt1SyncTimer);
 grammarSt1SyncTimer=setTimeout(()=>{const latest=grammarSt1State(task);if(latest.answers.some(value=>String(value||'').trim()))grammarSt1Touch(task,latest);},500);
}
app.addEventListener('input',e=>{const field=e.target.closest?.('[data-grammar-st1]');if(field)grammarSt1Collect(Number(field.dataset.grammarSt1));});
function grammarSt1Overlay(task,state){
 const imageField=(index,layout)=>{
  const [left,top,width]=layout,result=state.results[index],color=result===true?'#15804b':result===false?'#c33232':'#31536c';
  return '<input class="grammar-st1-answer" data-grammar-st1="'+task+'" data-grammar-index="'+index+'" aria-label="'+esc(GRAMMAR_ST1_PROMPTS[task][index])+'" autocomplete="off" autocapitalize="none" spellcheck="false" '+(result===true?'disabled ':'')+'value="'+esc(state.answers[index]||'')+'" style="left:'+left+'%;top:'+top+'%;width:'+width+'%;border-color:'+color+'">';
 };
 return (GRAMMAR_ST1_POSITIONS[task]||[]).map((layout,index)=>imageField(index,layout)).join('');
}
function grammarSt1Feedback(task,state){
 const checked=state.results.filter(value=>typeof value==='boolean').length;if(!checked)return '';
 const correct=state.results.filter(value=>value===true).length,wrong=state.results.filter(value=>value===false).length;
 return '<p><strong>'+correct+' von '+checked+' geprüften Antworten richtig.</strong></p>'+(wrong?'<p class="error">'+wrong+' Antwort'+(wrong===1?' ist':'en sind')+' falsch. Du findest sie unter „Das muss ich noch lernen“.</p>':'<p class="good">✅ Alle bisher geprüften Antworten sind richtig.</p>');
}
function grammarSt1Menu(){
 if(!soloName){soloChooseName();return;}
 const titles={1:'Relative pronouns einsetzen',2:'Sätze mit who oder which schreiben',3:'Quiz mit who oder whose schreiben'};
 app.innerHTML=card('<h2>📘 Grammatik · Station 1</h2><p>Die Originalseiten sind abgebildet. Fülle die Antworten direkt auf den Arbeitsblattlinien aus.</p>'+[1,2,3].map(task=>{const state=grammarSt1State(task),filled=state.answers.filter(value=>String(value||'').trim()).length;return '<div class="player"><strong>Aufgabe '+task+' · '+esc(titles[task])+'</strong><p class="muted">'+filled+' von '+GRAMMAR_ST1_TOTALS[task]+' Antworten eingetragen</p>'+btn('Aufgabe '+task,'grammarSt1Task'+task)+'</div>';}).join(''))+card(btn('Zurück zu Englisch','soloHome','alt'));
}
const ENGLISH_WORKSHEET_CROPS={
 grammar1:{1:{w:709,h:1012,top:125,height:390},2:{w:709,h:1012,top:525,height:385},3:{w:709,h:940,top:65,height:590}},
 grammar2:{1:{w:667,h:1004,top:110,height:365},2:{w:667,h:1004,top:500,height:425},3:{w:667,h:968,top:55,height:375},4:{w:667,h:968,top:430,height:480},5:{w:667,h:1022,top:70,height:480},6:{w:667,h:1022,top:530,height:320}},
 vocab1:{1:{w:709,h:1008,top:110,height:680},2:{w:709,h:1022,top:45,height:375},3:{w:709,h:1022,top:410,height:520},4:{w:709,h:890,top:55,height:505}},
 listeningDanny:{1:{w:645,h:922,top:320,height:270},2:{w:645,h:922,top:590,height:270},3:{w:645,h:1010,top:65,height:790},4:{w:645,h:1000,top:90,height:200},5:{w:645,h:1000,top:300,height:480}}
};
function cropEnglishWorksheet(sheetHtml,sheetClass,crop){
 const shift=(crop.top/crop.height*100).toFixed(3),opening='class="'+sheetClass+'"';
 const positioned=sheetHtml.replace(opening,opening+' style="position:absolute;left:0;top:-'+shift+'%;width:100%;max-width:none;margin:0"');
 return '<div class="worksheet-task-crop" style="position:relative;overflow:hidden;width:100%;max-width:'+crop.w+'px;margin:12px auto 18px;aspect-ratio:'+crop.w+'/'+crop.height+';line-height:0">'+positioned+'</div>';
}
function grammarSt1OpenTask(task){
 if(!soloName){soloChooseName();return;}
 const page=task===3?GRAMMAR_ST1_PAGES.page2:GRAMMAR_ST1_PAGES.page1,state=grammarSt1State(task),pageNo=task===3?2:1;
 const css='<style>.grammar-st1-sheet{position:relative;width:100%;max-width:709px;margin:12px auto 18px;line-height:0}.grammar-st1-sheet>img{display:block;width:100%;height:auto}.grammar-st1-answer{position:absolute;box-sizing:border-box;margin:0;padding:2px 5px;height:max(3.1%,22px);min-height:22px;z-index:5;touch-action:manipulation;border:2px solid #31536c;border-radius:5px;background:rgba(255,255,255,.97);color:#172337;text-align:center;font:600 clamp(10px,1.65vw,13px)/1.15 system-ui,sans-serif;outline-offset:1px}.grammar-st1-answer:focus{outline:2px solid #4b83bb;background:#fff}.grammar-st1-answer:disabled{background:rgba(231,247,236,.82)}.grammar-st1-instruction{line-height:1.45}</style>'; const crop=ENGLISH_WORKSHEET_CROPS.grammar1[task],worksheet='<div class="grammar-st1-sheet"><img src="'+page+'" alt="Arbeitsblatt Grammatik Station 1, Aufgabe '+task+'">'+grammarSt1Overlay(task,state)+'</div>',sheetView=cropEnglishWorksheet(worksheet,'grammar-st1-sheet',crop);
 app.innerHTML=card(css+'<h2>📘 Grammatik · Station 1 · Aufgabe '+task+'</h2><p class="muted grammar-st1-instruction">Schreibe jede Antwort in das passende Kästchen. Die Nummerierung entspricht dem Arbeitsblatt; mehrere Kästchen können zu einer Aufgabennummer gehören. Danach kannst du die Antworten prüfen. Falsche Antworten findest du unter „Das muss ich noch lernen“.</p>'+sheetView+'')+card('<div class="solo-actions">'+btn('Antworten prüfen','grammarSt1Check'+task)+btn('Zurück zu Grammatik','englishGrammar1Menu','alt')+'</div>')+card(grammarSt1Feedback(task,state));
}
async function grammarSt1Check(task){
 if(!soloName||!GRAMMAR_ST1_TOTALS[task])return;
 const state=grammarSt1State(task);
 app.querySelectorAll('[data-grammar-st1="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.grammarIndex),next=String(field.value||'');
  if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  if(next!==state.answers[index])state.results[index]=null;
  state.answers[index]=next;
  if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
 });
 if(!state.answers.some(value=>String(value||'').trim())){msg('Schreibe zuerst mindestens eine Antwort.',true);return;}
 try{await ensureFirebaseAuth();}catch(error){msg('Die Antwortkontrolle ist noch nicht bereit. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 if(!state.runId)state.runId='grammarst1_'+soloName+'_'+task+'_'+activityPeriodKeys().dayKey;
 const exercise='english_grammar_station1_task'+task,topic='Grammatik · Station 1 · Aufgabe '+task;let saveFailed=false;
 for(let index=0;index<state.answers.length;index++){
  const submitted=String(state.answers[index]||'').trim();if(!submitted)continue;
  const accepted=GRAMMAR_ST1_ACCEPTED[task][index],correct=accepted.some(answer=>grammarSt1Normalize(answer)===grammarSt1Normalize(submitted));
  const saved=await recordLearningError(soloName,'english',exercise,index,topic,{prompt:GRAMMAR_ST1_PROMPTS[task][index],accepted,submittedAnswer:submitted,runId:state.runId},correct,state.times[index]||Date.now());
  if(!saved)saveFailed=true;state.results[index]=correct;
 }
 grammarSt1Save(task,state);grammarSt1Touch(task,state);grammarSt1OpenTask(task);
 if(saveFailed)msg('Die Antworten wurden angezeigt, aber nicht alle Ergebnisse konnten online gespeichert werden. Bitte Verbindung prüfen.',true);
}


const GRAMMAR_ST2_TOTALS={1:5,2:7,3:14,4:5,5:4,6:3};
const GRAMMAR_ST2_ACCEPTED={
 1:[['eating'],['looking'],['finding'],['meeting'],['playing']],
 2:[["won't stay"],['will go'],["won't be"],['will buy'],["won't take"],['will have'],['will find']],
 3:[['meet'],["we'll ask",'we will ask','will ask'],['does'],["i'll read",'i will read','will read'],['goes'],["i'll have",'i will have','will have'],["we'll eat",'we will eat','will eat'],['is'],["we'll ride",'we will ride','will ride'],['agrees'],['plan'],["we'll see",'we will see','will see'],["don't want",'do not want'],["we'll take",'we will take','will take']],
 4:[
  ['sienna will send postcards to her friends if there is a post office'],
  ["sienna's brothers will go swimming in the river if the water isn't too cold"],
  ['if the town museum is open the family will visit it'],
  ['if there is porridge for breakfast they will try it'],
  ["sienna's parents will wear warm clothes if they get cold"]
 ],
 5:[
  ["if sienna is angry we'll give her sweets","if sienna is angry we will give her sweets"],
  ["if sienna doesn't like the sweets we'll eat them","if sienna doesn't like the sweets we will eat them"],
  ["if we don't have money to buy souvenirs we'll ask mum","if we don't have money to buy souvenirs we will ask mum"],
  ["if mum doesn't give us the money we'll ask dad","if mum doesn't give us the money we will ask dad"]
 ],
 6:[
  ["if it rains at the weekend i'll watch tv"],
  ["if i go to a party on saturday i'll sleep late on sunday"],
  ["i'll be happy if we don't have homework today"]
 ]
};
const GRAMMAR_ST2_PROMPTS={
 1:[
  'Grammar · Station 2 · Task 1 · Ella: _____ (eat) a Scottish breakfast is nice.',
  'Grammar · Station 2 · Task 1 · Charlie and Riley: _____ (look) at the stars at night is really cool.',
  'Grammar · Station 2 · Task 1 · Sienna thinks that _____ (find) insects is fun.',
  'Grammar · Station 2 · Task 1 · William thinks that _____ (meet) people from all over the world is interesting.',
  'Grammar · Station 2 · Task 1 · Charlie and Riley love _____ (play) tricks on Sienna.'
 ],
 2:[
  'Grammar · Station 2 · Task 2 · We _____ at a bed and breakfast because it’s too expensive.',
  'Grammar · Station 2 · Task 2 · If the weather isn’t too bad, we _____ to a campsite.',
  'Grammar · Station 2 · Task 2 · My dad _____ happy because he doesn’t like camping.',
  'Grammar · Station 2 · Task 2 · If we forget something at home, we _____ it at the supermarket.',
  'Grammar · Station 2 · Task 2 · It _____ long until my brothers do silly things and play tricks on me.',
  'Grammar · Station 2 · Task 2 · I think I _____ a lot of time to walk through the woods.',
  'Grammar · Station 2 · Task 2 · Maybe I _____ an insect which I haven’t seen yet.'
 ],
 3:[
  'Grammar · Station 2 · Task 3 · If we _____ (meet) people from Edinburgh…',
  'Grammar · Station 2 · Task 3 · …we’ll ask _____ (ask) them about the castle.',
  'Grammar · Station 2 · Task 3 · If William _____ (do) sport with the kids…',
  'Grammar · Station 2 · Task 3 · …I _____ (read) all day.',
  'Grammar · Station 2 · Task 3 · If William _____ (go) rafting with the boys…',
  'Grammar · Station 2 · Task 3 · …I _____ (have) a girls’ day with Sienna.',
  'Grammar · Station 2 · Task 3 · We _____ (eat) ice cream…',
  'Grammar · Station 2 · Task 3 · …if the weather _____ (be) bad.',
  'Grammar · Station 2 · Task 3 · We _____ (ride) our bikes…',
  'Grammar · Station 2 · Task 3 · …if Ella _____ (agree).',
  'Grammar · Station 2 · Task 3 · If we _____ (plan) our trip well…',
  'Grammar · Station 2 · Task 3 · …we _____ (see) lots of castles.',
  'Grammar · Station 2 · Task 3 · If we _____ (not want) to ride back…',
  'Grammar · Station 2 · Task 3 · …we _____ (take) the bus.'
 ],
 4:[
  'Grammar · Station 2 · Task 4 · Sienna / send / postcards to her friends / if there / be / a post office.',
  'Grammar · Station 2 · Task 4 · Sienna’s brothers / go / swimming in the river / if the water / not be / too cold.',
  'Grammar · Station 2 · Task 4 · If the town museum / be / open, the family / visit / it.',
  'Grammar · Station 2 · Task 4 · If there / be / porridge for breakfast, they / try / it.',
  'Grammar · Station 2 · Task 4 · Sienna’s parents / wear / warm clothes / if they / get / cold.'
 ],
 5:[
  'Grammar · Station 2 · Task 5 · Sienna be angry → give her sweets.',
  'Grammar · Station 2 · Task 5 · Sienna not like the sweets → eat them.',
  'Grammar · Station 2 · Task 5 · Not have money to buy souvenirs → ask Mum.',
  'Grammar · Station 2 · Task 5 · Mum not give us the money → ask Dad.'
 ],
 6:[
  'Grammar · Station 2 · Task 6 · Write your own first conditional sentence.',
  'Grammar · Station 2 · Task 6 · Write your own first conditional sentence.',
  'Grammar · Station 2 · Task 6 · Write your own first conditional sentence.'
 ]
};
const GRAMMAR_ST2_POSITIONS={
 1:[[18,20.6,23],[31,27.3,24],[34,33.5,22],[34,38.4,23],[29,43.7,26]],
 2:[[26,60.2,29],[38,65.6,27],[21,70.3,25],[47,74.8,24],[17,79.2,27],[27,83.9,28],[16,88.6,27]],
 3:[[18,9.8,24],[61,9.8,35],[48,13.6,21],[23,16.8,20],[70,16.8,19],[35,20.0,24],[20,24.1,22],[73,24.1,20],[20,28.8,22],[10,32.4,20],[50,32.4,20],[10,35.9,22],[60,35.9,22],[27,39.0,20]],
 4:[[14,58.0,83],[14,65.3,83],[14,73.4,83],[14,80.7,83],[14,88.4,83]],
 5:[[14,23.0,83],[14,31.4,83],[14,40.0,83],[14,48.7,83]],
 6:[[10,59.2,87],[10,62.8,87],[10,66.8,87]]
};
let grammarSt2SyncTimer=null;
function grammarSt2Key(task){return 'vb2_grammar_station2_'+soloName+'_task'+task;}
function grammarSt2Normalize(value){return String(value||'').normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[,.!?;:]/g,'').replace(/\s+/g,' ');}
function grammarSt2State(task){
 const total=GRAMMAR_ST2_TOTALS[task]||0;
 try{const saved=JSON.parse(localStorage.getItem(grammarSt2Key(task))||'null');if(saved&&Array.isArray(saved.answers))return {answers:Array.from({length:total},(_,i)=>String(saved.answers[i]||'')),times:Array.from({length:total},(_,i)=>Number(saved.times?.[i])||0),results:Array.from({length:total},(_,i)=>typeof saved.results?.[i]==='boolean'?saved.results[i]:null),runId:String(saved.runId||'')};}catch{}
 return {answers:Array(total).fill(''),times:Array(total).fill(0),results:Array(total).fill(null),runId:''};
}
function grammarSt2Save(task,state){try{localStorage.setItem(grammarSt2Key(task),JSON.stringify(state));}catch{}}
function grammarSt2Touch(task,state){
 const exercise='english_grammar_station2_task'+task,now=Date.now(),done=state.answers.filter(value=>String(value||'').trim()).length;
 touchLearningActivity(soloName,exercise,{taskTitle:'Grammatik · Station 2 · Aufgabe '+task,done,total:GRAMMAR_ST2_TOTALS[task],status:'Eingaben live gespeichert',draftAnswers:state.answers,draftUpdatedAt:state.times,draftPrompts:GRAMMAR_ST2_PROMPTS[task]});
}
function grammarSt2Collect(task){
 if(!soloName)return;
 const state=grammarSt2State(task);
 app.querySelectorAll('[data-grammar-st2="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.grammarIndex),next=String(field.value||'');
  if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  if(next!==state.answers[index])state.results[index]=null;
  state.answers[index]=next;
  if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
 });
 grammarSt2Save(task,state);clearTimeout(grammarSt2SyncTimer);
 grammarSt2SyncTimer=setTimeout(()=>{const latest=grammarSt2State(task);if(latest.answers.some(value=>String(value||'').trim()))grammarSt2Touch(task,latest);},500);
}
app.addEventListener('input',e=>{const field=e.target.closest?.('[data-grammar-st2]');if(field)grammarSt2Collect(Number(field.dataset.grammarSt2));});
app.addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-grammar-st2]'))return;const sheet=e.target.closest?.('.grammar-st2-sheet');if(!sheet)return;let nearest=null,best=Infinity;for(const field of sheet.querySelectorAll('[data-grammar-st2]')){const r=field.getBoundingClientRect(),dx=e.clientX<r.left?r.left-e.clientX:e.clientX>r.right?e.clientX-r.right:0,dy=e.clientY<r.top?r.top-e.clientY:e.clientY>r.bottom?e.clientY-r.bottom:0,distance=Math.hypot(dx,dy);if(dx<=18&&dy<=10&&distance<best){nearest=field;best=distance;}}nearest?.focus({preventScroll:true});});
app.addEventListener('click',e=>{if(e.target.closest?.('[data-grammar-st2]'))return;const sheet=e.target.closest?.('.grammar-st2-sheet');if(!sheet)return;let nearest=null,best=Infinity;for(const field of sheet.querySelectorAll('[data-grammar-st2]')){const r=field.getBoundingClientRect(),dx=e.clientX<r.left?r.left-e.clientX:e.clientX>r.right?e.clientX-r.right:0,dy=e.clientY<r.top?r.top-e.clientY:e.clientY>r.bottom?e.clientY-r.bottom:0,distance=Math.hypot(dx,dy);if(dx<=18&&dy<=10&&distance<best){nearest=field;best=distance;}}nearest?.focus({preventScroll:true});});
function grammarSt2Overlay(task,state){
 const pages={1:1,2:1,3:2,4:2,5:3,6:3};
 return GRAMMAR_ST2_POSITIONS[task].map(([left,top,width],index)=>{
  const result=state.results[index],color=result===true?'#15804b':result===false?'#c33232':'#31536c';
  return '<input class="grammar-st2-answer" data-grammar-st2="'+task+'" data-grammar-index="'+index+'" aria-label="'+esc(GRAMMAR_ST2_PROMPTS[task][index])+'" autocomplete="off" autocapitalize="none" spellcheck="false" '+(result===true?'disabled ':'')+'value="'+esc(state.answers[index]||'')+'" style="left:'+left+'%;top:'+top+'%;width:'+width+'%;border-color:'+color+'">';
 }).join('');
}
function grammarSt2Feedback(task,state){
 const checked=state.results.filter(value=>typeof value==='boolean').length;if(!checked)return '';
 const correct=state.results.filter(value=>value===true).length,wrong=state.results.filter(value=>value===false).length;
 return '<p><strong>'+correct+' von '+checked+' geprüften Antworten richtig.</strong></p>'+(wrong?'<p class="error">'+wrong+' Antwort'+(wrong===1?' ist':'en sind')+' falsch. Du findest sie unter „Das muss ich noch lernen“.</p>':'<p class="good">✅ Alle bisher geprüften Antworten sind richtig.</p>');
}
function grammarSt2Menu(){
 if(!soloName){soloChooseName();return;}
 const titles={1:'Gerund (Verb + -ing)',2:'Family holiday · will / won’t',3:'If-sentences · verb forms',4:'Sätze über den Familienurlaub',5:'If-sentences bilden',6:'Eigene If-Sätze schreiben'};
 app.innerHTML=card('<h2>📘 Grammatik · Station 2</h2><p>Fülle die Originalseiten in den Kästchen aus. Die Nummerierung entspricht dem Arbeitsblatt; unter einer Aufgabennummer können mehrere Kästchen stehen. Die blauen Lösungseinträge sind ausgeblendet.</p>'+[1,2,3,4,5,6].map(task=>{const state=grammarSt2State(task),filled=state.answers.filter(value=>String(value||'').trim()).length;return '<div class="player"><strong>Aufgabe '+task+' · '+esc(titles[task])+'</strong><p class="muted">'+filled+' von '+GRAMMAR_ST2_TOTALS[task]+' Antworten eingetragen</p>'+btn('Aufgabe '+task,'grammarSt2Task'+task)+'</div>';}).join(''))+card(btn('Zurück zu Englisch','soloHome','alt'));
}
function grammarSt2OpenTask(task){
 if(!soloName){soloChooseName();return;}
 const pageNo=task<=2?1:task<=4?2:3,page=GRAMMAR_ST2_PAGES['page'+pageNo],state=grammarSt2State(task);
 const css='<style>.grammar-st2-sheet{position:relative;width:100%;max-width:667px;margin:12px auto 18px;line-height:0}.grammar-st2-sheet>img{display:block;width:100%;height:auto}.grammar-st2-answer{position:absolute;box-sizing:border-box;margin:0;padding:2px 5px;height:max(3.1%,22px);min-height:22px;min-width:25px;z-index:5;touch-action:manipulation;border:2px solid #31536c;border-radius:5px;background:rgba(255,255,255,.97);color:#172337;text-align:center;font:600 clamp(9px,1.45vw,12px)/1.15 system-ui,sans-serif;outline-offset:1px}.grammar-st2-answer:focus{outline:2px solid #4b83bb;background:#fff}.grammar-st2-answer:disabled{background:rgba(231,247,236,.98)}.grammar-st2-instruction{line-height:1.45}</style>'; const crop=ENGLISH_WORKSHEET_CROPS.grammar2[task],worksheet='<div class="grammar-st2-sheet"><img src="'+page+'" alt="Arbeitsblatt Grammatik Station 2, Aufgabe '+task+'">'+grammarSt2Overlay(task,state)+'</div>',sheetView=cropEnglishWorksheet(worksheet,'grammar-st2-sheet',crop);
 app.innerHTML=card(css+'<h2>📘 Grammatik · Station 2 · Aufgabe '+task+'</h2><p class="muted grammar-st2-instruction">Schreibe jede Antwort in das passende Kästchen. Die Nummerierung entspricht dem Arbeitsblatt; mehrere Kästchen können zu einer Aufgabennummer gehören. Danach kannst du die Antworten prüfen. Falsche Antworten findest du unter „Das muss ich noch lernen“.</p>'+sheetView+'')+card('<div class="solo-actions">'+btn('Antworten prüfen','grammarSt2Check'+task)+btn('Zurück zu Grammatik · Station 2','englishGrammar2Menu','alt')+'</div>')+card(grammarSt2Feedback(task,state));
}
function grammarSt2FreeOk(value){
 const text=grammarSt2Normalize(value),words=text.split(/\s+/).filter(Boolean);
 return words.length>=6&&/\bif\b/.test(text)&&/\b(i'll|we'll|he'll|she'll|they'll|it'll|will)\b/.test(text);
}
async function grammarSt2Check(task){
 if(!soloName||!GRAMMAR_ST2_TOTALS[task])return;
 const state=grammarSt2State(task);
 app.querySelectorAll('[data-grammar-st2="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.grammarIndex),next=String(field.value||'');
  if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  if(next!==state.answers[index])state.results[index]=null;
  state.answers[index]=next;
  if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
 });
 const present=state.answers.filter(value=>String(value||'').trim()).length;
 if(!present){msg('Schreibe zuerst mindestens eine Antwort.',true);return;}
 if(task===6&&present<3){msg('Schreibe alle drei Sätze, bevor du sie prüfst.',true);return;}
 try{await ensureFirebaseAuth();}catch(error){msg('Die Antwortkontrolle ist noch nicht bereit. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 if(!state.runId)state.runId='grammarst2_'+soloName+'_'+task+'_'+activityPeriodKeys().dayKey;
 const exercise='english_grammar_station2_task'+task,topic='Grammatik · Station 2 · Aufgabe '+task;let saveFailed=false;
 for(let index=0;index<state.answers.length;index++){
  const submitted=String(state.answers[index]||'').trim();if(!submitted)continue;
  const accepted=GRAMMAR_ST2_ACCEPTED[task][index];
  const correct=task===6?grammarSt2FreeOk(submitted):accepted.some(answer=>grammarSt2Normalize(answer)===grammarSt2Normalize(submitted));
  const saved=await recordLearningError(soloName,'english',exercise,index,topic,{prompt:GRAMMAR_ST2_PROMPTS[task][index],accepted,submittedAnswer:submitted,runId:state.runId},correct,state.times[index]||Date.now());
  if(!saved)saveFailed=true;state.results[index]=correct;
 }
 grammarSt2Save(task,state);grammarSt2Touch(task,state);grammarSt2OpenTask(task);
 if(saveFailed)msg('Die Antworten wurden angezeigt, aber nicht alle Ergebnisse konnten online gespeichert werden. Bitte Verbindung prüfen.',true);
}

const BLACK_DINNER_ACCEPTED={
 1:[['wrong'],['right'],['right'],['wrong'],['right'],['right'],['wrong']],
 2:[["it's a surprise","a surprise","surprise"],['nobody hurts their guests','nobody hurts guests'],['at edinburgh castle','edinburgh castle'],['they are young people','young people'],['talking and playing with them is fun','they are his first friends','his first friends'],['a soldier holds him','a soldier is holding him']],
 3:[['william douglas'],['sir william crichton'],['king james ii'],['william douglas'],['sir william crichton']],
 4:[['century'],['terrible'],['proud'],['decided'],['enemies']]
};
const BLACK_DINNER_PROMPTS={
 1:['James II was eight years old when he became king.','The legend of the Black Dinner is over 500 years old.','William is David’s older brother.','James II and William have been friends for a long time.','David is nervous before their trip to Edinburgh Castle.','William likes the food.','The boys don’t know what the black bull’s head means.'],
 2:['What does William think of the invitation?','William tells his brother about the guest rule. What does the rule say?','Where is the Black Dinner?','Why does King James II like his guests? Give 2 examples.','Why does King James II like his guests? Give another example.','Why can’t the King help his new friends?'],
 3:['Who came from a very rich family?','Who thought the Douglas family was too powerful?','Who didn’t have any friends before?','Who was a guest at Edinburgh Castle?','Who really wrote the invitation?'],
 4:['The Douglas brothers lived in the fifteenth _____.','The Black Dinner is a legend in which a _____ thing happens.','After the dinner James II wasn’t _____ to be king any more.','Sir William Crichton _____ everything for the King.','The Douglas family were his _____.']
};
const BLACK_DINNER_COUNTS={1:7,2:6,3:5,4:5};
const blackDinnerKey=task=>`vb2_reading_black_dinner_${soloName}_task${task}`;
function blackDinnerState(task){try{const s=JSON.parse(localStorage.getItem(blackDinnerKey(task))||'null');return s&&Array.isArray(s.answers)?s:{answers:Array(BLACK_DINNER_COUNTS[task]).fill(''),results:Array(BLACK_DINNER_COUNTS[task]).fill(null),times:Array(BLACK_DINNER_COUNTS[task]).fill(0),runId:''};}catch{return {answers:Array(BLACK_DINNER_COUNTS[task]).fill(''),results:Array(BLACK_DINNER_COUNTS[task]).fill(null),times:Array(BLACK_DINNER_COUNTS[task]).fill(0),runId:''};}}
function blackDinnerSave(task,s){if(!soloName)return;try{localStorage.setItem(blackDinnerKey(task),JSON.stringify(s));}catch{}}
function blackDinnerMenu(){
 if(!soloName){soloChooseName();return;}
 app.innerHTML=card('<h2>📖 Reading · The Black Dinner</h2><p>Lies zuerst die drei Originalseiten. Danach bearbeitest du die Aufgaben einzeln. Die blauen Lösungen sind ausgeblendet.</p>'+btn('📚 Lesetext öffnen','blackDinnerStory')+[1,2,3,4].map(task=>{const s=blackDinnerState(task),filled=s.answers.filter(v=>String(v||'').trim()).length;const labels={1:'Right or wrong?',2:'Answer the questions',3:'Who is it?',4:'Find the right word'};return '<div class="player"><strong>Aufgabe '+task+' · '+labels[task]+'</strong><p class="muted">'+filled+' von '+BLACK_DINNER_COUNTS[task]+' Antworten eingetragen</p>'+btn('Aufgabe '+task,'blackDinnerTask'+task)+'</div>';}).join(''))+card(btn('Zurück zu Englisch','soloHome','alt'));
}
function blackDinnerStory(){
 if(!soloName){soloChooseName();return;}
 app.innerHTML=card('<h2>📖 The Black Dinner · Lesetext</h2><p class="muted">Lies die Seiten der Reihe nach. Danach kannst du die vier Aufgaben bearbeiten.</p>'+[1,2,3].map(n=>'<img src="'+BLACK_DINNER_PAGES['page'+n]+'" alt="The Black Dinner, Lesetext Seite '+n+'" style="display:block;width:100%;height:auto;margin:14px auto;border-radius:8px;background:#fff">').join(''))+card(btn('Zu den Aufgaben','blackDinnerMenu')+btn('Zur Englisch-Auswahl','soloHome','alt'));
}
function blackDinnerNormalize(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘']/g,"'").replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');}
function blackDinnerOverlay(task,s){
 const page=BLACK_DINNER_PAGES['task'+task],answers=s.answers||[];
 if(task===1){
  const ys=[188,214,239,264,290,315,341],xs=[410,461];
  return ys.map((top,i)=>xs.map((left,j)=>{const value=j===0?'right':'wrong',selected=answers[i]===value,good=s.results?.[i],color=good===true?'#15804b':good===false?'#c33232':'#17304a';return '<button type="button" class="black-dinner-choice" data-black-choice="'+i+'" data-value="'+value+'" aria-label="Satz '+(i+1)+': '+value+'" style="left:'+((left/652)*100)+'%;top:'+((top/360)*100)+'%;color:'+color+'">'+(selected?'✓':'')+'</button>';}).join('')).join('');
 }
 if(task===2)return '';
 const lines={
 2:[[70,101,520],[70,167,520],[70,235,520],[70,296,520],[70,330,520],[70,397,250]],
 3:[[72,150,205],[72,189,205],[72,228,205],[72,267,205],[72,299,205]],
 4:[[430,48,115],[292,87,150],[330,126,150],[185,166,120],[345,204,180]]
 }[task];
 const heights={2:565,3:345,4:255}[task];
 return lines.map(([left,top,width],i)=>{const value=String(answers[i]||''),result=s.results?.[i],color=result===true?'#15804b':result===false?'#c33232':'#31536c';return '<input class="black-dinner-answer" data-black-answer="'+i+'" data-black-task="'+task+'" aria-label="'+esc(BLACK_DINNER_PROMPTS[task][i])+'" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+esc(value)+'" style="left:'+((left/652)*100)+'%;top:'+((top/heights)*100)+'%;width:'+((width/652)*100)+'%;border-color:'+color+'">';}).join('');
}
function blackDinnerTask2Fields(s){
 const values=s.answers||[];
 const input=(i,label)=>'<input class="black-dinner-form-answer" data-black-answer="'+i+'" data-black-task="2" aria-label="'+esc(label)+'" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+esc(values[i]||'')+'" style="border-color:'+(s.results?.[i]===true?'#15804b':s.results?.[i]===false?'#c33232':'#31536c')+'">';
 return '<div class="black-dinner-question-list"><h3>Aufgabe 2 · Fragen</h3>'+
 '<div class="black-dinner-question"><strong>1.</strong> '+esc(BLACK_DINNER_PROMPTS[2][0])+input(0,BLACK_DINNER_PROMPTS[2][0])+'</div>'+
 '<div class="black-dinner-question"><strong>2.</strong> '+esc(BLACK_DINNER_PROMPTS[2][1])+input(1,BLACK_DINNER_PROMPTS[2][1])+'</div>'+
 '<div class="black-dinner-question"><strong>3.</strong> '+esc(BLACK_DINNER_PROMPTS[2][2])+input(2,BLACK_DINNER_PROMPTS[2][2])+'</div>'+
 '<div class="black-dinner-question"><strong>4.</strong> '+esc(BLACK_DINNER_PROMPTS[2][3])+'<div class="black-dinner-example">Beispiel 1 '+input(3,'Beispiel 1')+'</div><div class="black-dinner-example">Beispiel 2 '+input(4,'Beispiel 2')+'</div></div>'+
 '<div class="black-dinner-question"><strong>5.</strong> '+esc(BLACK_DINNER_PROMPTS[2][5])+input(5,BLACK_DINNER_PROMPTS[2][5])+'</div></div>';
}
function blackDinnerRenderTask(task){
 const s=blackDinnerState(task),img=BLACK_DINNER_PAGES['task'+task],h={1:360,2:565,3:345,4:255}[task];
 const prompt=task===1?'Tippe in jeder Zeile das Kästchen „right“ oder „wrong“ an.': 'Trage jede Antwort in das passende Kästchen ein. Danach kannst du deine Antworten prüfen.';
 const feedback=s.results.some(x=>typeof x==='boolean')?'<p><strong>'+s.results.filter(x=>x===true).length+' von '+s.results.filter(x=>typeof x==='boolean').length+' Antworten richtig.</strong></p>'+(s.results.some(x=>x===false)?'<p class="error">Falsche Antworten findest du unter „Das muss ich noch lernen“.</p>':'<p class="good">✅ Alle eingetragenen Antworten sind richtig.</p>'):'';
 app.innerHTML=card('<style>.black-dinner-sheet{position:relative;width:100%;max-width:652px;margin:12px auto 18px;line-height:0;background:#fff}.black-dinner-sheet>img{display:block;width:100%;height:auto}.black-dinner-answer,.black-dinner-form-answer{box-sizing:border-box;margin:0;padding:5px 8px;height:42px;min-height:42px;touch-action:manipulation;border:2px solid #31536c;border-radius:7px;background:#fff;color:#172337;text-align:left;font:600 15px/1.2 system-ui,sans-serif}.black-dinner-answer{position:absolute;height:max(4.1%,23px);min-height:23px;z-index:5;padding:2px 5px;font:600 clamp(10px,1.8vw,14px)/1.15 system-ui,sans-serif}.black-dinner-answer:focus{outline:2px solid #4b83bb;background:#fff}.black-dinner-question-list{line-height:1.45;margin-top:16px}.black-dinner-question{margin:12px 0 18px;line-height:1.5}.black-dinner-form-answer{display:block;width:100%;margin-top:7px}.black-dinner-example{margin:8px 0}.black-dinner-choice{position:absolute;box-sizing:border-box;margin:0;padding:0;height:max(5.5%,17px);min-height:17px;width:max(4%,18px);min-width:18px;z-index:6;border:1.5px solid #151515;border-radius:2px;background:rgba(255,255,255,.94);color:#1486a2;text-align:center;font:800 14px/1 system-ui,sans-serif;outline-offset:1px}.black-dinner-choice:focus{outline:2px solid #4b83bb}.black-dinner-instruction{line-height:1.45}</style><h2>📖 The Black Dinner · Aufgabe '+task+'</h2><p class="muted black-dinner-instruction">'+prompt+' Die Nummerierung entspricht dem Arbeitsblatt. Falsche Antworten kommen in „Das muss ich noch lernen“.</p><div class="black-dinner-sheet" style="aspect-ratio:652/'+h+'"><img src="'+img+'" alt="The Black Dinner, Aufgabe '+task+'">'+blackDinnerOverlay(task,s)+'</div>'+(task===2?blackDinnerTask2Fields(s):'')+feedback)+card('<div class="solo-actions">'+btn('Antworten prüfen','blackDinnerCheck'+task)+btn('Zurück zu Reading','blackDinnerMenu','alt')+'</div>');
}
function blackDinnerOpenTask(task){if(!soloName){soloChooseName();return;}blackDinnerRenderTask(task);}
async function blackDinnerCheck(task){
 if(!soloName||!BLACK_DINNER_COUNTS[task])return;
 const s=blackDinnerState(task);
 
 app.querySelectorAll('[data-black-answer]').forEach(el=>{const i=Number(el.dataset.blackAnswer),next=String(el.value||'');if(next!==s.answers[i])s.results[i]=null;s.answers[i]=next;if(next.trim()&&!s.times[i])s.times[i]=Date.now();});
 if(!s.answers.some(v=>String(v||'').trim())){msg('Fülle zuerst mindestens ein Antwortfeld aus.',true);return;}
 if(s.answers.some(v=>!String(v||'').trim())){msg('Bitte fülle alle Antwortfelder dieser Aufgabe aus.',true);return;}
 try{await ensureFirebaseAuth();}catch(error){msg('Die Antwortkontrolle ist gerade nicht bereit. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 if(!s.runId)s.runId='blackdinner_'+soloName+'_'+task+'_'+activityPeriodKeys().dayKey;
 const exercise='english_reading_black_dinner_task'+task,topic='Reading · The Black Dinner · Aufgabe '+task;let saveFailed=false;
 for(let i=0;i<s.answers.length;i++){
  const submitted=String(s.answers[i]||'').trim(),accepted=BLACK_DINNER_ACCEPTED[task][i],correct=accepted.some(answer=>blackDinnerNormalize(answer)===blackDinnerNormalize(submitted));
  const saved=await recordLearningError(soloName,'english',exercise,i,topic,{prompt:BLACK_DINNER_PROMPTS[task][i],accepted,submittedAnswer:submitted,runId:s.runId},correct,s.times[i]||Date.now());
  if(!saved)saveFailed=true;s.results[i]=correct;
 }
 blackDinnerSave(task,s);touchLearningActivity(soloName,exercise,{done:s.answers.length,total:s.answers.length,status:'Antworten geprüft'});blackDinnerRenderTask(task);
 if(saveFailed)msg('Die Antworten wurden angezeigt, aber nicht alle Ergebnisse konnten online gespeichert werden. Bitte Verbindung prüfen.',true);
}
app.addEventListener('input',e=>{const el=e.target.closest?.('[data-black-answer]');if(!el)return;const task=Number(el.closest('.black-dinner-sheet')?.querySelector('img')?.alt.match(/Aufgabe (\d+)/)?.[1]);if(!task)return;const s=blackDinnerState(task),i=Number(el.dataset.blackAnswer);s.answers[i]=el.value;s.results[i]=null;if(el.value.trim()){if(!s.times[i])s.times[i]=Date.now();touchLearningActivity(soloName,'english_reading_black_dinner_task'+task,{done:s.answers.filter(v=>String(v||'').trim()).length,total:BLACK_DINNER_COUNTS[task],status:'Antworten werden bearbeitet'});}blackDinnerSave(task,s);});
app.addEventListener('click',e=>{const el=e.target.closest?.('[data-black-choice]');if(!el)return;const task=1,s=blackDinnerState(task),i=Number(el.dataset.blackChoice);s.answers[i]=el.dataset.value;s.results[i]=null;if(!s.times[i])s.times[i]=Date.now();blackDinnerSave(task,s);touchLearningActivity(soloName,'english_reading_black_dinner_task1',{done:s.answers.filter(Boolean).length,total:7,status:'Antworten werden bearbeitet'});blackDinnerRenderTask(task);});

const WRITING_ST1_TASKS=[
 {id:1,title:'Sir Arthur Conan Doyle · E-Mail',prompt:'Schreibe eine E-Mail an Dave über Sir Arthur Conan Doyle und euer Schulprojekt. Nutze die Notizen und schreibe eine passende Anrede und einen Abschluss. Du darfst die Informationen frei und mit eigenen Worten formulieren.',image:'write1-notes',checklist:['Ich habe eine passende Anrede und einen Abschluss.','Ich erwähne wichtige Angaben zu Geburt, Herkunft oder Lebensende.','Ich schreibe etwas über Schule und seine Schreiberei.','Ich erkläre, dass er als Arzt arbeitete.','Ich erwähne Sherlock Holmes und seine Bedeutung.','Ich nenne seine Bücher, Abenteuer oder dass sie noch beliebt sind.','Ich erwähne seine Hobbys Fußball und Cricket.']},
 {id:2,title:'What would you like to invent?',prompt:'Schreibe einen kurzen Text von ungefähr 50 Wörtern über eine Erfindung, die du gern machen würdest. Beschreibe, was man damit machen kann, nenne mindestens drei Details, die Materialien und einen Grund, warum alle die Erfindung brauchen.',image:'write2-prompt',checklist:['Ich erkläre, was meine Erfindung kann.','Ich nenne mindestens drei passende Details oder Funktionen.','Ich schreibe, aus welchen Materialien sie besteht.','Ich begründe, warum alle diese Erfindung brauchen.','Mein Text hat ungefähr 50 Wörter.']}
];
const writingSt1Key=()=>`vb2_writing_st1_${soloName}`;
function writingSt1Load(){try{const s=JSON.parse(localStorage.getItem(writingSt1Key())||'null');return s&&typeof s==='object'?s:{texts:{},checks:{},complete:{}};}catch{return {texts:{},checks:{},complete:{}};}}
function writingSt1Save(s){if(!soloName)return;try{localStorage.setItem(writingSt1Key(),JSON.stringify(s));}catch{}void writingSt1Sync(s);}
async function writingSt1Sync(s=writingSt1Load()){
 if(!db||!uid||!soloName)return;const done=WRITING_ST1_TASKS.filter(t=>s.complete?.[t.id]).length,started=WRITING_ST1_TASKS.filter(t=>String(s.texts?.[t.id]||'').trim()).length,now=Date.now();
 const drafts=Object.fromEntries(WRITING_ST1_TASKS.map(t=>[String(t.id),{text:s.texts?.[t.id]||'',checks:s.checks?.[t.id]||[],started:!!String(s.texts?.[t.id]||'').trim(),complete:!!s.complete?.[t.id]}]));
 try{await set(ref(db,'soloProgress/'+uid+'/'+soloName+'/writingStation1'),{done,started,total:WRITING_ST1_TASKS.length,drafts,taskTitle:'Writing · Station 1',updatedAt:now,timestamp:now});instantSyncOk();}catch(e){instantSyncError('Writing konnte gerade nicht live übertragen werden: '+e.message);}
}
function writingSt1Menu(){
 if(!soloName){soloChooseName();return;}const s=writingSt1Load();
 app.innerHTML=card('<h2>✍️ Writing · Station 1</h2><p>Schreibe deine eigenen Texte. Es gibt viele richtige Möglichkeiten: Entscheidend ist, dass deine Antwort die gefragten Inhalte sinngemäß wiedergibt. Der genaue Wortlaut der Musterlösung ist nicht nötig.</p>'+WRITING_ST1_TASKS.map(t=>'<div class="solo-game"><h3>Aufgabe '+t.id+' · '+esc(t.title)+(s.complete?.[t.id]?' ✅':'')+'</h3><p>'+esc(t.prompt)+'</p><p class="muted">'+(String(s.texts?.[t.id]||'').trim()?'Entwurf gespeichert':'Noch nicht begonnen')+'</p>'+btn(s.complete?.[t.id]?'Weiter bearbeiten':'Aufgabe '+t.id,'writingSt1Task'+t.id)+'</div>').join(''))+card(btn('Zur Englisch-Auswahl','soloHome','alt'));
}
function writingSt1Render(task){
 const t=WRITING_ST1_TASKS.find(x=>x.id===task);if(!t){writingSt1Menu();return;}const s=writingSt1Load(),value=String(s.texts?.[task]||''),checks=s.checks?.[task]||[],words=value.trim()?value.trim().split(/\s+/).length:0;
 const body='<h2>✍️ Writing · Station 1 · Aufgabe '+task+'</h2><p><strong>'+esc(t.title)+'</strong></p><p>'+esc(t.prompt)+'</p><p class="muted">Schreibe mit eigenen Worten. Deine Antwort wird nach dem Inhalt beurteilt, nicht danach, ob sie genau wie ein vorgegebener Satz klingt.</p><img src="'+WRITING_ST1_IMAGES[t.image]+'" alt="Arbeitsblatt Writing Station 1, Aufgabe '+task+'" style="display:block;width:100%;height:auto;margin:14px auto;border-radius:8px;background:#fff"><label><strong>Dein Text</strong><textarea data-writing-st1-text="'+task+'" rows="10" maxlength="5000" placeholder="Schreibe deinen eigenen Text hier …" style="display:block;width:100%;min-height:230px;padding:12px;border:2px solid #496885;border-radius:10px;background:#fff;color:#172337;font:inherit;margin-top:8px">'+esc(value)+'</textarea></label><p class="muted">'+words+' Wörter · wird automatisch gespeichert</p><div class="solo-game"><h3>Inhalt prüfen</h3><p>Markiere jeden Punkt, den du in deinem Text sinngemäß abgedeckt hast. Deine Formulierungen müssen nicht mit einem Mustertext übereinstimmen.</p>'+t.checklist.map((item,i)=>'<label style="display:flex;gap:10px;align-items:flex-start;margin:12px 0"><input type="checkbox" data-writing-st1-check="'+task+'" data-check-index="'+i+'" '+(checks[i]?'checked':'')+' style="width:auto;min-width:22px;min-height:22px;margin-top:2px"><span>'+esc(item)+'</span></label>').join('')+'</div><p class="muted">'+(s.complete?.[task]?'✅ Selbst geprüft':'')+'</p>';
 app.innerHTML=card(body)+card(btn(s.complete?.[task]?'Prüfung wieder öffnen':'Ich habe den Inhalt geprüft','writingSt1Complete'+task))+card(btn('Zur Writing-Übersicht','writingSt1Menu','alt'));
}
function writingSt1Toggle(task){
 const t=WRITING_ST1_TASKS.find(x=>x.id===task);if(!t)return;const s=writingSt1Load(),text=String(s.texts?.[task]||'').trim(),checks=s.checks?.[task]||[];
 if(s.complete?.[task])delete s.complete[task];else{if(!text){msg('Schreibe zuerst deinen Text.',true);return;}if(checks.filter(Boolean).length<t.checklist.length){msg('Prüfe alle Inhaltspunkte und hake sie an, wenn du sie sinngemäß berücksichtigt hast.',true);return;}s.complete=s.complete||{};s.complete[task]=true;}
 writingSt1Save(s);touchLearningActivity(soloName,'english_writing_st1_task'+task,{taskTitle:t.title,started:true,finished:!!s.complete?.[task],status:s.complete?.[task]?'Inhalt selbst geprüft':'Wird bearbeitet',draftAnswers:[s.texts?.[task]||''],draftUpdatedAt:[Date.now()],draftPrompts:['Eigener Writing-Text']});writingSt1Render(task);
}
app.addEventListener('input',e=>{const el=e.target.closest?.('[data-writing-st1-text]');if(!el||!soloName||!learningTimeIsOpen())return;const task=Number(el.dataset.writingSt1Text),s=writingSt1Load();s.texts=s.texts||{};s.texts[task]=el.value;if(s.complete?.[task])delete s.complete[task];writingSt1Save(s);touchLearningActivity(soloName,'english_writing_st1_task'+task,{taskTitle:WRITING_ST1_TASKS[task-1]?.title,started:!!el.value.trim(),finished:false,status:'Entwurf automatisch gespeichert',draftAnswers:[el.value],draftUpdatedAt:[Date.now()],draftPrompts:['Eigener Writing-Text']});const count=el.parentElement?.nextElementSibling;if(count)count.textContent=(el.value.trim()?el.value.trim().split(/\s+/).length:0)+' Wörter · wird automatisch gespeichert';});
app.addEventListener('change',e=>{const el=e.target.closest?.('[data-writing-st1-check]');if(!el||!soloName||!learningTimeIsOpen())return;const task=Number(el.dataset.writingSt1Check),index=Number(el.dataset.checkIndex),s=writingSt1Load();s.checks=s.checks||{};s.checks[task]=s.checks[task]||[];s.checks[task][index]=el.checked;if(s.complete?.[task])delete s.complete[task];writingSt1Save(s);});

function soloHome(){
 grammarCollect();stopSoloHeartbeat();if(!soloName){soloChooseName();return;}solo=null;
 app.innerHTML=card('<h2>🇬🇧 Englisch · '+esc(soloName)+'</h2><p>Wähle eine Übung. Deine Eingaben werden im Lernbereich erfasst.</p><div class="name-actions">'+
  btn('📗 Vokabeln 1 · Station 1','englishVocab1Menu','english-vocab-action')+
  btn('📗 Vokabeln 2 · Station 2','englishVocabMenu','english-vocab-action')+
  btn('📘 Grammatik · Station 1','englishGrammar1Menu','english-grammar-action')+
  btn('📘 Grammatik · Station 2','englishGrammar2Menu','english-grammar-action')+
  btn('🎧 Listening · Danny MacAskill','listeningDannyMenu','english-vocab-action')+
  btn('🎧 Listening · Activity weekend','englishListeningMenu','english-vocab-action')+
  btn('✍️ Writing · Station 1','writingSt1Menu','english-writing-action')+
  btn('✍️ Writing · Unit 2','writingMenu','english-writing-action')+
  btn('📖 Reading · The Black Dinner','blackDinnerMenu','english-reading-action')+
  btn('📖 Reading · Cardiff Castle','readingLearn','english-reading-action')+
  btn('🔁 Das muss ich noch lernen','reviewEnglishChild','alt')+
 '</div>')+card('<div class="solo-actions">'+btn('Anderen Namen wählen','soloChangeName','alt')+btn('Zurück','home','alt')+'</div>');
}
const VOCAB_ST1_PROMPTS={
 1:[
  'Task 1 · The Scottish inventors were _____ inventors from Scotland.',
  'Task 1 · Bell’s famous _____ was the telephone.',
  'Task 1 · Dunlop _____ the tyre with air in it.',
  'Task 1 · Charles Macintosh was _____ in Glasgow in 1766.',
  'Task 1 · The weather in Scotland can be very _____.',
  'Task 1 · Raincoats helped people _____ themselves from rain.',
  'Task 1 · Charles Macintosh wanted to _____ something.',
  'Task 1 · The coat material was a kind of _____.'
 ],
 2:[
  'Task 2 · What material are the rubber bands made of?',
  'Task 2 · What material is the cup made of?',
  'Task 2 · What material is the T-shirt made of?',
  'Task 2 · What material are the books made of?',
  'Task 2 · What material are the bricks made of?'
 ],
 3:[
  'Task 3 · Invention for reading when it is dark.',
  'Task 3 · Invention for carrying holiday things.',
  'Task 3 · Invention that replaced many horses.',
  'Task 3 · Invention for using a car when it rains.',
  'Task 3 · Invention that makes clean electricity.'
 ],
 4:[
  'Task 4 · Shoe boxes are made of _____.',
  'Task 4 · Cups and plates are often made of _____.',
  'Task 4 · A _____ made of rubber goes around each wheel.',
  'Task 4 · Water that has become _____ is called ice.',
  'Task 4 · People and animals need _____ to breathe.',
  'Task 4 · A _____ is a small bike with three wheels.',
  'Task 4 · People who are _____ can’t hear.',
  'Task 4 · Most modern houses are _____ stone.'
 ]
};
const VOCAB_ST1_ACCEPTED={
 1:[['successful'],['invention'],['invented'],['born'],['wet'],['protect'],['change'],['rubber']],
 2:[['rubber'],['plastic'],['cotton'],['paper'],['wood']],
 3:[['light bulb'],['suitcase','trolley suitcase'],['steam engine'],['windscreen wiper','windscreen wipers','windshield wiper','windshield wipers'],['wind turbine','turbine']],
 4:[['cardboard'],['china'],['tyre','tire'],['solid'],['air'],['tricycle'],['deaf'],['made of']]
};
function vocabSt1Normalize(value){return String(value||'').normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?,;:]+$/g,'').replace(/\s+/g,' ');}
const VOCAB_ST1_INPUT_POSITIONS={
 1:[[54,29.1,29],[26.8,34.9,16],[60.6,34.9,22.5],[30.9,40.5,21],[42.3,45.3,21],[49.4,51.3,22],[42.3,58.5,20],[39.5,72.5,21]],
 2:[[38.2,23,24.2],[66.4,23,21.5],[12,37.7,24],[38,37.7,23.8],[67.3,37.7,21.5]],
 3:[[66.5,46.5,21.5],[66.5,50,21.5],[66.5,53.5,21.5],[66.5,57,21.5],[66.5,60.2,21.5]],
 4:[[23,17.8,31],[42,21.6,25],[28,25.6,24],[45,32.1,23],[42,36.3,24],[31,40.4,23],[47,44.6,24],[35,48.5,23]]
};
const VOCAB_ST1_TOTALS={1:8,2:5,3:5,4:8};
let vocabSt1SyncTimer=null;
function vocabSt1Key(task){return 'vb2_vocab_station1_'+soloName+'_task'+task;}
function vocabSt1State(task){
 const total=VOCAB_ST1_TOTALS[task]||0;
 try{
  const saved=JSON.parse(localStorage.getItem(vocabSt1Key(task))||'null');
  if(saved&&Array.isArray(saved.answers))return {
   answers:Array.from({length:total},(_,i)=>String(saved.answers[i]||'')),
   times:Array.from({length:total},(_,i)=>Number(saved.times?.[i])||0),
   results:Array.from({length:total},(_,i)=>typeof saved.results?.[i]==='boolean'?saved.results[i]:null),
   runId:String(saved.runId||'')
  };
 }catch{}
 return {answers:Array(total).fill(''),times:Array(total).fill(0),results:Array(total).fill(null),runId:''};
}
function vocabSt1Save(task,state){try{localStorage.setItem(vocabSt1Key(task),JSON.stringify(state));}catch{}}
function vocabSt1Touch(task,state){
 const activity='english_vocab_station1_task'+task,now=Date.now(),done=state.answers.filter(value=>String(value||'').trim()).length;
 state.times=state.answers.map((value,index)=>String(value||'').trim()?(Number(state.times[index])||now):0);
 touchLearningActivity(soloName,activity,{taskTitle:'Vokabeln 1 · Station 1 · Aufgabe '+task,done,total:VOCAB_ST1_TOTALS[task],status:'Eingaben live gespeichert',draftAnswers:state.answers,draftUpdatedAt:state.times,draftPrompts:VOCAB_ST1_PROMPTS[task]});
}
function vocabSt1Collect(task){
 if(!soloName)return;
 const state=vocabSt1State(task);
 app.querySelectorAll('[data-vocab-st1="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.vocabIndex);
  if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  const next=String(field.value||'');
  if(next!==state.answers[index])state.results[index]=null;
  if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
  state.answers[index]=next;
 });
 vocabSt1Save(task,state);
 clearTimeout(vocabSt1SyncTimer);
 vocabSt1SyncTimer=setTimeout(()=>{const latest=vocabSt1State(task);if(latest.answers.some(value=>String(value||'').trim()))vocabSt1Touch(task,latest);},500);
}
function vocabSt1Overlay(task,state){
 return (VOCAB_ST1_INPUT_POSITIONS[task]||[]).map(([left,top,width],index)=>{
  const result=state.results[index],color=result===true?'#15804b':result===false?'#c33232':'#31536c';
  return '<input class="vocab-st1-answer" data-vocab-st1="'+task+'" data-vocab-index="'+index+'" aria-label="'+esc(VOCAB_ST1_PROMPTS[task][index])+'" autocomplete="off" autocapitalize="none" spellcheck="false" '+(result===true?'disabled ':'')+'value="'+esc(state.answers[index]||'')+'" style="left:'+left+'%;top:'+top+'%;width:'+width+'%;border-color:'+color+'">';
 }).join('');
}
function vocabSt1OpenTask(task){
 if(!soloName){soloChooseName();return;}
 const page=task===1?VOCAB_STATION1_PAGES.page1:task===4?VOCAB_STATION1_PAGES.page3:VOCAB_STATION1_PAGES.page2,state=vocabSt1State(task);
 const css='<style>.vocab-st1-sheet{position:relative;width:100%;max-width:709px;margin:12px auto 18px;line-height:0}.vocab-st1-sheet>img{display:block;width:100%;height:auto}.vocab-st1-answer{position:absolute;box-sizing:border-box;margin:0;padding:2px 5px;height:max(3.1%,22px);min-height:22px;z-index:5;touch-action:manipulation;border:2px solid #31536c;border-radius:5px;background:rgba(255,255,255,.97);color:#172337;text-align:center;font:600 clamp(11px,2vw,16px)/1.15 system-ui,sans-serif;outline-offset:1px}.vocab-st1-answer:focus{outline:2px solid #4b83bb;background:#fff}.vocab-st1-instruction{line-height:1.45}</style>'; const crop=ENGLISH_WORKSHEET_CROPS.vocab1[task],worksheet='<div class="vocab-st1-sheet"><img src="'+page+'" alt="Arbeitsblatt Vokabeln 1, Station 1, Aufgabe '+task+'">'+vocabSt1Overlay(task,state)+'</div>',sheetView=cropEnglishWorksheet(worksheet,'vocab-st1-sheet',crop);
 app.innerHTML=card(css+'<h2>🇬🇧 Vokabeln 1 · Station 1 · Aufgabe '+task+'</h2><p class="muted vocab-st1-instruction">Schreibe jede Antwort in das passende Kästchen auf dem Arbeitsblatt. Die Nummerierung entspricht dem Blatt; unter einer Aufgabennummer können mehrere Kästchen stehen. Tippe danach auf „Antworten prüfen“. Richtige Antworten werden markiert; falsche findest du unter „Das muss ich noch lernen“.</p>'+sheetView+'')+card('<div class="solo-actions">'+btn('Antworten prüfen','vocabSt1Check'+task)+btn('Zurück zu Vokabeln 1','englishVocab1Menu','alt')+'</div>')+card(vocabSt1Feedback(task,state));
}
function vocabSt1Feedback(task,state){
 const checked=state.results.filter(value=>typeof value==='boolean').length;
 if(!checked)return '';
 const correct=state.results.filter(value=>value===true).length,wrong=state.results.filter(value=>value===false).length;
 return '<p><strong>'+correct+' von '+checked+' geprüften Antworten richtig.</strong></p>'+(wrong?'<p class="error">'+wrong+' Antwort'+(wrong===1?' ist':'en sind')+' falsch. Du findest sie unter „Das muss ich noch lernen“.</p>':'<p class="good">✅ Alle bisher geprüften Antworten sind richtig.</p>');
}
async function vocabSt1Check(task){
 if(!soloName||!VOCAB_ST1_TOTALS[task])return;
 const state=vocabSt1State(task);
 app.querySelectorAll('[data-vocab-st1="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.vocabIndex),next=String(field.value||'');
  if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  if(next!==state.answers[index])state.results[index]=null;
  state.answers[index]=next;
  if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
 });
 if(!state.answers.some(value=>String(value||'').trim())){msg('Schreibe zuerst mindestens eine Antwort.',true);return;}
 try{await ensureFirebaseAuth();}catch(error){msg('Die Antwortkontrolle ist noch nicht bereit. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 if(!state.runId)state.runId='vocabst1_'+soloName+'_'+task+'_'+activityPeriodKeys().dayKey;
 const exercise='english_vocab_station1_task'+task,topic='Vokabeln 1 · Station 1 · Aufgabe '+task;
 let saveFailed=false;
 for(let index=0;index<state.answers.length;index++){
  const submitted=String(state.answers[index]||'').trim();
  if(!submitted)continue;
  const accepted=VOCAB_ST1_ACCEPTED[task][index],correct=accepted.some(answer=>vocabSt1Normalize(answer)===vocabSt1Normalize(submitted));
  const saved=await recordLearningError(soloName,'english',exercise,index,topic,{prompt:VOCAB_ST1_PROMPTS[task][index],accepted,submittedAnswer:submitted,runId:state.runId},correct,state.times[index]||Date.now());
  if(!saved)saveFailed=true;
  state.results[index]=correct;
 }
 vocabSt1Save(task,state);vocabSt1Touch(task,state);vocabSt1OpenTask(task);
 if(saveFailed)msg('Die Antworten wurden angezeigt, aber nicht alle Ergebnisse konnten online gespeichert werden. Bitte Verbindung prüfen.',true);
}
function vocabSt1Menu(){
 if(!soloName){soloChooseName();return;}
 const titles={1:'Text mit Wortbank',2:'Materialien unter den Bildern',3:'Erfindungen erkennen',4:'Sätze vervollständigen'};
 app.innerHTML=card('<h2>🇬🇧 Vokabeln 1 · Station 1</h2><p>Die Originalseiten sind abgebildet. Trage jede Antwort in das passende Kästchen ein. Die Nummerierung entspricht dem Arbeitsblatt; einzelne Aufgaben können mehrere Kästchen enthalten.</p>'+[1,2,3,4].map(task=>{const state=vocabSt1State(task),filled=state.answers.filter(value=>String(value||'').trim()).length;return '<div class="player"><strong>Aufgabe '+task+' · '+esc(titles[task])+'</strong><p class="muted">'+filled+' von '+VOCAB_ST1_TOTALS[task]+' Antworten eingetragen</p>'+btn('Aufgabe '+task,'vocabSt1Task'+task)+'</div>';}).join(''))+card(btn('Zurück zu Englisch','soloHome','alt'));
}
function vocabSt2Menu(){
 if(!soloName){soloChooseName();return;}
 app.innerHTML=card('<h2>🇬🇧 Vokabeln 2 · Station 2</h2><p>Wähle eine Aufgabe. Deine Eingaben werden beim Prüfen ausgewertet. Falsche Antworten findest du unter „Das muss ich noch lernen“.</p><div class="solo-actions">'+btn('🖼️ Aufgabe 1 · Übernachtungsorte','vocabSt2Task1')+btn('📝 Aufgabe 2 · Favourite holiday','vocabSt2Task2')+'</div>')+card('<div class="solo-actions">'+btn('Zurück zu Englisch','soloHome','alt')+'</div>');
}
function englishListeningMenu(){
 if(!soloName){soloChooseName();return;}
 const saved=listenLoad(),action=saved&&!saved.finished?'listenResume':'listenStart',label=saved&&!saved.finished?'▶️ Listening fortsetzen':'🎧 Listening starten';
 app.innerHTML=card('<h2>🎧 Listening · Unit 2</h2><p>Activity weekend in Cardiff · '+LISTENING_QUESTIONS.length+' Fragen</p>'+btn(label,action))+card(btn('Zurück zu Englisch','soloHome','alt'));
}
const LISTENING_DANNY_COUNTS={1:7,2:6,3:6,4:4,5:5};
const LISTENING_DANNY_PROGRESS={1:7,2:6,3:4,4:4,5:5};
const LISTENING_DANNY_POINTS={1:7,2:5,3:4,4:4,5:5};
const LISTENING_DANNY_ACCEPTED={
 1:[['wrong'],['right'],['right'],['wrong'],['right'],['wrong'],['right']],
 2:[['second'],['largest'],['beautiful'],['beaches'],['mountains'],['countryside']],
 3:[['3'],[''],['4'],[''],['2'],['1']],
 4:[['countryside'],['helmet'],['carefully'],['inventor']],
 5:[['see'],['trip'],['down'],['coast'],['town']]
};
const LISTENING_DANNY_PROMPTS={
 1:['Emma has just seen the coolest poster in the world.','Danny MacAskill does cool tricks with his bike.','Millions of people have watched his videos.','Danny worked at a bike shop in Dunvegan.','He comes from the Isle of Skye.','He was born there in 1958.','John hasn’t watched the video yet.'],
 2:['The Isle of Skye is the _____ largest Scottish island.','The Isle of Skye is the second _____ Scottish island.','It’s a really _____ place.','There are nice _____ on the island.','There are nice beaches and _____ there.','You can enjoy the _____ there.'],
 3:['Picture 1 · enter the order number or leave blank if not used.','Picture 2 · enter the order number or leave blank if not used.','Picture 3 · enter the order number or leave blank if not used.','Picture 4 · enter the order number or leave blank if not used.','Picture 5 · enter the order number or leave blank if not used.','Picture 6 · enter the order number or leave blank if not used.'],
 4:['Danny rides his bike not only in the _____ but also in cities and villages.','When he is riding his bike, he always wears a _____.','He plans his tricks _____.','He is also an _____ of new tricks.'],
 5:['Correct the wrong word in the first line.','Correct the word in the holiday sentence.','Correct the direction word before Edinburgh Castle.','Correct the word after countryside.','Correct the word describing his home place.']
};
const LISTENING_DANNY_TITLES={1:'Right or wrong?',2:'The Isle of Skye',3:'Pictures in the right order',4:'Complete the sentences',5:'Correct the text'};
const LISTENING_DANNY_POSITIONS={
 1:[[64.2,42.6],[72.0,42.6],[64.2,45.4],[72.0,45.4],[64.2,48.2],[72.0,48.2],[64.2,51.0],[72.0,51.0],[64.2,53.8],[72.0,53.8],[64.2,56.6],[72.0,56.6],[64.2,59.4],[72.0,59.4]],
 2:[[28.2,73.1,23.0],[5.0,77.0,23.3],[5.0,80.6,23.3],[5.0,84.1,23.3],[34.9,84.1,24.8],[22.0,87.7,29.5]],
 3:[[28.3,34.0,6.8],[70.0,34.0,6.8],[28.3,55.3,6.8],[70.0,55.3,6.8],[28.3,76.9,6.8],[70.0,76.9,6.8]],
 4:[[42.0,14.0,24.0],[50.0,17.4,25.0],[31.0,20.7,24.0],[34.0,24.0,25.0]],
 5:[[67.0,35.0,29.0],[67.0,42.5,29.0],[67.0,49.9,29.0],[67.0,57.3,29.0],[67.0,64.7,29.0]]
};
let listeningDannySyncTimer=null;
function listeningDannyNormalize(value){return String(value||'').normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[,.!?;:]/g,'').replace(/\s+/g,' ');}
function listeningDannyKey(task){return 'vb2_listening_danny_v2_'+soloName+'_task'+task;}
function listeningDannyState(task){
 const total=LISTENING_DANNY_COUNTS[task]||0;
 try{const saved=JSON.parse(localStorage.getItem(listeningDannyKey(task))||'null');if(saved&&Array.isArray(saved.answers))return {answers:Array.from({length:total},(_,i)=>String(saved.answers[i]||'')),times:Array.from({length:total},(_,i)=>Number(saved.times?.[i])||0),results:Array.from({length:total},(_,i)=>typeof saved.results?.[i]==='boolean'?saved.results[i]:null),runId:String(saved.runId||'')};}catch{}
 return {answers:Array(total).fill(''),times:Array(total).fill(0),results:Array(total).fill(null),runId:''};
}
function listeningDannySave(task,state){try{localStorage.setItem(listeningDannyKey(task),JSON.stringify(state));}catch{}}
function listeningDannyPrompts(task){return LISTENING_DANNY_PROMPTS[task]||[];}
function listeningDannyTouch(task,state){
 const exercise='english_listening_danny_task'+task,done=Math.min(LISTENING_DANNY_PROGRESS[task],state.answers.filter(value=>String(value||'').trim()).length),now=Date.now();
 state.times=state.answers.map((value,index)=>String(value||'').trim()?(Number(state.times[index])||now):0);
 touchLearningActivity(soloName,exercise,{taskTitle:'Listening · Danny MacAskill · Aufgabe '+task,done,total:LISTENING_DANNY_PROGRESS[task],status:'Eingaben live gespeichert',draftAnswers:state.answers,draftUpdatedAt:state.times,draftPrompts:listeningDannyPrompts(task)});
}
function listeningDannySchedule(task){
 clearTimeout(listeningDannySyncTimer);
 listeningDannySyncTimer=setTimeout(()=>{const latest=listeningDannyState(task);if(latest.answers.some(value=>String(value||'').trim()))listeningDannyTouch(task,latest);},500);
}
function listeningDannyCollect(task){
 if(!soloName)return;
 const state=listeningDannyState(task);
 app.querySelectorAll('[data-listening-danny-input="'+task+'"]').forEach(field=>{
  const index=Number(field.dataset.listeningIndex),next=String(field.value||'');
  if(!Number.isInteger(index)||index<0||index>=state.answers.length)return;
  if(next!==state.answers[index])state.results[index]=null;
  state.answers[index]=next;
  if(!next.trim())state.times[index]=0;else if(!state.times[index])state.times[index]=Date.now();
 });
 listeningDannySave(task,state);
 return state;
}
document.addEventListener('input',e=>{const field=e.target.closest?.('[data-listening-danny-input]');if(!field||!soloName||!learningTimeIsOpen())return;listeningDannyCollect(Number(field.dataset.listeningDannyInput));listeningDannySchedule(Number(field.dataset.listeningDannyInput));});
document.addEventListener('click',e=>{
 const choice=e.target.closest?.('[data-listening-danny-choice]');
 if(choice){
  const task=Number(choice.dataset.listeningTask),index=Number(choice.dataset.listeningIndex),value=String(choice.dataset.listeningValue||''),state=listeningDannyState(task);
  if(Number.isInteger(index)&&index>=0&&index<state.answers.length){
   if(state.answers[index]!==value)state.results[index]=null;
   state.answers[index]=value;state.times[index]=Date.now();listeningDannySave(task,state);listeningDannySchedule(task);
   app.querySelectorAll('[data-listening-danny-row="'+index+'"]').forEach(button=>{const selected=button.dataset.listeningValue===value;button.setAttribute('aria-pressed',selected?'true':'false');button.textContent=selected?'✓':'';});
  }
  return;
 }
 if(e.target.closest?.('[data-listening-danny-control]'))return;
 const sheet=e.target.closest?.('.listening-danny-sheet');if(!sheet)return;
 let nearest=null,best=Infinity;
 for(const field of sheet.querySelectorAll('[data-listening-danny-input],[data-listening-danny-choice]')){
  const r=field.getBoundingClientRect(),dx=e.clientX<r.left?r.left-e.clientX:e.clientX>r.right?e.clientX-r.right:0,dy=e.clientY<r.top?r.top-e.clientY:e.clientY>r.bottom?e.clientY-r.bottom:0,distance=Math.hypot(dx,dy);
  if(dx<=14&&dy<=10&&distance<best){nearest=field;best=distance;}
 }
 if(nearest?.matches('[data-listening-danny-choice]'))nearest.click();else nearest?.focus({preventScroll:true});
});
function listeningDannyOverlay(task,state){
 if(task===1)return LISTENING_DANNY_POSITIONS[1].map((pos,index)=>{
  const row=Math.floor(index/2),value=index%2?'wrong':'right',selected=state.answers[row]===value,result=state.results[row],border=result===true?'#15804b':result===false?'#c33232':'#151515';
  return '<button type="button" class="listening-danny-choice" data-listening-danny-choice="1" data-listening-task="1" data-listening-index="'+row+'" data-listening-row="'+row+'" data-listening-value="'+value+'" aria-label="Satz '+(row+1)+', '+(value==='right'?'richtig':'falsch')+'" aria-pressed="'+(selected?'true':'false')+'" style="left:'+pos[0]+'%;top:'+pos[1]+'%;border-color:'+border+'">'+(selected?'✓':'')+'</button>';
 }).join('');
 return (LISTENING_DANNY_POSITIONS[task]||[]).map(([left,top,width],index)=>{
  const result=state.results[index],color=result===true?'#15804b':result===false?'#c33232':'#31536c';
  return '<input class="listening-danny-answer" data-listening-danny-input="'+task+'" data-listening-index="'+index+'" aria-label="'+esc(listeningDannyPrompts(task)[index]||('Antwort '+(index+1)))+'" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+esc(state.answers[index]||'')+'" style="left:'+left+'%;top:'+top+'%;width:'+width+'%;border-color:'+color+'">';
 }).join('');
}
function listeningDannyFeedback(task,state){
 const checked=state.results.filter(value=>typeof value==='boolean').length;if(!checked)return '';
 let points=state.results.filter(value=>value===true).length;
 if(task===2)points=(state.results[0]===true&&state.results[1]===true?1:0)+state.results.slice(2).filter(value=>value===true).length;
 if(task===3)points=[0,2,4,5].filter(index=>state.results[index]===true).length;
 const max=LISTENING_DANNY_POINTS[task],wrong=state.results.filter(value=>value===false).length;
 return '<p><strong>'+points+' von '+max+' Punkten.</strong></p>'+(wrong?'<p class="error">'+wrong+' Antwort'+(wrong===1?' ist':'en sind')+' falsch. Du findest sie unter „Das muss ich noch lernen“.</p>':'<p class="good">✅ Alle bisher geprüften Antworten sind richtig.</p>');
}
function listeningDannyMenu(){
 if(!soloName){soloChooseName();return;}
 app.innerHTML=card('<h2>🎧 Listening · Danny MacAskill</h2><p>Arbeite die fünf Aufgaben direkt auf den Originalseiten aus. Die blauen Lösungseinträge sind ausgeblendet. Für die Hörteile brauchst du die Hördatei aus dem Unterricht.</p>'+[1,2,3,4,5].map(task=>{const state=listeningDannyState(task),filled=state.answers.filter(value=>String(value||'').trim()).length;return '<div class="player"><strong>Aufgabe '+task+' · '+esc(LISTENING_DANNY_TITLES[task])+'</strong><p class="muted">'+filled+' Antworten eingetragen</p>'+btn('Aufgabe '+task,'listeningDannyTask'+task)+'</div>';}).join(''))+card(btn('Zurück zu Englisch','soloHome','alt'));
}
function listeningDannyOpenTask(task){
 if(!soloName){soloChooseName();return;}
 const pageNo=task<=2?1:task===3?2:3,page=LISTENING_ST1_PAGES['page'+pageNo],state=listeningDannyState(task);
 const css='<style>.listening-danny-sheet{position:relative;width:100%;max-width:645px;margin:12px auto 18px;line-height:0}.listening-danny-sheet>img{display:block;width:100%;height:auto}.listening-danny-answer{position:absolute;box-sizing:border-box;margin:0;padding:2px 5px;height:max(3.1%,22px);min-height:22px;min-width:25px;z-index:5;touch-action:manipulation;border:2px solid #31536c;border-radius:5px;background:rgba(255,255,255,.97);color:#172337;text-align:center;font:600 clamp(11px,2vw,16px)/1.15 system-ui,sans-serif;outline-offset:1px}.listening-danny-answer:focus{outline:2px solid #4b83bb;background:#fff}.listening-danny-choice{position:absolute;box-sizing:border-box;margin:0;padding:0;height:max(2.2%,18px);min-height:18px;width:max(3.1%,18px);min-width:18px;z-index:6;border:1.5px solid #151515;border-radius:2px;background:#fff;color:#1486a2;text-align:center;font:800 14px/1 system-ui,sans-serif;outline-offset:1px}.listening-danny-choice:focus{outline:2px solid #4b83bb}.listening-danny-instruction{line-height:1.45}</style>'; const crop=ENGLISH_WORKSHEET_CROPS.listeningDanny[task],worksheet='<div class="listening-danny-sheet"><img src="'+page+'" alt="Arbeitsblatt Listening Danny MacAskill, Aufgabe '+task+'">'+listeningDannyOverlay(task,state)+'</div>',sheetView=cropEnglishWorksheet(worksheet,'listening-danny-sheet',crop);
 app.innerHTML=card(css+'<h2>🎧 Listening · Danny MacAskill · Aufgabe '+task+'</h2><p class="muted listening-danny-instruction">Tippe bei Auswahlaufgaben die Kästchen an und schreibe jede Antwort in das passende Eingabekästchen. Die Nummerierung entspricht dem Arbeitsblatt; eine Aufgabennummer kann mehrere Antwortfelder enthalten. Prüfe deine Lösungen am Ende der Aufgabe. Falsche Antworten findest du unter „Das muss ich noch lernen“.</p>'+sheetView+'')+card('<div class="solo-actions">'+btn('Antworten prüfen','listeningDannyCheck'+task)+btn('Zurück zu Listening · Danny MacAskill','listeningDannyMenu','alt')+'</div>')+card(listeningDannyFeedback(task,state));
}
async function listeningDannyCheck(task){
 if(!soloName||!LISTENING_DANNY_COUNTS[task])return;
 const state=listeningDannyCollect(task)||listeningDannyState(task),filled=state.answers.filter(value=>String(value||'').trim()).length;
 if(!filled){msg('Schreibe oder wähle zuerst deine Antworten.',true);return;}
 if(task===1&&filled<7){msg('Wähle für alle sieben Sätze richtig oder falsch.',true);return;}
 if(task===2&&filled<6){msg('Fülle alle sechs Lücken aus.',true);return;}
 if(task===3&&filled<4){msg('Trage die vier Reihenfolgen ein. Für zwei Bilder bleibt das Feld leer.',true);return;}
 if(task===4&&filled<4){msg('Fülle alle vier Lücken aus.',true);return;}
 if(task===5&&filled<5){msg('Schreibe alle fünf Korrekturen auf die Linien.',true);return;}
 try{await ensureFirebaseAuth();}catch(error){msg('Die Antwortkontrolle ist noch nicht bereit. Bitte Verbindung prüfen und erneut versuchen.',true);return;}
 if(!state.runId)state.runId='listeningdanny_'+soloName+'_'+task+'_'+activityPeriodKeys().dayKey;
 const exercise='english_listening_danny_task'+task,topic='Listening · Danny MacAskill · Aufgabe '+task;let saveFailed=false;
 for(let index=0;index<state.answers.length;index++){
  const submitted=String(state.answers[index]||'').trim(),accepted=LISTENING_DANNY_ACCEPTED[task][index];
  if(!submitted&&task===3&&accepted.includes('')){state.results[index]=true;continue;}
  if(!submitted)continue;
  const correct=accepted.some(answer=>listeningDannyNormalize(answer)===listeningDannyNormalize(submitted));
  const saved=await recordLearningError(soloName,'english',exercise,index,topic,{prompt:listeningDannyPrompts(task)[index],accepted,submittedAnswer:submitted,runId:state.runId},correct,state.times[index]||Date.now());
  if(!saved)saveFailed=true;state.results[index]=correct;
 }
 listeningDannySave(task,state);listeningDannyTouch(task,state);listeningDannyOpenTask(task);
 if(saveFailed)msg('Die Antworten wurden angezeigt, aber nicht alle Ergebnisse konnten online gespeichert werden. Bitte Verbindung prüfen.',true);
}

function vocabSt2Field(task,index,state,prefix=''){
 const locked=!!state.checked[index],value=String(state.answers[index]||''),correct=locked&&vocabSt2Accept(task,index).some(answer=>vocabSt2Normalize(answer)===vocabSt2Normalize(task===1&&prefix?((value.toLowerCase().startsWith(prefix)?value:prefix+value)):value));
 const border=locked?(correct?'#3bc48d':'#f07878'):'#8aa0bd';
 return (prefix?'<span style="font-weight:800;font-size:20px">'+esc(prefix)+'</span>':'')+'<input class="vocab-st2-input" data-vocab-st2="'+task+'" data-vocab-index="'+index+'" aria-label="Antwort '+(index+1)+'" autocomplete="off" autocapitalize="none" spellcheck="false" '+(locked?'disabled':'')+' value="'+esc(value)+'" style="display:inline-block;box-sizing:border-box;min-width:110px;max-width:100%;width:min(100%,260px);margin:5px 4px;padding:9px 11px;border:2px solid '+border+';border-radius:9px;background:#fff;color:#172033;font-size:18px">';
}
function vocabSt2ImageTag(src,alt,extra=''){return '<img src="'+esc(src)+'" alt="'+esc(alt)+'" style="display:block;width:100%;height:auto;object-fit:cover;border-radius:10px;background:#fff;'+extra+'">';}
function vocabSt2Render(task){
 if(!soloName){soloChooseName();return;}
 const state=vocabSt2State(task),exercise='english_vocab_station2_task'+task,total=task===1?4:10,done=state.checked.filter(Boolean).length;
 let body='';
 if(task===1){
  const firstImage='<article class="vocab-st2-example">'+vocabSt2ImageTag(VOCAB_STATION2_IMAGES.hotel,'Example photo: hotel')+'<p><em>Example:</em> Ella would like to stay at a <strong>hotel</strong>.</p></article>';
  const people=[['William',VOCAB_STATION2_IMAGES.hostel,'h'],['Charlie',VOCAB_STATION2_IMAGES.caravan,'c'],['Riley',VOCAB_STATION2_IMAGES.bed_breakfast,'b'],['Sienna',VOCAB_STATION2_IMAGES.campsite,'c']];
  body='<p class="vocab-st2-instruction"><strong>1 Look at the photos and put in the right words.</strong></p><p>The Thompson family (Ella and William and their children Riley, Charlie and Sienna) are planning their summer holiday in Scotland. Where do they want to stay?</p>'+firstImage+'<div class="vocab-st2-photo-grid">'+people.map(([name,src,prefix],index)=>'<article class="vocab-st2-photo">'+vocabSt2ImageTag(src,'Photo '+(index+1)+' for '+name)+'<p><strong>'+ (index+1)+'. '+name+' would like to stay at '+(name==='Charlie'?'in a':'a')+'</strong></p><div>'+vocabSt2Field(1,index,state,prefix)+' .</div>'+(state.checked[index]?'<p class="'+(vocabSt2Accept(1,index).some(a=>vocabSt2Normalize(a)===vocabSt2Normalize(state.answers[index].toLowerCase().startsWith(prefix)?state.answers[index]:prefix+state.answers[index]))?'good':'error')+'">'+(vocabSt2Accept(1,index).some(a=>vocabSt2Normalize(a)===vocabSt2Normalize(state.answers[index].toLowerCase().startsWith(prefix)?state.answers[index]:prefix+state.answers[index]))?'✅ Richtig':'❌ Falsch · in „Das muss ich noch lernen“')+'</p>':'')+'</article>').join('')+'</div>';
 }else{
  const wordBank=VOCAB_ST2_TASK2_WORDS.map(word=>'<span class="vocab-st2-word">'+esc(word)+'</span>').join('');
  const blank=i=>'<span class="vocab-st2-blank">'+vocabSt2Field(2,i,state)+'</span>';
  const lines=[
   'William: I’d really like to stay at a hostel. You can meet lots of other families there and it’s not as '+ '<strong>expensive ✓</strong>'+' as a hotel. When I was a teenager, I went on a '+blank(0)+' to Edinburgh and stayed at a hostel. It was just great and I loved the rooms. They were clean and '+blank(1)+' but still very '+blank(2)+'. I also remember the big '+blank(3)+' for breakfast: There was porridge, bread and lots of fruit. There’s '+blank(4)+' I’ll sleep in a tent! I’ll '+blank(5)+' at night and I don’t like getting cold.',
   'Sienna: I want to sleep in my own tent* during our family holiday. That way my brothers can’t play tricks on me. My mum doesn’t want to go camping because she’s afraid of all the '+blank(6)+'. But they are my favourite animals. I would bring my torch and scare all the '+blank(7)+' with it at night – and my brothers too. ☺ But I know my dad won’t '+blank(8)+' with me '+blank(9)+' because he doesn’t like getting cold.'
  ];
  body='<p class="vocab-st2-instruction"><strong>2 What’s their favourite holiday? Complete the text with the right words.</strong></p><div class="vocab-st2-wordbank">'+wordBank+'</div><div class="vocab-st2-story">'+lines.map(line=>'<p>'+line+'</p>').join('')+'</div><p class="muted">* tent = Zelt</p>'+vocabSt2ImageTag(VOCAB_STATION2_IMAGES.family,'The Thompson family','max-width:380px;margin:18px auto');
 }
 const allDone=done===total,checkLabel=allDone?'✅ Alle Antworten geprüft':'Antworten prüfen · '+done+' von '+total;
 app.innerHTML=card('<style>.vocab-st2-example{max-width:440px;margin:18px auto;padding:12px;background:#f1f4f7;color:#172033;border-radius:12px}.vocab-st2-example p{margin:8px 0 0}.vocab-st2-photo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:16px}.vocab-st2-photo{min-width:0;padding:10px;background:#24344d;border:1px solid #536a87;border-radius:14px}.vocab-st2-photo p{line-height:1.45}.vocab-st2-instruction{font-size:18px;margin:4px 0 12px}.vocab-st2-wordbank{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0;padding:12px;background:#e6e7e9;border-radius:10px}.vocab-st2-word{padding:7px 11px;border-radius:7px;background:#c6c7ca;color:#171717;font-weight:700}.vocab-st2-story{padding:14px 12px;background:#fff;color:#171717;border-radius:12px;line-height:1.8}.vocab-st2-story p{margin:9px 0}.vocab-st2-blank{display:inline-block;vertical-align:middle}.vocab-st2-story .vocab-st2-input{font-size:16px;min-width:105px;width:min(30vw,170px);margin:3px;padding:5px 7px}@media(max-width:480px){.vocab-st2-photo-grid{grid-template-columns:1fr}.vocab-st2-photo{padding:9px}.vocab-st2-story{padding:12px 8px;line-height:1.6}.vocab-st2-story .vocab-st2-input{min-width:90px;width:min(32vw,135px);font-size:15px;padding:4px 6px}}</style><h2>🇬🇧 Station 2 · Vocabulary · '+(task===1?'Aufgabe 1':'Aufgabe 2')+'</h2><p class="muted">Deine Antwort wird erst nach der Eingabe geprüft. Falsche Antworten werden ohne Lösung in „Das muss ich noch lernen“ abgelegt.</p>'+body+'<div class="solo-actions">'+btn(checkLabel,'vocabSt2Check'+task,allDone?'alt':'')+btn('Zur Vokabelübersicht','englishVocabMenu','alt')+'</div>');
}
function vocabSt2Task1(){vocabSt2Render(1);}
function vocabSt2Task2(){vocabSt2Render(2);}
async function vocabSt2Check(task){
 const state=vocabSt2State(task),total=task===1?4:10;
 const fields=Array.from(app.querySelectorAll('[data-vocab-st2="'+task+'"]'));
 for(const field of fields){const i=Number(field.dataset.vocabIndex);if(!Number.isInteger(i)||state.checked[i])continue;const typed=String(field.value||'').trim();if(!typed)continue;const prefix=task===1?['h','c','b','c'][i]:'';const submitted=prefix&& !typed.toLowerCase().startsWith(prefix)?prefix+typed:typed,accepted=vocabSt2Accept(task,i),correct=accepted.some(answer=>vocabSt2Normalize(answer)===vocabSt2Normalize(submitted)),exercise='english_vocab_station2_task'+task;
  state.answers[i]=typed;
  const images=task===1?[vocabSt2Image(task,i)]:[VOCAB_STATION2_IMAGES.family];
  const q={prompt:vocabSt2Prompt(task,i),accepted,submittedAnswer:submitted,images,runId:state.runId};
  const saved=await recordLearningError(soloName,'english',exercise,i,'Vokabeln · Station 2 · Aufgabe '+task,q,correct);
  if(!saved){msg('Die Antwort konnte nicht gewertet werden. Bitte Verbindung prüfen und erneut versuchen.',true);vocabSt2Save(task,state);return;}
  state.checked[i]=true;
 }
 vocabSt2Save(task,state);vocabSt2Touch(task,state);vocabSt2Render(task);
 const checked=state.checked.filter(Boolean).length;msg(checked?'Antworten geprüft. Falsche Wörter findest du unter „Das muss ich noch lernen“.':'Gib erst mindestens ein Wort ein.',!checked);
}

function vocabWorkKey(page){return `vb2vocabwork_${soloName}_station1_page${page}`;}
function vocabWorkResultKey(page){return `vb2vocabwork_result_${soloName}_station1_page${page}`;}
function vocabWorkSavedResult(page){try{return JSON.parse(localStorage.getItem(vocabWorkResultKey(page))||'null');}catch{return null;}}
function vocabWorkLoad(page){try{const x=JSON.parse(localStorage.getItem(vocabWorkKey(page))||'[]');return Array.isArray(x)?x:[];}catch{return [];}}
function vocabWorkInput(page,index,label,width='100%'){
 const value=vocabWorkLoad(page)[index]||'';
 return `<input data-vocabwork="${index}" aria-label="${esc(label)}" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(value)}" style="width:${width};min-width:0;min-height:44px;margin:5px 0 8px;padding:9px 11px;border:2px solid #5c7696;border-radius:9px;background:#fff;color:#172337">`;
}
let vocabWorkCheckedPage=0;
const vocabWorkDraftTimers={};
const vocabWorkDraftQueues={};
function vocabWorkDraftKey(station,page){return station===1?`vocabWork${page}`:`vocabWorkStation2Page${page}`;}
function cancelVocabWorkDraftSync(station,page){const key=`${station}_${page}`;if(vocabWorkDraftTimers[key]){clearTimeout(vocabWorkDraftTimers[key]);delete vocabWorkDraftTimers[key];}}
function scheduleVocabWorkDraftSync(station,page){
 cancelVocabWorkDraftSync(station,page);const key=`${station}_${page}`,previous=vocabWorkDraftQueues[key]||Promise.resolve();vocabWorkDraftQueues[key]=previous.catch(()=>{}).then(()=>syncVocabWorkDraft(station,page));return vocabWorkDraftQueues[key];
}
async function syncVocabWorkDraft(station,page){
 if(!db||!uid||!soloName){msg('Zwischenstand noch nicht online gespeichert. Die Antworten bleiben auf diesem Gerät.',true);return;}
 const values=station===1?vocabWorkLoad(page):vocabWorkStation2Load(page);
 const answers=station===1?VOCAB_WORK_ANSWERS[page]:VOCAB_WORK_STATION2_ANSWERS[page];if(!answers)return;
 const now=Date.now(),activity=vocabWorkDraftKey(station,page),done=values.filter(value=>String(value||'').trim()).length,draftUpdatedAt=vocabWorkDraftTimesRead(station,page);
 const draft={name:soloName,activity,done,total:answers.length,correct:0,score:0,maxScore:answers.length,finished:false,draftAnswers:values.map(value=>String(value||'')),draftUpdatedAt,updatedAt:now,timestamp:now};
 const id=station===1?'english_vocab_work_page'+page:'english_vocab_work_station2_page'+page;
 const prompts=answers.map((_,index)=>vocabWorkReviewData(id,index)?.prompt||('Aufgabe '+(index+1)));
 try{
  await set(ref(db,'englishSeriesResults/'+uid+'/'+soloName+'/'+activity),draft);
  touchLearningActivity(soloName,id,{taskTitle:'Vokabelarbeit · Station '+station+' · Seite '+page,done,total:answers.length,status:'Eingaben automatisch gespeichert',draftAnswers:draft.draftAnswers,draftUpdatedAt,draftPrompts:prompts});
  instantSyncOk();
 }catch(e){instantSyncError('Zwischenstand konnte nicht online gespeichert werden: '+e.message);}
}
function vocabWorkPage(page,checked=false,resultText=''){
 if(!soloName){soloChooseName();return;}
 if(!checked){const saved=vocabWorkSavedResult(page);if(saved&&Number.isFinite(Number(saved.correct))){checked=true;resultText=`${saved.correct} von ${saved.total} richtig · Ergebnis gespeichert`;}}
 vocabWorkCheckedPage=page;
 void recordLearningActivity(soloName,`english_vocab_work_page${page}`);
 if(checked){app.innerHTML=card(`<h2>📝 Vokabelarbeit · Station 1 · Seite ${page}</h2><p class="muted">${esc(soloName)} · Vocabulary</p><p class="good"><strong>${esc(resultText)}</strong></p><p class="muted">Die alten Antworten sind gelöscht. Dein Ergebnis bleibt in der Übersicht erhalten.</p>`)+card(`<div class="buttons">${btn('🔄 Noch einmal üben','vocabWorkRetry')}${btn('Zurück zur Englisch-Auswahl','vocabWorkBack','alt')}</div>`);window.scrollTo(0,0);return;}
 const back=card(`<div class="solo-actions">${btn('Zurück zur Englisch-Auswahl','vocabWorkBack','alt')}</div>`);
 const result=checked?`<p class="good"><strong>${esc(resultText)}</strong></p>`:'';
 if(page===1){
  const sports=[['water sports',3],['ball sports',3],['winter sport',1]];let n=0;
  const table=sports.map(([title,count])=>`<section class="solo-game" style="margin-top:12px"><h3>${title}</h3>${Array.from({length:count},(_,i)=>{const ix=n++;return `<label style="display:block;margin:8px 0;font-weight:700">${i+1}. ${vocabWorkInput(1,ix,`${title} ${i+1}`)}</label>`;}).join('')}</section>`).join('');
  const opposites=['big','quiet','quick','interesting','safe','easy','good','fit'];
  const q2=opposites.map((word,i)=>`<div style="display:grid;grid-template-columns:minmax(0,1fr) 32px minmax(0,1.4fr);align-items:center;gap:7px;margin:5px 0"><strong>${i+1}. ${word}</strong><span aria-hidden="true">↔</span>${vocabWorkInput(1,7+i,`Opposite of ${word}`)}</div>`).join('');
  const sentences=[
   `1. Rugby is a very fast and ${vocabWorkInput(1,15,'Sentence 1 answer')} sport.`,
   `2. There are lots of trees in the ${vocabWorkInput(1,16,'Sentence 2 answer')}.`,
   `3. Let’s take a ${vocabWorkInput(1,17,'Sentence 3 answer')} to the mountains next weekend.`,
   `4. You can ${vocabWorkInput(1,18,'Sentence 4 answer')} up a mountain or a tree.`,
   `5. To find out what you can or can’t do in a sport, you have to learn the ${vocabWorkInput(1,19,'Sentence 5 answer')}.`
  ].map(x=>`<p style="line-height:1.7;margin:14px 0">${x}</p>`).join('');
  app.innerHTML=card(`<h2>📝 Vokabelarbeit · Station 1 · Seite 1</h2><p class="muted">${esc(soloName)} · Vocabulary</p><section class="solo-section"><h3>1. Name the sports. Fill in the table.</h3><p class="muted">Nenne pro Feld eine passende Sportart. Alle Wasser-, Ball- und Wintersportarten sind erlaubt, zum Beispiel tennis, volleyball oder waterball.</p><div style="display:grid;grid-template-columns:1fr;gap:4px">${table}</div></section><section class="solo-section"><h3>2. Find the opposites (↔).</h3>${q2}</section><section class="solo-section"><h3>3. Finish the sentences.</h3>${sentences}</section>${result}<p class="small muted">Jede abgeschlossene Eingabe wird beim Verlassen des Feldes automatisch geprüft und live angezeigt. „Antworten auswerten“ zeigt zusätzlich das Gesamtergebnis.</p><div class="buttons">${btn('✅ Antworten auswerten','vocabWorkCheck')}</div>`)+back;
 }else{
  const inline=(i,word)=>vocabWorkInput(2,i,`Aufgabe 4 · ${word}`,'clamp(100px,30vw,190px)');
  const letter=`<div style="padding:14px 8px;line-height:2;font-size:clamp(16px,4.3vw,19px)"><p>Hi Beth,</p><p>How was your trip to the activity centre?</p><p>You know I love ${inline(0,'outdoor')} (Freiluft-) activities, so I tried canoeing last weekend. Our group took a trip down the River Wye.</p><p>The trip wasn’t ${inline(1,'dangerous')} (gefährlich), of course, but we had to wear special ${inline(2,'equipment')} (Ausrüstung) to keep us ${inline(3,'safe')} (sicher).</p><p>Guess what? I wasn’t so bad. We had a friendly and ${inline(4,'patient')} (geduldig) instructor. She said I was very ${inline(5,'talented')} (begabt). ☺</p><p>Mara was there too. She’s a really ${inline(6,'competitive')} (leistungsorientiert) girl and always wants to be most ${inline(7,'successful')} (erfolgreich). She was even ${inline(8,'cheeky')} (frech) to me. Well, forget about that …</p><p>The canoeing trip was great fun. In the evening I was ${inline(9,'exhausted')} (erschöpft) too, but I had a fantastic day.</p><p>See you soon!<br>Julie</p></div>`;
  app.innerHTML=card(`<h2>📝 Vokabelarbeit · Station 1 · Seite 2</h2><p class="muted">${esc(soloName)} · Vocabulary</p><section class="solo-section"><h3>4. Julie is Beth’s friend. Complete her message with the right words.</h3>${letter}</section>${result}<p class="small muted">Jede Eingabe wird sofort online angezeigt. „Prüfen“ ist nur für die Punkteauswertung nötig.</p><div class="buttons">${btn('✅ Antworten auswerten','vocabWorkCheck')}</div>`)+back;
 }
 void scheduleVocabWorkDraftSync(1,page);window.scrollTo(0,0);
}
function vocabWorkDraftTimesKey(station,page){return 'vb2vocabwork_times_'+soloName+'_'+station+'_'+page;}
function vocabWorkDraftTimesRead(station,page){try{const values=JSON.parse(localStorage.getItem(vocabWorkDraftTimesKey(station,page))||'[]');return Array.isArray(values)?values:[];}catch{return [];}}
function vocabWorkCollect(sync=true){
 const first=document.querySelector('[data-vocabwork]');if(!first||!soloName)return;
 const page=document.querySelector('h2')?.textContent.includes('Seite 2')?2:1,previous=vocabWorkLoad(page),values=[...previous],times=vocabWorkDraftTimesRead(1,page),now=Date.now();
 document.querySelectorAll('[data-vocabwork]').forEach(input=>{values[Number(input.dataset.vocabwork)]=input.value;});
 values.forEach((answer,index)=>{if(String(answer||'')!==String(previous[index]||''))times[index]=now;});
 try{localStorage.setItem(vocabWorkKey(page),JSON.stringify(values));localStorage.setItem(vocabWorkDraftTimesKey(1,page),JSON.stringify(times));}catch{}
 if(sync)scheduleVocabWorkDraftSync(1,page);
 return values;
}
const VOCAB_WORK_ANSWERS={

 1:[["swimming", "open water swimming", "marathon swimming", "freestyle swimming", "artistic swimming", "synchronized swimming", "synchronised swimming", "water ballet", "diving", "springboard diving", "platform diving", "high diving", "cliff diving", "scuba diving", "free diving", "freediving", "snorkeling", "snorkelling", "finswimming", "underwater swimming", "underwater hockey", "underwater rugby", "underwater football", "underwater orienteering", "underwater target shooting", "water polo", "waterball", "water ball", "canoeing", "canoe sprint", "canoe slalom", "canoe cross", "kayaking", "whitewater kayaking", "kayak cross", "rafting", "white water rafting", "river rafting", "canoe polo", "kayak polo", "rowing", "coastal rowing", "dragon boat racing", "dragon boating", "sailing", "yachting", "regatta", "boat racing", "powerboat racing", "windsurfing", "wind surfing", "kitesurfing", "kite surfing", "kiteboarding", "stand up paddleboarding", "stand-up paddleboarding", "paddleboarding", "sup", "surfing", "river surfing", "bodyboarding", "boogie boarding", "skimboarding", "wakeboarding", "water skiing", "waterskiing", "barefoot water skiing", "kneeboarding", "jet skiing", "jetskiing", "personal watercraft racing", "parasailing", "flyboarding", "hydroflight", "hydrofoil surfing", "foil surfing", "paddle surfing", "tubing", "water tubing", "canyoning", "canyoneering", "coasteering", "river trekking", "sport fishing", "fly fishing", "spearfishing", "aquathlon", "water basketball", "water volleyball", "beach water polo", "water aerobics", "aqua aerobics", "aquabiking", "aqua zumba", "ice swimming", "lifesaving sport", "surf lifesaving", "water rescue sport", "Schwimmen", "Freiwasserschwimmen", "Synchronschwimmen", "Kunstschwimmen", "Wasserspringen", "Turmspringen", "Wasserball", "Wasserballspiel", "Kanufahren", "Kanusport", "Kanurennsport", "Kanuslalom", "Kajakfahren", "Wildwasserkajak", "Rudern", "Drachenboot", "Drachenbootrennen", "Segeln", "Regattasegeln", "Surfen", "Wellenreiten", "Windsurfen", "Kitesurfen", "Stand-up-Paddling", "Stehpaddeln", "Wasserski", "Wakeboard", "Wasserskifahren", "Tauchen", "Sporttauchen", "Schnorcheln", "Unterwasserrugby", "Unterwasserhockey", "Jetski", "Wassermotorradrennen", "Wasserrettungssport", "Sportfischen", "Fliegenfischen"],["swimming", "open water swimming", "marathon swimming", "freestyle swimming", "artistic swimming", "synchronized swimming", "synchronised swimming", "water ballet", "diving", "springboard diving", "platform diving", "high diving", "cliff diving", "scuba diving", "free diving", "freediving", "snorkeling", "snorkelling", "finswimming", "underwater swimming", "underwater hockey", "underwater rugby", "underwater football", "underwater orienteering", "underwater target shooting", "water polo", "waterball", "water ball", "canoeing", "canoe sprint", "canoe slalom", "canoe cross", "kayaking", "whitewater kayaking", "kayak cross", "rafting", "white water rafting", "river rafting", "canoe polo", "kayak polo", "rowing", "coastal rowing", "dragon boat racing", "dragon boating", "sailing", "yachting", "regatta", "boat racing", "powerboat racing", "windsurfing", "wind surfing", "kitesurfing", "kite surfing", "kiteboarding", "stand up paddleboarding", "stand-up paddleboarding", "paddleboarding", "sup", "surfing", "river surfing", "bodyboarding", "boogie boarding", "skimboarding", "wakeboarding", "water skiing", "waterskiing", "barefoot water skiing", "kneeboarding", "jet skiing", "jetskiing", "personal watercraft racing", "parasailing", "flyboarding", "hydroflight", "hydrofoil surfing", "foil surfing", "paddle surfing", "tubing", "water tubing", "canyoning", "canyoneering", "coasteering", "river trekking", "sport fishing", "fly fishing", "spearfishing", "aquathlon", "water basketball", "water volleyball", "beach water polo", "water aerobics", "aqua aerobics", "aquabiking", "aqua zumba", "ice swimming", "lifesaving sport", "surf lifesaving", "water rescue sport", "Schwimmen", "Freiwasserschwimmen", "Synchronschwimmen", "Kunstschwimmen", "Wasserspringen", "Turmspringen", "Wasserball", "Wasserballspiel", "Kanufahren", "Kanusport", "Kanurennsport", "Kanuslalom", "Kajakfahren", "Wildwasserkajak", "Rudern", "Drachenboot", "Drachenbootrennen", "Segeln", "Regattasegeln", "Surfen", "Wellenreiten", "Windsurfen", "Kitesurfen", "Stand-up-Paddling", "Stehpaddeln", "Wasserski", "Wakeboard", "Wasserskifahren", "Tauchen", "Sporttauchen", "Schnorcheln", "Unterwasserrugby", "Unterwasserhockey", "Jetski", "Wassermotorradrennen", "Wasserrettungssport", "Sportfischen", "Fliegenfischen"],["swimming", "open water swimming", "marathon swimming", "freestyle swimming", "artistic swimming", "synchronized swimming", "synchronised swimming", "water ballet", "diving", "springboard diving", "platform diving", "high diving", "cliff diving", "scuba diving", "free diving", "freediving", "snorkeling", "snorkelling", "finswimming", "underwater swimming", "underwater hockey", "underwater rugby", "underwater football", "underwater orienteering", "underwater target shooting", "water polo", "waterball", "water ball", "canoeing", "canoe sprint", "canoe slalom", "canoe cross", "kayaking", "whitewater kayaking", "kayak cross", "rafting", "white water rafting", "river rafting", "canoe polo", "kayak polo", "rowing", "coastal rowing", "dragon boat racing", "dragon boating", "sailing", "yachting", "regatta", "boat racing", "powerboat racing", "windsurfing", "wind surfing", "kitesurfing", "kite surfing", "kiteboarding", "stand up paddleboarding", "stand-up paddleboarding", "paddleboarding", "sup", "surfing", "river surfing", "bodyboarding", "boogie boarding", "skimboarding", "wakeboarding", "water skiing", "waterskiing", "barefoot water skiing", "kneeboarding", "jet skiing", "jetskiing", "personal watercraft racing", "parasailing", "flyboarding", "hydroflight", "hydrofoil surfing", "foil surfing", "paddle surfing", "tubing", "water tubing", "canyoning", "canyoneering", "coasteering", "river trekking", "sport fishing", "fly fishing", "spearfishing", "aquathlon", "water basketball", "water volleyball", "beach water polo", "water aerobics", "aqua aerobics", "aquabiking", "aqua zumba", "ice swimming", "lifesaving sport", "surf lifesaving", "water rescue sport", "Schwimmen", "Freiwasserschwimmen", "Synchronschwimmen", "Kunstschwimmen", "Wasserspringen", "Turmspringen", "Wasserball", "Wasserballspiel", "Kanufahren", "Kanusport", "Kanurennsport", "Kanuslalom", "Kajakfahren", "Wildwasserkajak", "Rudern", "Drachenboot", "Drachenbootrennen", "Segeln", "Regattasegeln", "Surfen", "Wellenreiten", "Windsurfen", "Kitesurfen", "Stand-up-Paddling", "Stehpaddeln", "Wasserski", "Wakeboard", "Wasserskifahren", "Tauchen", "Sporttauchen", "Schnorcheln", "Unterwasserrugby", "Unterwasserhockey", "Jetski", "Wassermotorradrennen", "Wasserrettungssport", "Sportfischen", "Fliegenfischen"],["football", "soccer", "association football", "american football", "canadian football", "australian rules football", "gaelic football", "rugby", "rugby union", "rugby league", "rugby sevens", "flag football", "futsal", "indoor soccer", "beach soccer", "basketball", "3x3 basketball", "wheelchair basketball", "streetball", "netball", "fast5 netball", "volleyball", "beach volleyball", "snow volleyball", "sitting volleyball", "water volleyball", "water polo", "waterball", "water basketball", "handball", "team handball", "field handball", "beach handball", "american handball", "gaelic handball", "hockey", "field hockey", "indoor hockey", "floorball", "roller hockey", "street hockey", "ice hockey", "bandy", "rink bandy", "cricket", "baseball", "softball", "baseball5", "rounders", "pesapallo", "tee ball", "kickball", "wiffleball", "tennis", "table tennis", "ping pong", "badminton", "squash", "racquetball", "padel", "paddle tennis", "pickleball", "beach tennis", "crossminton", "speed badminton", "golf", "mini golf", "golfcross", "bowling", "ten-pin bowling", "nine-pin bowling", "lawn bowls", "bocce", "bocce ball", "boules", "petanque", "pétanque", "billiards", "pool", "snooker", "carom billiards", "dodgeball", "battle ball", "tchoukball", "korfball", "lacrosse", "field lacrosse", "box lacrosse", "hurling", "camogie", "fistball", "fives", "jai alai", "basque pelota", "frontenis", "xare", "valencian pilota", "sepak takraw", "sipa", "footvolley", "teqball", "bossaball", "roundnet", "spikeball", "four square", "tetherball", "kin-ball", "kin ball", "gaga ball", "gaga", "goalball", "crossnet", "cestoball", "cycle ball", "cycleball", "bicycle polo", "canoe polo", "kayak polo", "horseball", "polo", "polocrosse", "pushball", "ringball", "ring tennis", "ringtennis", "ultimate frisbee", "frisbee", "disc golf", "boccia", "bocce volo", "skittleball", "klootschieten", "shuffleboard", "croquet", "stickball", "paintball", "skee ball", "slamball", "flickerball", "hooverball", "newcomb ball", "patball", "downball", "wallball", "wireball", "wiffle ball", "whiffle ball", "baseketball", "basketball tennis", "football tennis", "table football", "foosball", "table soccer", "carom", "candlepin bowling", "duckpin bowling", "five-pin bowling", "crown green bowls", "lawn tennis", "platform tennis", "soft tennis", "real tennis", "paddleball", "paddle ball", "squash tennis", "underwater rugby", "underwater football", "Fußball", "Hallenfußball", "Rollstuhlbasketball", "Beachvolleyball", "Schneevolleyball", "Wasserball", "Wasserballspiel", "Wasserbasketball", "Beachhandball", "Feldhockey", "Hallenhockey", "Unihockey", "Eishockey", "Pesäpallo", "Tischtennis", "Pingpong", "Minigolf", "Kegeln", "Boule", "Billard", "Poolbillard", "Völkerball", "Faustball", "Pelota", "Vier gewinnt Ballspiel", "Kanu-Polo", "Kajak-Polo", "Pferdepolo", "Klootschießen", "Tischfußball", "Schlagball", "Brennball"],["football", "soccer", "association football", "american football", "canadian football", "australian rules football", "gaelic football", "rugby", "rugby union", "rugby league", "rugby sevens", "flag football", "futsal", "indoor soccer", "beach soccer", "basketball", "3x3 basketball", "wheelchair basketball", "streetball", "netball", "fast5 netball", "volleyball", "beach volleyball", "snow volleyball", "sitting volleyball", "water volleyball", "water polo", "waterball", "water basketball", "handball", "team handball", "field handball", "beach handball", "american handball", "gaelic handball", "hockey", "field hockey", "indoor hockey", "floorball", "roller hockey", "street hockey", "ice hockey", "bandy", "rink bandy", "cricket", "baseball", "softball", "baseball5", "rounders", "pesapallo", "tee ball", "kickball", "wiffleball", "tennis", "table tennis", "ping pong", "badminton", "squash", "racquetball", "padel", "paddle tennis", "pickleball", "beach tennis", "crossminton", "speed badminton", "golf", "mini golf", "golfcross", "bowling", "ten-pin bowling", "nine-pin bowling", "lawn bowls", "bocce", "bocce ball", "boules", "petanque", "pétanque", "billiards", "pool", "snooker", "carom billiards", "dodgeball", "battle ball", "tchoukball", "korfball", "lacrosse", "field lacrosse", "box lacrosse", "hurling", "camogie", "fistball", "fives", "jai alai", "basque pelota", "frontenis", "xare", "valencian pilota", "sepak takraw", "sipa", "footvolley", "teqball", "bossaball", "roundnet", "spikeball", "four square", "tetherball", "kin-ball", "kin ball", "gaga ball", "gaga", "goalball", "crossnet", "cestoball", "cycle ball", "cycleball", "bicycle polo", "canoe polo", "kayak polo", "horseball", "polo", "polocrosse", "pushball", "ringball", "ring tennis", "ringtennis", "ultimate frisbee", "frisbee", "disc golf", "boccia", "bocce volo", "skittleball", "klootschieten", "shuffleboard", "croquet", "stickball", "paintball", "skee ball", "slamball", "flickerball", "hooverball", "newcomb ball", "patball", "downball", "wallball", "wireball", "wiffle ball", "whiffle ball", "baseketball", "basketball tennis", "football tennis", "table football", "foosball", "table soccer", "carom", "candlepin bowling", "duckpin bowling", "five-pin bowling", "crown green bowls", "lawn tennis", "platform tennis", "soft tennis", "real tennis", "paddleball", "paddle ball", "squash tennis", "underwater rugby", "underwater football", "Fußball", "Hallenfußball", "Rollstuhlbasketball", "Beachvolleyball", "Schneevolleyball", "Wasserball", "Wasserballspiel", "Wasserbasketball", "Beachhandball", "Feldhockey", "Hallenhockey", "Unihockey", "Eishockey", "Pesäpallo", "Tischtennis", "Pingpong", "Minigolf", "Kegeln", "Boule", "Billard", "Poolbillard", "Völkerball", "Faustball", "Pelota", "Vier gewinnt Ballspiel", "Kanu-Polo", "Kajak-Polo", "Pferdepolo", "Klootschießen", "Tischfußball", "Schlagball", "Brennball"],["football", "soccer", "association football", "american football", "canadian football", "australian rules football", "gaelic football", "rugby", "rugby union", "rugby league", "rugby sevens", "flag football", "futsal", "indoor soccer", "beach soccer", "basketball", "3x3 basketball", "wheelchair basketball", "streetball", "netball", "fast5 netball", "volleyball", "beach volleyball", "snow volleyball", "sitting volleyball", "water volleyball", "water polo", "waterball", "water basketball", "handball", "team handball", "field handball", "beach handball", "american handball", "gaelic handball", "hockey", "field hockey", "indoor hockey", "floorball", "roller hockey", "street hockey", "ice hockey", "bandy", "rink bandy", "cricket", "baseball", "softball", "baseball5", "rounders", "pesapallo", "tee ball", "kickball", "wiffleball", "tennis", "table tennis", "ping pong", "badminton", "squash", "racquetball", "padel", "paddle tennis", "pickleball", "beach tennis", "crossminton", "speed badminton", "golf", "mini golf", "golfcross", "bowling", "ten-pin bowling", "nine-pin bowling", "lawn bowls", "bocce", "bocce ball", "boules", "petanque", "pétanque", "billiards", "pool", "snooker", "carom billiards", "dodgeball", "battle ball", "tchoukball", "korfball", "lacrosse", "field lacrosse", "box lacrosse", "hurling", "camogie", "fistball", "fives", "jai alai", "basque pelota", "frontenis", "xare", "valencian pilota", "sepak takraw", "sipa", "footvolley", "teqball", "bossaball", "roundnet", "spikeball", "four square", "tetherball", "kin-ball", "kin ball", "gaga ball", "gaga", "goalball", "crossnet", "cestoball", "cycle ball", "cycleball", "bicycle polo", "canoe polo", "kayak polo", "horseball", "polo", "polocrosse", "pushball", "ringball", "ring tennis", "ringtennis", "ultimate frisbee", "frisbee", "disc golf", "boccia", "bocce volo", "skittleball", "klootschieten", "shuffleboard", "croquet", "stickball", "paintball", "skee ball", "slamball", "flickerball", "hooverball", "newcomb ball", "patball", "downball", "wallball", "wireball", "wiffle ball", "whiffle ball", "baseketball", "basketball tennis", "football tennis", "table football", "foosball", "table soccer", "carom", "candlepin bowling", "duckpin bowling", "five-pin bowling", "crown green bowls", "lawn tennis", "platform tennis", "soft tennis", "real tennis", "paddleball", "paddle ball", "squash tennis", "underwater rugby", "underwater football", "Fußball", "Hallenfußball", "Rollstuhlbasketball", "Beachvolleyball", "Schneevolleyball", "Wasserball", "Wasserballspiel", "Wasserbasketball", "Beachhandball", "Feldhockey", "Hallenhockey", "Unihockey", "Eishockey", "Pesäpallo", "Tischtennis", "Pingpong", "Minigolf", "Kegeln", "Boule", "Billard", "Poolbillard", "Völkerball", "Faustball", "Pelota", "Vier gewinnt Ballspiel", "Kanu-Polo", "Kajak-Polo", "Pferdepolo", "Klootschießen", "Tischfußball", "Schlagball", "Brennball"],["alpine skiing", "skiing", "downhill skiing", "freestyle skiing", "mogul skiing", "ski cross", "ski jumping", "ski flying", "cross country skiing", "cross-country skiing", "nordic skiing", "nordic combined", "ski mountaineering", "skimo", "telemark skiing", "speed skiing", "extreme skiing", "heli skiing", "heliskiing", "ski orienteering", "ski ballet", "firngleiten", "fun carving", "monoski", "skibob", "snowboarding", "snowboard cross", "snowboard slopestyle", "snowboard halfpipe", "snowboard big air", "snowkiting", "snowshoeing", "snowmobiling", "snowmobile racing", "snow scooting", "snowscooting", "snow tubing", "sledding", "sleighing", "tobogganing", "luge", "bobsleigh", "bobsled", "skeleton", "ice hockey", "sledge hockey", "para ice hockey", "figure skating", "ice dancing", "speed skating", "short track speed skating", "short track", "curling", "ice stock sport", "ice stock", "broomball", "bandy", "rinkball", "ringette", "ice climbing", "ice cross downhill", "ice sailing", "ice yachting", "ice biking", "winter triathlon", "winter pentathlon", "dog sled racing", "dog sledding", "sled dog racing", "skijoring", "snow rugby", "snow polo", "snow cricket", "snow volleyball", "snow golf", "snow kayaking", "snowball fighting", "yukigassen", "winter swimming", "cold water surfing", "ice fishing", "ice racing", "ice speedway", "barrel jumping", "synchronized skating", "synchronised skating", "figure skating pairs", "bobsleighing", "ice skating", "skating", "ski racing", "biathlon", "biathlon relay", "Ski", "Skifahren", "Ski alpin", "Abfahrtslauf", "Freestyle-Skiing", "Buckelpiste", "Skicross", "Skispringen", "Skifliegen", "Skilanglauf", "Langlauf", "Nordische Kombination", "Skibergsteigen", "Skitourengehen", "Telemark", "Geschwindigkeitsskifahren", "Extremskifahren", "Ski-Orientierungslauf", "Fun-Carving", "Snowboard", "Snowboardcross", "Snowkiten", "Schneeschuhwandern", "Schneemobilrennen", "Snowscoot", "Snowtubing", "Schlittenfahren", "Rodeln", "Rennrodeln", "Bob", "Bobsport", "Eishockey", "Para-Eishockey", "Eiskunstlauf", "Eistanz", "Eisschnelllauf", "Shorttrack", "Eisstockschießen", "Eisklettern", "Eisrennen", "Eissegeln", "Eisbike", "Wintertriathlon", "Hundeschlittenrennen", "Skijöring", "Snowrugby", "Snowpolo", "Snowcricket", "Schneeballwerfen", "Winterbaden", "Winterschwimmen", "Eisschwimmen", "Eisangeln", "Eisspeedway"],['small'],['loud'],['slow'],['boring'],['dangerous'],['difficult','hard'],['bad'],['unfit'],['tough'],['wood','woods'],['trip'],['climb'],['rules']],
 2:[['outdoor'],['dangerous'],['equipment'],['safe'],['patient'],['talented'],['competitive'],['successful'],['cheeky'],['exhausted']]
};
const VOCAB_WORK_REVIEW_PROMPTS={
 1:[
  'Name a water sport.', 'Name a water sport.', 'Name a water sport.',
  'Name a ball sport.', 'Name a ball sport.', 'Name a ball sport.',
  'Name a winter sport.',
  ...['big','quiet','quick','interesting','safe','easy','good','fit'].map(word=>`Write the opposite of “${word}”.`),
  'Complete the sentence: Rugby is a very fast and ___ sport.',
  'Complete the sentence: There are lots of trees in the ___.',
  'Complete the sentence: Let’s take a ___ to the mountains next weekend.',
  'Complete the sentence: You can ___ up a mountain or a tree.',
  'Complete the sentence: To find out what you can or can’t do in a sport, you have to learn the ___. '
 ],
 2:[
  'Julie’s message: “You know I love ___ (Freiluft-) activities, so I tried canoeing last weekend.”',
  'Julie’s message: “The trip wasn’t ___ (gefährlich), of course …”',
  'Julie’s message: “We had to wear special ___ (Ausrüstung) …”',
  'Julie’s message: “… to keep us ___ (sicher).”',
  'Julie’s message: “We had a friendly and ___ (geduldig) instructor.”',
  'Julie’s message: “She said I was very ___ (begabt).”',
  'Julie’s message: “She’s a really ___ (leistungsorientiert) girl …”',
  'Julie’s message: “… always wants to be most ___ (erfolgreich).”',
  'Julie’s message: “She was even ___ (frech) to me.”',
  'Julie’s message: “In the evening I was ___ (erschöpft) too …”'
 ]
};
const VOCAB_WORK_STATION2_REVIEW_PROMPTS={
 1:[
  'Picture 1: What is the first-aid item?',
  'Picture 2: What is the first-aid item?',
  'Picture 3: What is the first-aid item?',
  'Picture 4: What is the first-aid item?',
  'Picture 5: What is the first-aid item?',
  'Picture 6: What is the first-aid item?',
  'Complete: “There has been an ___ . We must call an ambulance!”',
  'Complete: “When I cut my finger, it started to ___ badly.”',
  'Complete: “Your ___ is a part of your leg.”',
  'Complete: “When you ___ your ankle, you should put a bandage on it.”',
  'Complete: “Don’t ___ your hand when you take it out.”',
  'Complete: “Call 999 for the ___ services in the UK.”'
 ],
 2:[
  'Choose the right verb: You ___ an accident. (have / make)',
  'Choose the right verb: You ___ the operator. (invite / call)',
  'Choose the right verb: You ___ your name on the phone. (give / ask)',
  'Choose the right verb: You ___ where you are. (speak / say)',
  'Choose the right verb: You ___ the hurt person. (stay with / wait for)',
  'Choose the right verb: You ___ a person to hospital. (take / bring)',
  'Name an emergency service: 1',
  'Name an emergency service: 2',
  'Name an emergency service: 3',
  'Name an emergency service: 4'
 ]
};
function vocabWorkReviewData(exercise,index){
 const id=String(exercise),i=Number(index),station2=id.match(/^english_vocab_work_station2_page(\d+)$/),station1=id.match(/^english_vocab_work_page(\d+)$/);
 if(station2){const page=Number(station2[1]);return {prompt:VOCAB_WORK_STATION2_REVIEW_PROMPTS[page]?.[i]||`Vokabelarbeit · Station 2 · Seite ${page} · Aufgabe ${i+1}`,instruction:page===1?'Name the first-aid item or complete the sentence.':'Complete the sentences or name the emergency services.'};}
 if(station1){const page=Number(station1[1]);return {prompt:VOCAB_WORK_REVIEW_PROMPTS[page]?.[i]||`Vokabelarbeit · Station 1 · Seite ${page} · Aufgabe ${i+1}`,instruction:page===2?'Complete Julie’s message with the right words.':'Complete the vocabulary exercise.'};}
 return null;
}
async function autoCheckVocabWorkInput(station,input){
 if(!input||!soloName||!learningTimeIsOpen())return;
 const index=Number(station===1?input.dataset.vocabwork:input.dataset.vocabworkS2);
 const page=station===1?vocabWorkCheckedPage:vocabWorkStation2CheckedPage;
 const answers=station===1?VOCAB_WORK_ANSWERS[page]:VOCAB_WORK_STATION2_ANSWERS[page];
 const values=station===1?vocabWorkCollect(false):vocabWorkStation2Collect(false);
 const submittedAnswer=String(input.value||'').trim(),accepted=answers?.[index];
 if(!submittedAnswer||!accepted)return;
 const correct=accepted.some(value=>grammarNormalize(value)===grammarNormalize(submittedAnswer));
 const exercise=station===1?'english_vocab_work_page'+page:'english_vocab_work_station2_page'+page;
 const topic='Vokabelarbeit · Station '+station+' · Seite '+page,review=vocabWorkReviewData(exercise,index);
 const saved=await recordLearningError(soloName,'english',exercise,index,topic,{prompt:review?.prompt||topic+' · Aufgabe '+(index+1),instruction:review?.instruction||'Complete the vocabulary exercise.',accepted,submittedAnswer},correct);
 if(saved){
  touchLearningActivity(soloName,exercise,{taskTitle:topic,status:'Eingabe automatisch geprüft',draftAnswers:values.map(value=>String(value||''))});
  scheduleVocabWorkDraftSync(station,page);
 }
}
async function recordVocabWorkErrors(exercise,topic,answers,values){const saved=await Promise.all(answers.map((accepted,index)=>{const answer=String(values[index]||'').trim();if(!answer)return true;const correct=accepted.some(value=>grammarNormalize(value)===grammarNormalize(answer)),review=vocabWorkReviewData(exercise,index);return recordLearningError(soloName,'english',exercise,index,topic,{prompt:review?.prompt||`${topic} · Aufgabe ${index+1}`,instruction:review?.instruction||'Complete the vocabulary exercise.',accepted,submittedAnswer:answer},correct);}));return saved.every(Boolean);}
async function vocabWorkCheck(){
 const page=vocabWorkCheckedPage;if(!page||!soloName)return;vocabWorkCollect(false);
 const values=vocabWorkLoad(page),answers=VOCAB_WORK_ANSWERS[page],allFilled=answers.every((_,i)=>String(values[i]||'').trim());
 if(!allFilled){msg('Bitte erst alle Antworten eintragen.',true);return;}
 cancelVocabWorkDraftSync(1,page);
 await (vocabWorkDraftQueues[`1_${page}`]||Promise.resolve());
 const normalized=values.map(grammarNormalize),correct=answers.reduce((sum,accepted,i)=>sum+(accepted.some(answer=>grammarNormalize(answer)===normalized[i])?1:0),0),now=Date.now();
 const result={name:soloName,activity:`vocabWork${page}`,done:answers.length,total:answers.length,correct,score:correct,maxScore:answers.length,finished:true,draftAnswers:values.map(value=>String(value||'')),updatedAt:now,timestamp:now};
 if(db&&uid){const exercise=`english_vocab_work_page${page}`,topic=`Vokabelarbeit · Station 1 · Seite ${page}`;touchLearningActivity(soloName,exercise,{taskTitle:topic,done:answers.length,total:answers.length,score:correct,maxScore:answers.length,finished:true,status:'Ergebnis geprüft',draftAnswers:result.draftAnswers});if(!await recordVocabWorkErrors(exercise,topic,answers,values)){msg('Fehler konnten nicht sicher gespeichert werden. Bitte Verbindung prüfen und erneut auswerten.',true);return;}void set(ref(db,`englishSeriesResults/${uid}/${soloName}/vocabWork${page}`),result).then(()=>{try{localStorage.setItem(vocabWorkResultKey(page),JSON.stringify({correct,total:answers.length}));localStorage.removeItem(vocabWorkKey(page));}catch{}vocabWorkPage(page,true,`${correct} von ${answers.length} richtig · Ergebnis gespeichert`);}).catch(e=>{try{localStorage.setItem(vocabWorkResultKey(page),JSON.stringify({correct,total:answers.length}));}catch{}vocabWorkPage(page,true,`${correct} von ${answers.length} richtig · Ergebnis gespeichert`);msg('Punkte-Ergebnis konnte nicht separat gespeichert werden; Antworten und Wiederholfehler wurden übertragen. '+e.message,true);});}
 else msg('Verbindung wird hergestellt. Bitte gleich noch einmal prüfen.',true);
}
function vocabWorkRetry(){const page=vocabWorkCheckedPage;if(!page||!soloName)return;try{localStorage.removeItem(vocabWorkKey(page));localStorage.removeItem(vocabWorkResultKey(page));}catch{}vocabWorkPage(page);}

function vocabWorkStation2Key(page){return `vb2vocabwork_${soloName}_station2_page${page}`;}
function vocabWorkStation2ResultKey(page){return `vb2vocabwork_result_${soloName}_station2_page${page}`;}
function vocabWorkStation2SavedResult(page){try{return JSON.parse(localStorage.getItem(vocabWorkStation2ResultKey(page))||'null');}catch{return null;}}
function vocabWorkStation2Load(page){try{const x=JSON.parse(localStorage.getItem(vocabWorkStation2Key(page))||'[]');return Array.isArray(x)?x:[];}catch{return [];}}
function vocabWorkStation2Input(page,index,label,width='100%'){
 const value=vocabWorkStation2Load(page)[index]||'';
 return `<input data-vocabwork-s2="${index}" aria-label="${esc(label)}" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(value)}" style="width:${width};min-width:0;min-height:44px;margin:5px 0 8px;padding:9px 11px;border:2px solid #5c7696;border-radius:9px;background:#fff;color:#172337">`;
}
let vocabWorkStation2CheckedPage=0;
function vocabWorkStation2Page(page,checked=false,resultText=''){
 if(!soloName){soloChooseName();return;}
 if(!checked){const saved=vocabWorkStation2SavedResult(page);if(saved&&Number.isFinite(Number(saved.correct))){checked=true;resultText=`${saved.correct} von ${saved.total} richtig · Ergebnis gespeichert`;}}
 vocabWorkStation2CheckedPage=page;
 void recordLearningActivity(soloName,`english_vocab_work_station2_page${page}`);
 if(checked){app.innerHTML=card(`<h2>🩹 Vokabelarbeit · Station 2 · Seite ${page}</h2><p class="muted">${esc(soloName)} · Vocabulary</p><p class="good"><strong>${esc(resultText)}</strong></p><p class="muted">Die alten Antworten sind gelöscht. Dein Ergebnis bleibt in der Übersicht erhalten.</p>`)+card(`<div class="buttons">${btn('🔄 Noch einmal üben','vocabWorkStation2Retry')}${btn('Zurück zur Englisch-Auswahl','vocabWorkBack','alt')}</div>`);window.scrollTo(0,0);return;}
 const result=checked?`<p class="good"><strong>${esc(resultText)}</strong></p>`:'';
 const back=card(`<div class="solo-actions">${btn('Zurück zur Englisch-Auswahl','vocabWorkBack','alt')}</div>`);
 if(page===1){
  const pics=[['./station2-plaster.png','Bild 1'],['./station2-bandage.jpg','Bild 2'],['./station2-ambulance.jpg','Bild 3'],['./station2-tooth.png','Bild 4'],['./station2-tablet.png','Bild 5'],['./station2-cast.jpg','Bild 6']];
  const images=pics.map(([src,label],i)=>`<div class="solo-game" style="margin:0;padding:10px;text-align:center"><img src="${src}" alt="${label} aus Aufgabe 1" style="display:block;width:100%;height:128px;object-fit:contain;background:#fff;border-radius:10px;padding:6px"><label style="display:block;font-weight:700">${i+1}. ${vocabWorkStation2Input(1,i,`Aufgabe 1 · ${label}`)}</label></div>`).join('');
  const sentences=[
   `1. “Look, there has been an ${vocabWorkStation2Input(1,6,'Aufgabe 2 · Satz 1','clamp(120px,30vw,220px)')}. We must call an ambulance!”`,
   `2. When I cut my finger, it started to ${vocabWorkStation2Input(1,7,'Aufgabe 2 · Satz 2','clamp(120px,30vw,220px)')} badly.`,
   `3. Your ${vocabWorkStation2Input(1,8,'Aufgabe 2 · Satz 3','clamp(120px,30vw,220px)')} is a part of your leg.`,
   `4. When you ${vocabWorkStation2Input(1,9,'Aufgabe 2 · Satz 4','clamp(120px,30vw,220px)')} your ankle, you should put a bandage on it.`,
   `5. “Yummy! Our pizza is ready. Let’s take it out.” – “Be careful! It’s hot. Don’t ${vocabWorkStation2Input(1,10,'Aufgabe 2 · Satz 5','clamp(120px,30vw,220px)')} your hand when you take it out.”`,
   `6. Call 999 for the ${vocabWorkStation2Input(1,11,'Aufgabe 2 · Satz 6','clamp(120px,30vw,220px)')} services in the UK.`
  ].map(x=>`<p style="line-height:1.8;margin:14px 0">${x}</p>`).join('');
   app.innerHTML=card(`<h2>🩹 Vokabelarbeit · Station 2 · Seite 1</h2><p class="muted">${esc(soloName)} · Vocabulary</p><section class="solo-section"><h3>1. What is it? Write the right word under each picture.</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px">${images}</div></section><section class="solo-section"><h3>2. Complete the sentences with the right words.</h3><p><em>Example:</em> I have a sore throat. I need my scarf.</p>${sentences}</section>${result}<p class="small muted">Jede Eingabe wird sofort online angezeigt. „Prüfen“ ist nur für die Punkteauswertung nötig.</p><div class="buttons">${btn('✅ Antworten auswerten','vocabWorkStation2Check')}</div>`)+back;
 }else{
  const verbs=[
   `1. You ${vocabWorkStation2Input(2,0,'Aufgabe 3 · Satz 1','clamp(120px,30vw,220px)')} (have / make) an accident.`,
   `2. You ${vocabWorkStation2Input(2,1,'Aufgabe 3 · Satz 2','clamp(120px,30vw,220px)')} (invite / call) the operator.`,
   `3. You ${vocabWorkStation2Input(2,2,'Aufgabe 3 · Satz 3','clamp(120px,30vw,220px)')} (give / ask) your name on the phone.`,
   `4. You ${vocabWorkStation2Input(2,3,'Aufgabe 3 · Satz 4','clamp(120px,30vw,220px)')} (speak / say) where you are.`,
   `5. You ${vocabWorkStation2Input(2,4,'Aufgabe 3 · Satz 5','clamp(120px,30vw,220px)')} (stay with / wait for) the hurt person.`,
   `6. You ${vocabWorkStation2Input(2,5,'Aufgabe 3 · Satz 6','clamp(120px,30vw,220px)')} (take / bring) a person to hospital.`
  ].map(x=>`<p style="line-height:1.8;margin:14px 0">${x}</p>`).join('');
  const services=['P','F','A','C'].map((letter,i)=>`<label style="display:flex;align-items:center;gap:8px;margin:12px 0;font-weight:700"><span>${i+1}.</span><strong style="font-size:1.25rem;color:#fff">${letter}</strong>${vocabWorkStation2Input(2,6+i,`Aufgabe 4 · Emergency service ${i+1}`)}</label>`).join('');
   app.innerHTML=card(`<h2>🩹 Vokabelarbeit · Station 2 · Seite 2</h2><p class="muted">${esc(soloName)} · Vocabulary</p><section class="solo-section"><h3>3. Put in the right verb.</h3>${verbs}</section><section class="solo-section"><h3>4. Name the four emergency services in the UK.</h3>${services}</section>${result}<p class="small muted">Jede Eingabe wird sofort online angezeigt. „Prüfen“ ist nur für die Punkteauswertung nötig.</p><div class="buttons">${btn('✅ Antworten auswerten','vocabWorkStation2Check')}</div>`)+back;
 }
 void scheduleVocabWorkDraftSync(2,page);window.scrollTo(0,0);
}
function vocabWorkStation2Collect(sync=true){
 const first=document.querySelector('[data-vocabwork-s2]');if(!first||!soloName)return;
 const page=vocabWorkStation2CheckedPage,previous=vocabWorkStation2Load(page),values=[...previous],times=vocabWorkDraftTimesRead(2,page),now=Date.now();
 document.querySelectorAll('[data-vocabwork-s2]').forEach(input=>{values[Number(input.dataset.vocabworkS2)]=input.value;});
 values.forEach((answer,index)=>{if(String(answer||'')!==String(previous[index]||''))times[index]=now;});
 try{localStorage.setItem(vocabWorkStation2Key(page),JSON.stringify(values));localStorage.setItem(vocabWorkDraftTimesKey(2,page),JSON.stringify(times));}catch{}
 if(sync)scheduleVocabWorkDraftSync(2,page);
 return values;
}
const VOCAB_WORK_STATION2_ANSWERS={
 1:[['plaster'],['bandage'],['ambulance'],['tooth'],['tablet','medicine','tablet/medicine','tablet / medicine'],['cast'],['accident'],['bleed'],['knee'],['sprain','twist','hurt'],['burn'],['emergency']],
 2:[['have'],['call'],['give'],['say'],['stay with'],['take'],['police'],['fire brigade'],['ambulance'],['coastguard','coast guard']]
};
async function vocabWorkStation2Check(){
 const page=vocabWorkStation2CheckedPage;if(!page||!soloName)return;vocabWorkStation2Collect(false);
 const values=vocabWorkStation2Load(page),answers=VOCAB_WORK_STATION2_ANSWERS[page];
 if(!answers.every((_,i)=>String(values[i]||'').trim())){msg('Bitte erst alle Antworten eintragen.',true);return;}
 cancelVocabWorkDraftSync(2,page);
 await (vocabWorkDraftQueues[`2_${page}`]||Promise.resolve());
 const normalized=values.map(grammarNormalize),correct=answers.reduce((sum,accepted,i)=>sum+(accepted.some(answer=>grammarNormalize(answer)===normalized[i])?1:0),0),now=Date.now();
 const result={name:soloName,activity:`vocabWorkStation2Page${page}`,done:answers.length,total:answers.length,correct,score:correct,maxScore:answers.length,finished:true,draftAnswers:values.map(value=>String(value||'')),updatedAt:now,timestamp:now};
 if(db&&uid){const exercise=`english_vocab_work_station2_page${page}`,topic=`Vokabelarbeit · Station 2 · Seite ${page}`;touchLearningActivity(soloName,exercise,{taskTitle:topic,done:answers.length,total:answers.length,score:correct,maxScore:answers.length,finished:true,status:'Ergebnis geprüft',draftAnswers:result.draftAnswers});if(!await recordVocabWorkErrors(exercise,topic,answers,values)){msg('Fehler konnten nicht sicher gespeichert werden. Bitte Verbindung prüfen und erneut auswerten.',true);return;}void set(ref(db,`englishSeriesResults/${uid}/${soloName}/vocabWorkStation2Page${page}`),result).then(()=>{try{localStorage.setItem(vocabWorkStation2ResultKey(page),JSON.stringify({correct,total:answers.length}));localStorage.removeItem(vocabWorkStation2Key(page));}catch{}vocabWorkStation2Page(page,true,`${correct} von ${answers.length} richtig · Ergebnis gespeichert`);}).catch(e=>{try{localStorage.setItem(vocabWorkStation2ResultKey(page),JSON.stringify({correct,total:answers.length}));}catch{}vocabWorkStation2Page(page,true,`${correct} von ${answers.length} richtig · Ergebnis gespeichert`);msg('Punkte-Ergebnis konnte nicht separat gespeichert werden; Antworten und Wiederholfehler wurden übertragen. '+e.message,true);});}
 else msg('Verbindung wird hergestellt. Bitte gleich noch einmal prüfen.',true);
}
function vocabWorkStation2Retry(){const page=vocabWorkStation2CheckedPage;if(!page||!soloName)return;try{localStorage.removeItem(vocabWorkStation2Key(page));localStorage.removeItem(vocabWorkStation2ResultKey(page));}catch{}vocabWorkStation2Page(page);}


function soloStart(b){if(!resetReady){msg('Bitte kurz auf den Reset-Abgleich warten.',true);return;}const previous=soloSaved(b);solo={battle:b,index:0,score:0,finished:false,wrong:[],review:false,reviewPos:0,mistakes:cleanMistakes(previous?.mistakes)};void recordLearningActivity(soloName,`english_vocab_battle${b+1}`);soloSave();soloQuestion();}
function soloResume(b){if(!resetReady){msg('Bitte kurz auf den Reset-Abgleich warten.',true);return;}solo=soloSaved(b);if(!solo){soloStart(b);return;}void recordLearningActivity(soloName,`english_vocab_battle${b+1}`);void syncSolo();if(solo.finished)soloFinished();else soloQuestion();}
function soloQuestion(){if(!solo)return;startSoloHeartbeat();const b=solo.battle;
 if(!solo.review&&solo.index>=30){if(solo.wrong.length){solo.review=true;solo.reviewPos=0;soloSave();}else{soloFinished();return;}}
 if(solo.review&&!solo.wrong.length){soloFinished();return;}
 const i=solo.review?solo.wrong[solo.reviewPos]:solo.index,q=BATTLES[b]?.[i];
 if(!q){msg('Frage konnte nicht geladen werden.',true);return;}
 const title=solo.review?`🔁 Wiederholung · ${solo.wrong.length} Wörter offen`:`Frage ${solo.index+1}/30`;
 app.innerHTML=card(`<h2>${esc(soloName)} · Vokabeln ${b+1}</h2><p>${title} · ${solo.score} Punkte</p><div class="bar"><div class="fill" style="width:${solo.index/30*100}%"></div></div><h2>${esc(q.q)}</h2><div class="answers">${q.options.map((o,j)=>`<button data-soloanswer="${j}">${esc(o)}</button>`).join('')}</div>`)+card(btn('Zur Vokabelauswahl','solo','alt'));
}
async function soloAnswer(i){if(!solo||solo.finished)return;const reviewing=solo.review;const questionIndex=reviewing?solo.wrong[solo.reviewPos]:solo.index;
 const q=BATTLES[solo.battle]?.[questionIndex];if(!q||!Number.isInteger(i)||i<0||i>=q.options.length)return;
 // Sofort deaktivieren, damit Doppeltippen keine Fragen überspringt.
 document.querySelectorAll('[data-soloanswer]').forEach(el=>el.disabled=true);
 const ok=i===q.correct;
 const saved=await recordLearningError(soloName,'english',`english_vocab_battle${solo.battle+1}`,questionIndex,`Vokabeln ${solo.battle+1}`,{...q,submittedAnswer:q.options?.[i]??String(i)},ok);if(!saved){msg('Antwort konnte nicht gespeichert werden. Bitte Verbindung prüfen und noch einmal eingeben.',true);soloQuestion();return;}
 if(!ok){solo.mistakes=cleanMistakes(solo.mistakes);solo.mistakes[questionIndex]=(solo.mistakes[questionIndex]||0)+1;}
 if(reviewing){if(ok){solo.wrong.splice(solo.reviewPos,1);if(solo.reviewPos>=solo.wrong.length)solo.reviewPos=0;}
 else if(solo.wrong.length>1)solo.reviewPos=(solo.reviewPos+1)%solo.wrong.length;
 }else{if(ok)solo.score+=10;else if(!solo.wrong.includes(questionIndex))solo.wrong.push(questionIndex);solo.index++;}
 soloSave();
 const remaining=solo.wrong.length;
 app.innerHTML=card(`<h2>${ok?'✅ Richtig!':'❌ Leider falsch'}</h2><p>${ok?'Gut gemacht!':'Die richtige Lösung findest du im Fehlertraining unter „Das muss ich noch lernen“.'}</p><p>Deine Punkte: ${solo.score} von 300</p>${reviewing?`<p>🔁 Noch ${remaining} ${remaining===1?'Wort':'Wörter'} zum Üben.</p>`:''}${btn('Weiter ➜','soloNext')}`);
}
function soloNext(){if(!solo)return;soloQuestion();}
function soloFinished(){if(!solo)return;stopSoloHeartbeat();solo.finished=true;solo.index=30;solo.wrong=[];solo.review=false;solo.reviewPos=0;soloSave();app.innerHTML=card(`<h2>🏆 Vokabeln ${solo.battle+1} abgeschlossen!</h2><p>Alle Wörter wurden richtig geübt.</p><p class="score">${solo.score} von 300 Punkten</p>${btn('Vokabeln erneut lernen',`soloStart${solo.battle}`)}`)+card(btn('Andere Vokabeln auswählen','solo','alt'));}

function listeningKey(){return `vb2listen_${soloName}_unit2`;}
function listenLoad(){try{const s=JSON.parse(localStorage.getItem(listeningKey())||'null');if(!s||!Number.isInteger(s.index)||s.index<0||s.index>LISTENING_QUESTIONS.length)return null;s.mistakes=cleanMistakes(s.mistakes);return s;}catch{return null;}}
function listenSave(){if(!listeningRun||!soloName)return;listeningRun.updatedAt=Date.now();localStorage.setItem(listeningKey(),JSON.stringify(listeningRun));touchLearningActivity(soloName,'english_listening',{done:listeningRun.index,total:LISTENING_QUESTIONS.length,score:listeningRun.score||0,finished:!!listeningRun.finished,status:'Listening-Fortschritt live'});void syncListeningProgress();}
async function syncListeningProgress(){if(!db||!uid||!soloName||!listeningRun)return;const run=listeningRun,now=Date.now();try{await set(ref(db,`soloProgress/${uid}/${soloName}/listeningUnit2`),{done:run.index,total:LISTENING_TOTAL_POINTS,totalQuestions:LISTENING_QUESTIONS.length,score:run.score||0,finished:!!run.finished,mistakes:cleanMistakes(run.mistakes),runId:run.runId,updatedAt:now,timestamp:now});listeningSyncWarned=false;}catch(e){if(!listeningSyncWarned){listeningSyncWarned=true;msg('Listening bleibt auf diesem Handy gespeichert; Online-Speicherung ist gerade nicht verfügbar.',true);}}}
function listenStart(){const old=listenLoad();listeningRun={index:0,score:0,finished:false,mistakes:cleanMistakes(old?.mistakes),runId:`solo-${Date.now()}`};void recordLearningActivity(soloName,'english_listening');listenSave();listenQuestion();}
function listenResume(){listeningRun=listenLoad();if(!listeningRun){listenStart();return;}void recordLearningActivity(soloName,'english_listening');if(listeningRun.finished){listenFinish();return;}listenQuestion();}
function listenQuestion(){if(!listeningRun)return;if(listeningRun.index>=LISTENING_QUESTIONS.length){listenFinish();return;}const q=LISTENING_QUESTIONS[listeningRun.index];app.innerHTML=card(`<h2>🎧 ${esc(soloName)} · Listening · Aufgabe ${q.task}</h2><p>Activity weekend in Cardiff · Teil ${listeningRun.index+1} von ${LISTENING_QUESTIONS.length} · ${(listeningRun.score||0)/10} von ${LISTENING_TOTAL_POINTS} Punkten</p><audio controls preload="none" style="width:100%"><source src="./rl3_track3.mp3" type="audio/mpeg">Dein Browser unterstützt die Audiowiedergabe nicht.</audio><p class="muted">Höre dir den Beitrag an. Du kannst die Aufnahme erneut starten.</p><p class="muted">${esc(q.instruction||'')}</p>${listeningTaskImage(q.task)}<h3>${esc(q.q)}</h3>${listeningControls(q,'solo',false)}<button data-listening-submit="solo">Antwort prüfen</button>`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));}
function listenAnswer(value){if(!listeningRun||listeningRun.finished)return;const q=LISTENING_QUESTIONS[listeningRun.index];if(!q)return;const ok=listeningIsCorrect(q,value);void recordLearningError(soloName,'english','english_listening',listeningRun.index,'Listening · Activity weekend in Cardiff',{...q,submittedAnswer:typeof value==='string'?value:JSON.stringify(value)},ok);if(ok)listeningRun.score+=10*q.points;else listeningRun.mistakes[listeningRun.index]=(listeningRun.mistakes[listeningRun.index]||0)+1;listeningRun.index++;listenSave();app.innerHTML=card(`<h2>${ok?'✅ Richtig!':'❌ Leider falsch'}</h2><p>${ok?'Gut gemacht!':'Die Lösung findest du im Fehlertraining unter „Das muss ich noch lernen“.'}</p><p>${listeningRun.score/10} von ${LISTENING_TOTAL_POINTS} Punkten</p>${btn('Weiter ➜','listenNext')}`);}
function listenFinish(){if(!listeningRun)return;listeningRun.finished=true;listeningRun.index=LISTENING_QUESTIONS.length;listenSave();app.innerHTML=card(`<h2>🏆 Listening geschafft!</h2><p>Activity weekend in Cardiff</p><p class="score">${listeningRun.score/10} von ${LISTENING_TOTAL_POINTS} Punkten</p>${btn('Listening wiederholen','listenStart')}`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));}
function listenNext(){listenQuestion();}

const READING_HEADINGS=[
 {text:'The way up',correct:'3'},
 {text:'Like real eyes',correct:'4'},
 {text:'Adventure in the park',correct:'2'},
 {text:'The king’s family',correct:'-'},
 {text:'History at school',correct:'1'}
];
const READING_STATEMENTS=[
 ['Mr Oldman is a teacher at Llanelli Southwest School.','right'],
 ['He collects old clocks too.','not'],
 ['Cardiff is the capital of Wales.','right'],
 ['It rained all the time during their day trip.','wrong'],
 ['There were five real knights in the park.','wrong'],
 ['One of them looked like Shakespeare.','not'],
 ['The clock tower was hard to climb.','right'],
 ['The students saw a real wild animal on the wall.','wrong']
];
const readingKey=()=>`vb2reading_${soloName}_cardiff_castle`;
function readingLoad(){try{return JSON.parse(localStorage.getItem(readingKey())||'null')||{matches:[],truth:[],answers:['',''],guestbook:'',own4:0,showSamples:false,checked:false};}catch{return {matches:[],truth:[],answers:['',''],guestbook:'',own4:0,showSamples:false,checked:false};}}
function readingSave(s=readingLoad()){if(!soloName)return;try{localStorage.setItem(readingKey(),JSON.stringify(s));}catch{}void syncReadingLearningProgress(s);}
function readingDraftAnswers(s){return [...(s.matches||[]).map(String),...(s.truth||[]).map(String),...(s.answers||[]).map(String),String(s.guestbook||'')];}
function readingDraftPrompts(){return [...READING_HEADINGS.map(item=>item.text),...READING_STATEMENTS.map(item=>item[0]),'Reading · Antwort 1','Reading · Antwort 2','Reading · Antwort 3','Reading · Gästebucheintrag'];}
async function syncReadingLearningProgress(s){
 if(!db||!uid||!soloName)return;
 const matches=READING_HEADINGS.filter((h,i)=>h.correct!=='-'&&String(s.matches?.[i]||'').trim()).length,truth=(s.truth||[]).filter(Boolean).length,done=matches+truth,result=readingResult(s),writingDone=[...(s.answers||[]),s.guestbook||''].filter(x=>String(x).trim()).length,now=Date.now(),draftAnswers=readingDraftAnswers(s),draftUpdatedAt=Array.isArray(s.draftUpdatedAt)?s.draftUpdatedAt:[];
 try{
  await set(ref(db,'soloProgress/'+uid+'/'+soloName+'/readingCardiff'),{done,total:12,score:(result.matches+result.truth)*10,writingDone:Math.min(3,writingDone),writingTotal:3,finished:done>=12&&writingDone>=3,checked:!!s.checked,draft:{matches:s.matches||[],truth:s.truth||[],answers:s.answers||[],guestbook:s.guestbook||'',own4:Number(s.own4)||0},draftAnswers,draftUpdatedAt,updatedAt:now,timestamp:now});
  touchLearningActivity(soloName,'english_reading',{taskTitle:'Reading · A trip to Cardiff Castle',done,total:12,writingDone:Math.min(3,writingDone),status:'Antworten automatisch gespeichert',draftAnswers,draftUpdatedAt,draftPrompts:readingDraftPrompts()});
  readingLearningSyncWarned=false;instantSyncOk();
 }catch(e){instantSyncError('Reading konnte gerade nicht live übertragen werden: '+e.message);}
}
function readingLearn(){if(!soloName){soloNameReturn='reading';soloChooseName();return;}readingLearnHome();}
function readingLearnHome(){if(!soloName){readingLearn();return;}solo=null;void recordLearningActivity(soloName,'english_reading');readingSave(readingLoad());readingRender();}
function readingRender(){
 const s=readingLoad(),matches=READING_HEADINGS.map((h,i)=>`<div class="solo-game"><div class="row"><strong>${esc(h.text)}</strong><label style="min-width:130px">Paragraph<select data-reading-match="${i}" style="margin:4px 0 0;padding:9px"><option value="">Choose …</option>${['1','2','3','4','-'].map(n=>`<option value="${n}" ${s.matches?.[
i]===n?'selected':''}>${n==='-'?'No match':n}</option>`).join('')}</select></label></div>${s.checked?`<p class="${s.matches?.[i]===h.correct?'good':'error'}">${s.matches?.[i]===h.correct?'✅ Correct':'❌ Not correct yet'}</p>`:''}</div>`).join('');
 const statements=READING_STATEMENTS.map(([text,correct],i)=>`<div class="solo-game"><p><strong>${i+1}.</strong> ${esc(text)}</p><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px">${[['right','Right'],['wrong','Wrong'],['not','Not in the text']].map(([value,label])=>`<label style="display:flex;align-items:center;justify-content:center;gap:5px;padding:8px 4px;border:1px solid #62779b;border-radius:10px;background:rgba(15,20,49,.3);font-size:clamp(12px,3.5vw,15px)"><input type="radio" name="reading-truth-${i}" data-reading-truth="${i}" value="${value}" ${s.truth?.[i]===value?'checked':''} style="width:auto;min-height:0;margin:0;accent-color:#30efff">${label}</label>`).join('')}</div>${s.checked?`<p class="${s.truth?.[i]===correct?'good':'error'}">${s.truth?.[i]===correct?'✅ Correct':'❌ Not correct yet'}</p>`:''}</div>`).join('');
 const result=s.checked?readingResult(s):null;

 app.innerHTML=card(`<h2>📖 ${esc(soloName)} · Reading</h2><p class="solo-note">Reading · A trip to Cardiff Castle · Unit 2</p><article class="solo-game"><h3>Llanelli Southwest School</h3><p><u>Our class trip to Cardiff Castle</u></p><h4>[1]</h4><p>Everyone at our school knows that our History teacher, Mr Oldman, is interested in history. But did you know that Mr Oldman also owns a private collection of knight’s armour and other things from the past? He even has a 34-year-old car. What a crazy hobby! We found out about that in our History lessons during the last two weeks. We learned a lot about knights, castles, swords and armour too. We even put on costumes in class! It was really exciting and great fun. Finally our class went on a day trip to visit Cardiff Castle.</p><img src="./reading-cardiff-castle.jpg" alt="Cardiff Castle" style="display:block;width:100%;max-height:220px;object-fit:contain;border-radius:12px;margin:12px 0"><h4>[2]</h4><p>Cardiff Castle is in the city centre of the Welsh capital. There are lots of big trees and colourful plants in the park around it. When we arrived there, the weather was nice and sunny. First we had a break in the park and enjoyed our picnic. Suddenly we saw a knight in armour ride through the park. Two knights were behind him and shouted some strange words. Two other knights jousted with each other. It looked so real! Mr Oldman said the actors were practising for a play by Shakespeare.</p><h4>[3]</h4><p>Cardiff Castle is about 2,000 years old. It has dark corridors and a tall clock tower. We went up to the tower: There are lots of small steps and it was difficult to walk up. Mr Oldman was happy that no one fell down or got hurt or got lost. At the end Mr Oldman himself hit his head. But it wasn’t too bad. He just needed a plaster.</p><img src="./reading-clock-tower.jpg" alt="Clock tower at Cardiff Castle" style="display:block;width:min(100%,360px);max-height:220px;object-fit:contain;border-radius:12px;margin:12px auto"><h4>[4]</h4><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(110px,34%);gap:12px;align-items:start"><div><p>In the park around the castle there is a famous wall: the Animal Wall. When you stand there and look up, you will look right into the eyes of lions, a bear, monkeys, raccoons and other animals.</p><p>First I jumped because I thought a real wild animal would come down the wall. It was scary! But then I looked again and laughed. Mr Oldman saw that and smiled too.</p></div><img src="./reading-animal-wall.jpg" alt="Animal Wall sculpture" style="width:100%;border-radius:12px"></div><p>We all loved the trip to Cardiff Castle and had a great day.</p><p><em>by Mike Sheffield, Year 9</em></p></article><section class="solo-section"><h3>1 · Match the headings with paragraphs 1–4. One heading is wrong. <span class="small">/4</span></h3>${matches}</section><section class="solo-section"><h3>2 · Right, wrong or not in the text? Tick the correct box. <span class="small">/8</span></h3>${statements}</section><section class="solo-section"><h3>3 · Answer the questions. Write complete sentences. <span class="small">/4</span></h3><div class="solo-game"><label>1. What’s Mr Oldman’s favourite subject? Give 2 details from the text.<textarea data-reading-answer="0" rows="3" style="width:100%;margin-top:8px;padding:12px;border:2px solid #5c7696;border-radius:10px;background:#fff;color:#172337;font:inherit">${esc(s.answers?.[0]||'')}</textarea></label>${s.checked?`<p class="${readingOpenScore(s.answers?.[0],0)?'good':'error'}">${readingOpenScore(s.answers?.[0],0)?'✅':'❌'} ${readingOpenScore(s.answers?.[0],0)?'Your answer includes the key details.':'Not correct yet.'}</p>`:''}</div><div class="solo-game"><label>2. Why did Mike jump when he saw the Animal Wall?<textarea data-reading-answer="1" rows="3" style="width:100%;margin-top:8px;padding:12px;border:2px solid #5c7696;border-radius:10px;background:#fff;color:#172337;font:inherit">${esc(s.answers?.[1]||'')}</textarea></label>${s.checked?`<p class="${readingOpenScore(s.answers?.[1],1)?'good':'error'}">${readingOpenScore(s.answers?.[1],1)?'✅':'❌'} ${readingOpenScore(s.answers?.[1],1)?'Your answer includes the key idea.':'Not correct yet.'}</p>`:''}</div></section><section class="solo-section"><h3>4 · Write a short message in the guestbook. <span class="small">/4</span></h3><p>What do you think about Mike’s report and the class trip to Cardiff Castle?</p><div class="solo-game"><h3>Llanelli Southwest School · Guestbook</h3><textarea data-reading-guestbook rows="5" placeholder="Write your message here …" style="width:100%;padding:12px;border:2px solid #5c7696;border-radius:10px;background:#fff;color:#172337;font:inherit">${esc(s.guestbook||'')}</textarea><img src="./reading-good-luck.jpg" alt="Good luck mascot" style="display:block;width:min(100%,280px);height:auto;border-radius:12px;margin:12px 0"><label style="display:flex;align-items:center;gap:8px"><input type="range" min="0" max="4" step="1" data-reading-own4 value="${Number(s.own4)||0}" style="width:140px;margin:0;accent-color:#30efff">Self-check points: <strong data-reading-own4-label>${Number(s.own4)||0} / 4</strong></label><p class="small muted">Give yourself points for a complete message, your opinion, a reason or detail, and a clear sign-off.</p></div></section>${result?card(`<h3>📊 Dein Ergebnis</h3><p class="score">${result.total} von 20 Punkten</p><p>Aufgabe 1: ${result.matches}/4 · Aufgabe 2: ${result.truth}/8 · Aufgabe 3: ${result.open}/4 · Aufgabe 4: ${result.own4}/4</p>`):''}<div class="buttons">${btn(s.checked?'✅ Erneut prüfen':'✅ Antworten prüfen und Ergebnis ansehen','readingCheck')}</div>`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));
}
function readingOpenScore(text,index){const value=String(text||'').toLowerCase();if(index===0)return /histor/.test(value)&&/(collection|armou?r|past|things from)/.test(value);return 
/(scared|afraid|frightened|real)/.test(value);}
function readingResult(s){const matches=READING_HEADINGS.reduce((n,h,i)=>n+(h.correct!=='-'&&s.matches?.[i]===h.correct?1:0),0),truth=READING_STATEMENTS.reduce((n,q,i)=>n+(s.truth?.[i]===q[1]?1:0),0),open=READING_HEADINGS.length?((readingOpenScore(s.answers?.[0],0)?2:0)+(readingOpenScore(s.answers?.[1],1)?2:0)):0,own4=Math.max(0,Math.min(4,Number(s.own4)||0));return {matches,truth,open,own4,total:matches+truth+open+own4};}
async function autoCheckReadingSelection(input){
 if(!input||!soloName||!learningTimeIsOpen())return;
 let index=0,prompt='',accepted=[],correct=false,topic='';
 if(input.matches('[data-reading-match]')){
  index=Number(input.dataset.readingMatch);const question=READING_HEADINGS[index];if(!question||question.correct==='-'||!input.value)return;
  prompt=question.text;accepted=['1','2','3','4','-'];correct=input.value===question.correct;topic='Reading · Cardiff Castle · Überschriften';
 }else if(input.matches('[data-reading-truth]')){
  const row=Number(input.dataset.readingTruth),question=READING_STATEMENTS[row];if(!question||!input.checked)return;
  index=READING_HEADINGS.length+row;prompt=question[0];accepted=['Right','Wrong','Not in the text'];const selected={right:'Right',wrong:'Wrong',not:'Not in the text'}[input.value];correct=selected===question[1];topic='Reading · Cardiff Castle · Aussagen';
 }else return;
 const submittedAnswer=input.matches('[data-reading-truth]')?{right:'Right',wrong:'Wrong',not:'Not in the text'}[input.value]:input.value;
 const saved=await recordLearningError(soloName,'english','english_reading',index,topic,{prompt,accepted,submittedAnswer},correct);
 if(!saved)return;
 const card=input.closest('.solo-game');if(card){let status=card.querySelector('.auto-answer-status');if(!status){status=document.createElement('p');status.className='auto-answer-status';card.appendChild(status);}status.className='auto-answer-status '+(correct?'good':'error');status.textContent=correct?'✅ Correct':'❌ Not correct yet';}
}
function readingCheck(){readingInputSave();const s=readingLoad();s.checked=true;readingSave(s);void syncReadingLearningProgress(s);const paragraphOptions=['1','2','3','4','-'];READING_HEADINGS.forEach((question,index)=>{if(question.correct==='-')return;const selected=String(s.matches?.[index]||'').trim();if(!selected)return;void recordLearningError(soloName,'english','english_reading',index,'Reading · Cardiff Castle · Überschriften',{prompt:question.text,options:paragraphOptions,correct:paragraphOptions.indexOf(question.correct),type:'tf',submittedAnswer:selected},selected===question.correct);});const truthOptions=['Right','Wrong','Not in the text'],truthValues={right:'Right',wrong:'Wrong',not:'Not in the text'};READING_STATEMENTS.forEach(([prompt,correct],index)=>{const selected=String(s.truth?.[index]||'').trim();if(!selected)return;void recordLearningError(soloName,'english','english_reading',READING_HEADINGS.length+index,'Reading · Cardiff Castle · Aussagen',{prompt,options:truthOptions,correct:truthOptions.indexOf(truthValues[correct]),type:'tf',submittedAnswer:selected},selected===correct);});readingRender();}
function readingSamples(){readingInputSave();const s=readingLoad();s.showSamples=!s.showSamples;readingSave(s);readingRender();}
function readingInputSave(){
 const s=readingLoad(),previous=readingDraftAnswers(s),times=Array.isArray(s.draftUpdatedAt)?[...s.draftUpdatedAt]:[],now=Date.now();
 document.querySelectorAll('[data-reading-match]').forEach(el=>s.matches[Number(el.dataset.readingMatch)]=el.value);
 document.querySelectorAll('[data-reading-truth]:checked').forEach(el=>s.truth[Number(el.dataset.readingTruth)]=el.value);
 document.querySelectorAll('[data-reading-answer]').forEach(el=>s.answers[Number(el.dataset.readingAnswer)]=el.value);
 const guest=document.querySelector('[data-reading-guestbook]');if(guest)s.guestbook=guest.value;
 const own=document.querySelector('[data-reading-own4]');if(own)s.own4=Number(own.value);
 readingDraftAnswers(s).forEach((answer,index)=>{if(String(answer||'')!==String(previous[index]||'')||(String(answer||'').trim()&&!Number(times[index])))times[index]=now;});
 s.draftUpdatedAt=times;readingSave(s);
}

const writingKey=()=>`vb2writing_${soloName}_unit2`;
function writingLoad(){try{return JSON.parse(localStorage.getItem(writingKey())||'null')||{texts:{},plans:{},checks:{},complete:{}};}catch{return {texts:{},plans:{},checks:{},complete:{}};}}
async function syncWritingProgress(s=writingLoad()){if(!db||!uid||!soloName)return;const done=WRITING_TASKS.filter(t=>s.complete?.[t.id]).length,started=WRITING_TASKS.filter(t=>String(s.texts?.[t.id]||'').trim()||String(s.plans?.[t.id]||'').trim()||(s.checks?.[t.id]||[]).some(Boolean)).length,now=Date.now(),drafts=Object.fromEntries(WRITING_TASKS.map(t=>[t.id,{text:s.texts?.[t.id]||'',plan:s.plans?.[t.id]||'',checks:s.checks?.[t.id]||[],started:!!(String(s.texts?.[t.id]||'').trim()||String(s.plans?.[t.id]||'').trim()||(s.checks?.[t.id]||[]).some(Boolean))}]));try{await set(ref(db,`soloProgress/${uid}/${soloName}/writingUnit2`),{done,started,total:WRITING_TASKS.length,completed:s.complete||{},drafts,currentTask:WRITING_TASKS[writingIndex]?.title||'',active:true,updatedAt:now,timestamp:now});instantSyncOk();}catch(e){instantSyncError('Writing konnte gerade nicht live übertragen werden: '+e.message);}}
function writingSaveField(field,value){const s=writingLoad(),t=WRITING_TASKS[writingIndex];if(!t)return;s[field]=s[field]||{};if(field==='checks'){s[field][t.id]=s[field][t.id]||[];s[field][t.id][value.index]=value.checked;}else s[field][t.id]=value;localStorage.setItem(writingKey(),JSON.stringify(s));const text=String(s.texts?.[t.id]||''),plan=String(s.plans?.[t.id]||''),now=Date.now();touchLearningActivity(soloName,'english_writing_task'+(writingIndex+1),{taskTitle:t.title,started:!!(text.trim()||plan.trim()),finished:!!s.complete?.[t.id],status:'Eingaben automatisch gespeichert',draftAnswers:[text||plan],draftUpdatedAt:[now],draftPrompts:['Writing-Entwurf'],draftPlan:plan});void syncWritingProgress(s);}
function writingMenu(){if(!soloName){soloChooseName();return;}const s=writingLoad(),done=WRITING_TASKS.filter(t=>s.complete?.[t.id]).length;app.innerHTML=card(`<h2>✍️ Writing · Unit 2</h2><p>Übe Schritt für Schritt: planen, schreiben, mit einem Beispiel vergleichen und selbst prüfen.</p><div class="solo-game"><h3>💡 Adjektiv oder Adverb?</h3><p><strong>Adj
ektive</strong> beschreiben Dinge oder Personen: <em>a fast sport</em> (ein schneller Sport).</p><p><strong>Adverbien</strong> beschreiben, wie jemand etwas tut: <em>run quickly</em> (schnell laufen).</p><p>Oft kommt <strong>-ly</strong> dazu: careful → carefully, slow → slowly, easy → easily. Merke: fast → fast, hard → hard, good → well.</p></div><p>${done} von ${WRITING_TASKS.length} Aufgaben selbst geprüft</p>${WRITING_TASKS.map((t,i)=>`<div class="solo-game"><h3>${esc(t.title)} ${s.complete?.[t.id]?'✅':''}</h3><p>${esc(t.goal)}</p><p class="muted">${esc(t.focus)}</p><div class="solo-actions">${btn(s.complete?.[t.id]?'Weiter üben':'Aufgabe öffnen',`writingOpen${i}`)}</div></div>`).join('')}`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));}
function writingOpen(i){if(!WRITING_TASKS[i])return;writingIndex=i;writingModelVisible=false;void recordLearningActivity(soloName,`english_writing_task${i+1}`);writingRender();void syncWritingProgress();}
function writingRender(){const t=WRITING_TASKS[writingIndex];if(!t){writingMenu();return;}const s=writingLoad(),text=String(s.texts?.[t.id]||''),plan=String(s.plans?.[t.id]||''),checks=s.checks?.[t.id]||[];app.innerHTML=card(`<h2>✍️ ${esc(t.title)}</h2><p><strong>Deine Aufgabe:</strong> ${esc(t.goal)}</p><p class="muted">${esc(t.focus)}</p><div class="solo-game"><h3>So gehst du vor</h3><ol>${t.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>${t.id==='article'?`<label>Meine Stichpunkte<textarea data-writingplan rows="4" maxlength="1500" placeholder="Sportart · was ist daran toll? · was tut man? · was braucht man? · wie sollte man sein?" style="width:100%;padding:12px;border-radius:10px;font:inherit">${esc(plan)}</textarea></label>`:''}<label>Dein Text<textarea data-writingtext rows="10" maxlength="5000" placeholder="Schreibe deinen eigenen Text hier …" style="width:100%;padding:12px;border-radius:10px;font:inherit">${esc(text)}</textarea></label><p class="muted">Deine Eingaben erscheinen sofort live.</p><div class="solo-game"><h3>Meine Checkliste</h3>${t.checklist.map((x,i)=>`<label style="display:flex;gap:10px;align-items:flex-start;margin:10px 0"><input type="checkbox" data-writingcheck="${i}" ${checks[i]?'checked':''} style="width:auto;margin-top:4px"> <span>${esc(x)}</span></label>`).join('')}</div><div class="solo-actions">${btn(s.complete?.[t.id]?'Als noch offen markieren':'Aufgabe abschließen','writingComplete')}${writingIndex>0?btn('← Vorige Aufgabe',`writingOpen${writingIndex-1}`,'alt'):''}${writingIndex<WRITING_TASKS.length-1?btn('Nächste Aufgabe →',`writingOpen${writingIndex+1}`,'alt'):''}</div>`)+card(btn('Zur Writing-Übersicht','writingMenu','alt'));}
function writingToggleComplete(){const t=WRITING_TASKS[writingIndex],s=writingLoad();if(!t)return;s.complete=s.complete||{};if(s.complete[t.id])delete s.complete[t.id];else{if(!String(s.texts?.[t.id]||'').trim()){msg('Schreibe erst deinen Text und prüfe die Checkliste.',true);return;}if((s.checks?.[t.id]||[]).filter(Boolean).length<t.checklist.length){msg('Prüfe alle Punkte in der Checkliste, bevor du die Aufgabe abschließt.',true);return;}s.complete[t.id]=true;}localStorage.setItem(writingKey(),JSON.stringify(s));void syncWritingProgress(s);writingRender();}
function renderDashboard(entries){
 const latest={};
 for(const perDevice of Object.values(entries||{}))for(const [name,perBattle] of Object.entries(perDevice||{}))if(SOLO_NAMES.includes(name))for(const [battle,v] of Object.entries(perBattle||{})){
  if(!/^battle[123]$/.test(battle)||!v||typeof v!=='object'||Number(v.updatedAt||0)<=resetStamp(name))continue;
  const k=name+':'+battle;if(!latest[k]||Number(v.updatedAt)>Number(latest[k].updatedAt))latest[k]=v;
 }
 const now=Date.now();
 const cells=SOLO_NAMES.map(name=>{
  const records=[1,2,3].map(b=>latest[name+':battle'+b]);
  const last=records.filter(Boolean).sort((a,b)=>Number(b.updatedAt||0)-Number(a.updatedAt||0))[0];
  const recent=last&&now-Number(last.updatedAt||0)<90000;
  const details=records.map(v=>v?`${Math.min(30,Number(v.done)||0)}/30 · ${Number(v.score)||0} P`:'–');
  const sum=records.reduce((acc,v)=>acc+(Number(v?.score)||0),0);
  const done=records.reduce((acc,v)=>acc+Math.min(30,Number(v?.done)||0),0);
  return `<tr><th scope="row">${esc(name)} ${recent?'🟢':'⚪'}</th>${details.map(d=>`<td>${d}</td>`).join('')}<td><strong>${done}/90</strong><br>${sum} P</td></tr>`;
 }).join('');

 const table=`<div style="overflow-x:auto;max-width:100%"><table style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:490px;text-align:left"><thead><tr><th style="padding:10px 6px">Kind</th><th>Battle 1</th><th>Battle 2</th><th>Battle 3</th><th>Gesamt</th></tr></thead><tbody>${cells}</tbody></table></div>`;
 const detailRows=SOLO_NAMES.map(name=>{
  const records=[1,2,3].map(b=>latest[name+':battle'+b]);
  const last=records.filter(Boolean).sort((a,b)=>Number(b.updatedAt||0)-Number(a.updatedAt||0))[0];
  const recent=last&&now-Number(last.updatedAt||0)<90000;
  return `<details style="margin:12px 0;padding:12px;background:rgba(255,255,255,.06);border-radius:12px"><summary><strong>${esc(name)}</strong> ${recent?'🟢':'⚪'} · Details ansehen</summary>${records.map((v,i)=>`<p><strong>Battle ${i+1}:</strong> ${v?`${Math.min(30,Number(v.done)||0)}/30 erledigt · ${Number(v.correct)||0} richtig · ${Number(v.score)||0} Punkte · zuletzt ${v.updatedAt?new Date(v.updatedAt).toLocaleString('de-DE'):'–'}`:'Noch keine Online-Daten'}</p>`).join('')}</details>`;
 }).join('');
 app.innerHTML=card('<h2>📊 Live-Lernübersicht</h2><p>Alle vier Kinder auf einen Blick. In den Battle-Spalten steht: erledigte Fragen / 30 · Punkte. 🟢 bedeutet Aktivität in den letzten 90 Sekunden.</p>'+table+'<p class="muted">Wische die Tabelle seitlich, um alle Spalten zu sehen.</p><h3>Einzelheiten</h3>'+detailRows)+card(btn('Zurück','home','alt'));
}
function showDashboard(){
 stopDashboard();stopSoloHeartbeat();
 app.innerHTML=card('<h2>📊 Live-Lernübersicht</h2><p>Online-Lernstände werden geladen …</p>')+card(btn('Zurück','home','alt'));
 if(!uid){msg('Bitte kurz warten, bis die Anmeldung abgeschlossen ist.',true);return;}
 dashboardUnsubscribe=onValue(ref(db,'soloProgress'),snap=>{renderDashboard(snap.val());},e=>msg('Lernübersicht konnte nicht geladen werden: '+e.message,true));
}

// === Mathe Klasse 7 NRW: rationale Zahlen ===
let mathName=(SOLO_NAMES.includes(localStorage.getItem('vb2math_name'))?localStorage.getItem('vb2math_name'):''),mathRun=null,mathView='',mathPracticeGroup='proportional',mathPendingAction='',mathPendingSolution=null,fractionPendingSolution=null;
const mathKey=(n,b)=>`vb2math_${n}_battle_${b+1}`;
const MATH_CARDS=[
 ['Was sind rationale Zahlen?','Rationale Zahlen lassen sich als Bruch schreiben: Zähler und Nenner sind ganze Zahlen, der Nenner ist nicht 0.'],
 ['Wie schreibt man −3 als rationale Zahl?','−3 = −3/1.'],
 ['Was ist ein Bruch?','Ein Bruch besteht aus Zähler (oben) und Nenner (unten).'],
 ['Wie addiert man Brüche?','Auf einen gemeinsamen Nenner bringen, dann die Zähler addieren.'],
 ['Berechne: 1/4 + 2/4','(1 + 2)/4 = 3/4.'],
 ['Wie subtrahiert man Brüche?','Auf einen gemeinsamen Nenner bringen, dann die Zähler subtrahieren.'],
 ['Berechne: 5/6 − 1/3','1/3 = 2/6, also 5/6 − 2/6 = 3/6 = 1/2.'],
 ['Wie multipliziert man Brüche?','Zähler mal Zähler und Nenner mal Nenner.'],
 ['Berechne: 2/3 × 3/4','(2 × 3)/(3 × 4) = 6/12 = 1/2.'],
 ['Wie dividiert man Brüche?','Den ersten Bruch mit dem Kehrwert des zweiten multiplizieren.'],
 ['Berechne: 3/5 ÷ 2/7','3/5 × 7/2 = 21/10 = 2 1/10.'],
 ['Was ist der Kehrwert einer Zahl?','Der Bruch, bei dem Zähler und Nenner vertauscht sind.'],
 ['Wie vergleicht man rationale Zahlen?','Auf einen gemeinsamen Nenner bringen oder als Dezimalzahlen schreiben.'],
 ['Was ist größer: 3/4 oder 5/8?','3/4 = 6/8 und 6/8 > 5/8. Also ist 3/4 größer.'],
 ['Wie wird eine gemischte Zahl zum unechten Bruch?','Ganze Zahl × Nenner + Zähler. Das Ergebnis wird der neue Zähler; der Nenner bleibt gleich.'],
 ['Wandle 2 1/3 in einen unechten Bruch um.','2 × 3 + 1 = 7, also 7/3.'],
 ['Wie wird ein unechter Bruch zur gemischten Zahl?','Zähler durch Nenner teilen. Der Quotient ist die ganze Zahl, der Rest wird der Zähler.'],
 ['Wandle 9/4 in eine gemischte Zahl um.','9 ÷ 4 = 2 Rest 1, also 2 1/4.'],
 ['Was bedeutet Kürzen?','Zähler und Nenner durch dieselbe Zahl teilen, am besten durch einen gemeinsamen Teiler.'],
 ['Kürze 8/12.','8/12 = (8 ÷ 4)/(12 ÷ 4) = 2/3.']
];
function mathLoad(n,b){try{return JSON.parse(localStorage.getItem(mathKey(n,b))||'null');}catch{return null;}}
function mathActivityTotal(b){if(b<3)return MATH_BATTLES[b]?.length||30;if(b===3)return MATH_CARDS.length;if(b===4)return MATH_EXAM_BATTLE.length;if(b===5)return MATH_RATIONAL_EXAM_BATTLE.length;if(b===6)return MATH_PROPORTIONAL_EXAM_BATTLE.length;if(b>=7&&b<=9)return MATH_PROPORTIONAL_CLASSWORKS[b-7]?.questions.length||15;if(b>=10&&b<=18)return MATH_PROPORTIONAL_PRACTICE_BLOCKS[b-10]?.questions.length||15;return 0;} function mathSave(){if(!mathRun)return;mathRun.updatedAt=Date.now();localStorage.setItem(mathKey(mathName,mathRun.b),JSON.stringify(mathRun));touchLearningActivity(mathName,mathActivityId(mathRun.b),{done:mathRun.index,total:mathActivityTotal(mathRun.b),score:Number(mathRun.score)||0,finished:!!mathRun.finished,status:'Mathe-Fortschritt live'});void mathSync();}
async function mathSync(){
 if(!db||!uid||!mathRun||!mathName||!resetReady)return;
 const currentRun=mathRun,name=mathName,device=uid,savedAt=Number(mathRun.updatedAt)||0;
 try{
  const rs=await get(ref(db,'learningResets'));
  applyResetState(rs.val());
  const moduleStamp=currentRun.b===5?(Number(resetState[name+'__math_battle6'])||0):currentRun.b===6?(Number(resetState[name+'__math_proportional'])||0):currentRun.b>=7&&currentRun.b<=9?(Number(resetState[name+'__math_proportional_exam'+(currentRun.b-6)])||0):currentRun.b>=10&&currentRun.b<=18?(Number(resetState[name+'__math_proportional_practice_'+MATH_PROPORTIONAL_PRACTICE_BLOCKS[currentRun.b-10]?.id])||0):0;
  if(!resetReady||mathRun!==currentRun||mathName!==name||savedAt<=Math.max(resetStamp(name,'math'),moduleStamp))return;
  await set(ref(db,`mathProgress/${device}/${name}/battle${currentRun.b+1}`),{done:currentRun.index,score:currentRun.score,mistakes:currentRun.mistakes,updatedAt:savedAt,finished:!!currentRun.finished});
 }catch(e){msg('Mathe online noch nicht verfügbar – der Fortschritt bleibt auf diesem Gerät gespeichert.',true);}
}
function mathChoose(){mathRun=null;mathView='';if(!mathName){mathNeedName('mathChoose');return;}app.innerHTML=card('<h2>🔢 Mathe · Klasse 7 NRW · '+esc(mathName)+'</h2><p>'+btn('👤 Kind wechseln','mathChangeName','alt')+'</p><p>Wähle ein Kapitel zum Lernen oder eine Klassenarbeit.</p>'+`<section class="solo-section math-review-panel"><div class="math-review-copy"><span class="math-review-kicker">🔁 Wiederholen</span><h3>Das muss ich noch lernen</h3><p>Offene Mathefehler üben, bis sie richtig beantwortet sind.</p></div><div class="solo-actions">${btn('Mathe-Fehler wiederholen','reviewMathChild','math-review-button')}</div></section>`+'<div class="name-actions">'+btn('➗ Bruchrechnung','mathViewFractions','math-choice-fractions')+btn('📈 Proportional / Antiproportional','mathViewProportional','math-choice-proportional')+btn('🧮 Dreisatz üben · 8 Aufgaben','mathDreisatzStart','math-choice-dreisatz')+btn('📊 Zuordnungen und Diagramme','mathDiagramsStart','math-choice-diagrams')+btn('📝 Klassenarbeit Proportional / Antiproportional','mathViewProportionalExam','math-choice-proportional-exam')+ '</div>')+card(btn('Zur Fächerauswahl','home','alt'));}
function mathDiagramsStart(){if(mathNeedName('mathDiagramsStart'))return;window.location.href='./mathe-zuordnungen.html?name='+encodeURIComponent(mathName)+'&v=20261118-count-once#worksheet-tasks';}
function mathSelectView(view){mathView=view;mathHome();if(view==='proportional')window.scrollTo(0,0);}
function mathChangeName(){mathName='';mathRun=null;fractionRun=null;localStorage.removeItem('vb2math_name');mathNeedName('mathChoose');}
function mathNeedName(action){if(mathName)return false;mathPendingAction=action;app.innerHTML=card('<h2>📚 Wer lernt gerade?</h2><p>Wähle deinen Namen, damit dein Lernstand gespeichert wird.</p><div class="name-actions">'+SOLO_NAMES.map((n,i)=>btn(esc(n),`mathName${i}`)).join('')+'</div>')+card(btn('Zur Aufgabenübersicht','mathHome','alt'));return true;}
function mathSetName(i){mathName=SOLO_NAMES[i];localStorage.setItem('vb2math_name',mathName);mathRun=null;fractionRun=null;const action=mathPendingAction;mathPendingAction='';if(action==='reviewMathChild'){void learningReview(mathName,'math');return;}if(action==='mathChoose'){mathChoose();return;}if(action)mathAction(action);else mathHome();}
function mathHome(){if(!mathName){mathNeedName('mathChoose');return;}mathRun=null;const back=card(btn('👤 '+esc(mathName)+' · Kind wechseln','mathChangeName','alt')+(mathName?btn('🔁 Das muss ich noch lernen · Mathe','reviewMathChild'):'')+btn('Zur Mathe-Auswahl','mathChoose','alt'))+card(btn('Fach wechseln','home','alt'));
 if(mathView==='fractions'){const fractions=FRACTION_MODULES.map(m=>{const v=fractionLoad(mathName,m.id);return '<div class="player"><h3>'+esc(m.title)+'</h3><p>'+Math.min(m.questions.length,Number(v?.index)||0)+'/'+m.questions.length+' Aufgaben · '+(Number(v?.score)||0)+' Punkte'+(v?.finished?' · abgeschlossen':'')+'</p>'+btn(v?.index&&!v.finished?'Weiterlernen':v?.finished?'Noch einmal üben':'Erklärung & Start','fractionOpen_'+m.id)+'</div>';}).join('');app.innerHTML=card('<h2>➗ Bruchrechnung · Klasse 7'+(mathName?' · '+esc(mathName):'')+'</h2><p>Erklärungen und Übungsfragen zu allen sieben Themen.</p>'+fractions)+back;return;}
 if(mathView==='exam'){const x=mathLoad(mathName,4),done=Math.min(MATH_EXAM_BATTLE.length,Number(x?.index)||0);app.innerHTML=card('<h2>📝 Klassenarbeit Brüche & Rationale Zahlen'+(mathName?' · '+esc(mathName):'')+'</h2><p>20 gemischte Aufgaben zu rationalen Zahlen und Bruchrechnung.</p><div class="player"><h3>Klassenarbeit Brüche & Rationale Zahlen</h3><p>'+done+'/'+MATH_EXAM_BATTLE.length+' Aufgaben · '+(Number(x?.score)||0)+' Punkte'+(x?.finished?' · abgeschlossen':'')+'</p>'+btn(x?.finished?'Noch einmal üben':done>0?'Neu beginnen':'Klassenarbeit starten','mathStart4')+(x&&!x.finished&&done>0?btn('Fortsetzen','mathResume4','alt'):'')+'</div>')+back;return;}
 if(mathView==='rationalExam'){const x=mathLoad(mathName,5),done=Math.min(MATH_RATIONAL_EXAM_BATTLE.length,Number(x?.index)||0);app.innerHTML=card('<h2>📝 Mathe Klassenarbeit Rationale Zahlen'+(mathName?' · '+esc(mathName):'')+'</h2><p>20 Aufgaben zu Vergleichen, Betrag, Rechenregeln und gemischten Rechnungen mit rationalen Zahlen.</p><div class="player"><h3>Klassenarbeit Rationale Zahlen</h3><p>'+done+'/'+MATH_RATIONAL_EXAM_BATTLE.length+' Aufgaben · '+(Number(x?.score)||0)+' Punkte'+(x?.finished?' · abgeschlossen':'')+'</p>'+btn(x?.finished?'Noch einmal üben':done>0?'Neu beginnen':'Klassenarbeit starten','mathStart5')+(x&&!x.finished&&done>0?btn('Fortsetzen','mathResume5','alt'):'')+'</div>')+back;return;}
 if(mathView==='proportionalExam'){
 const classworks=MATH_PROPORTIONAL_CLASSWORKS.map((exam,index)=>{const b=7+index,s=mathLoad(mathName,b),finished=!!s?.finished,completed=Math.min(exam.questions.length,Number(s?.index)||0);return '<div class="player proportional-test-card"><h3>📝 '+esc(exam.title)+'</h3><p>Empfohlene Arbeitszeit: 45 Minuten · 15 Aufgaben · 30 Punkte</p><p>'+completed+'/15 Aufgaben · '+(Number(s?.score)||0)+'/30 Punkte'+(finished?' · abgeschlossen':'')+'</p>'+btn(finished?'Noch einmal üben':completed?'Neu beginnen':'Klassenarbeit starten','mathStart'+b)+(s&&!finished&&completed?btn('Fortsetzen','mathResume'+b,'alt'):'')+'</div>';}).join('');
 app.innerHTML=card('<h2>📝 Klassenarbeiten · Proportional / Antiproportional'+(mathName?' · '+esc(mathName):'')+'</h2><p>Wähle eine der drei Arbeiten. Jede umfasst 15 Aufgaben, 30 Punkte und 45 Minuten. Fehler kannst du später im Bereich „Das muss ich noch lernen“ üben.</p>'+classworks)+back;return;
 }
 if(mathView==='proportionalPractice'){
  const firstIndex=mathPracticeGroup==='proportional'?0:mathPracticeGroup==='antiproportional'?3:6;
  const chosenBlocks=MATH_PROPORTIONAL_PRACTICE_BLOCKS.slice(firstIndex,firstIndex+3).map((block,choiceIndex)=>{const index=firstIndex+choiceIndex,b=10+index,s=mathLoad(mathName,b),done=Math.min(block.questions.length,Number(s?.index)||0),finished=!!s?.finished,button=finished?'Block '+(choiceIndex+1)+' noch einmal':done?'Block '+(choiceIndex+1)+' neu starten':'Block '+(choiceIndex+1)+' starten';return '<div class="player proportional-test-card"><h3>'+esc(block.title)+'</h3><p>15 Lernaufgaben · 15 Punkte</p><p>'+done+'/15 Aufgaben · '+(Number(s?.score)||0)+'/15 Punkte'+(finished?' · abgeschlossen':'')+'</p>'+btn(button,'mathStart'+b)+(s&&!finished&&done?btn('Fortsetzen','mathResume'+b,'alt'):'')+'</div>';}).join('');
  const heading=mathPracticeGroup==='proportional'?'↗ Proportional':mathPracticeGroup==='antiproportional'?'↕ Antiproportional':'🟣 Gemischte Aufgaben';
  app.innerHTML=card('<h2>'+heading+' · Aufgaben auswählen</h2><p>Wähle einen der drei Blöcke.</p>'+chosenBlocks)+card(btn('Zurück zu Formeln und Auswahl','mathViewProportional','alt'))+card(btn('Zur Mathe-Auswahl','mathChoose','alt'));return;
 }
 if(mathView==='proportionalDreisatz'){mathDreisatzRender();return;}
 if(mathView==='proportional'){
 const practiceCards=MATH_PROPORTIONAL_PRACTICE_BLOCKS.map((block,index)=>{const b=10+index,s=mathLoad(mathName,b),done=Math.min(block.questions.length,Number(s?.index)||0),finished=!!s?.finished,button=finished?'Noch einmal üben':done?'Neu beginnen':'Übung starten';return '<div class="player proportional-test-card"><h3>'+esc(block.title)+'</h3><p>15 Lernaufgaben · 15 Punkte</p><p>'+done+'/15 Aufgaben · '+(Number(s?.score)||0)+'/15 Punkte'+(finished?' · abgeschlossen':'')+'</p>'+btn(button,'mathStart'+b)+(s&&!finished&&done?btn('Fortsetzen','mathResume'+b,'alt'):'')+'</div>';});
 const practiceTabs='<div class="proportional-practice-tabs" role="group" aria-label="Übungsart auswählen"><button type="button" class="proportional-practice-button proportional-practice-pro" data-action="mathPracticePro">↗ Proportional</button><button type="button" class="proportional-practice-button proportional-practice-anti" data-action="mathPracticeAnti">↕ Antiproportional</button><button type="button" class="proportional-practice-button proportional-practice-mixed" data-action="mathPracticeMixed">⚖️ Gemischte Aufgaben</button></div>';
 const practicePanel='<section class="proportional-practice-panel"><h3>Übungswege</h3><p>Wähle, was du üben möchtest.</p>'+practiceTabs+'</section>';
 const proportionalTable='<div class="proportional-table-wrap"><table class="proportional-table"><caption>Gleicher Preis: 2 € pro Heft</caption><tbody><tr><th scope="row">Anzahl Hefte (x)</th><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><th scope="row">Preis in € (y)</th><td>2</td><td>4</td><td>6</td><td>8</td></tr><tr class="table-rule"><th scope="row">Quotient y : x</th><td>2</td><td>2</td><td>2</td><td>2</td></tr></tbody></table></div>';
 const antiproportionalTable='<div class="proportional-table-wrap"><table class="proportional-table"><caption>Dieselbe Arbeit: 12 Arbeiterstunden</caption><tbody><tr><th scope="row">Arbeiter (x)</th><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><th scope="row">Zeit in Stunden (y)</th><td>12</td><td>6</td><td>4</td><td>3</td></tr><tr class="table-rule"><th scope="row">Produkt x · y</th><td>12</td><td>12</td><td>12</td><td>12</td></tr></tbody></table></div>';
 const proportionalVideo='<a class="proportional-video-link" href="https://studyflix.de/mathematik/proportionale-zuordnung-3238/video" target="_blank" rel="noopener noreferrer">▶️ Erklärvideo starten: Proportional</a>';
 const antiproportionalVideo='<a class="proportional-video-link" href="https://studyflix.de/mathematik/antiproportionale-zuordnung-3254/video" target="_blank" rel="noopener noreferrer">▶️ Erklärvideo starten: Antiproportional</a>';

 app.innerHTML=card('<h2>📈 Proportional / Antiproportional'+(mathName?' · '+esc(mathName):'')+'</h2><p class="proportional-meta">Klasse 7 · NRW</p>'+'<section class="proportional-material-panel"><h3>📚 Erklärungen und Lernmaterial</h3><p>Zum Verstehen, Üben und Wiederholen.</p><div class="proportional-material-buttons">'+btn('📄 Arbeitsblatt','mathProportionalWorksheet')+btn('📖 Lernkarten','mathProportionalFlashcards')+'</div></section>'+practicePanel+'<div class="proportional-notes"><article class="proportional-note proportional-card"><h3>↗ Proportional – mehr bedeutet mehr</h3><p class="simple-rule">Verdoppelt sich die Anzahl, verdoppelt sich auch der Preis.</p><div class="proportional-example"><h4>✏️ So rechnest du</h4><p><strong>Aufgabe:</strong> 2 Hefte kosten 4 €. Was kosten 5 Hefte?</p><ol><li><strong>Preis für 1 Heft:</strong> 4 € : 2 = 2 €</li><li><strong>Preis für 5 Hefte:</strong> 5 × 2 € = 10 €</li></ol><p class="simple-result">✅ Antwort: 5 Hefte kosten 10 €.</p><details><summary>📋 Tabelle und Merksatz anzeigen</summary><p>Merksatz: Preis : Anzahl bleibt gleich (y : x = k).</p>'+proportionalTable+'</details>'+proportionalVideo+'</div></article><article class="proportional-note antiproportional-card"><h3>↕ Antiproportional – mehr bedeutet weniger</h3><p class="simple-rule">Je mehr Personen mithelfen, desto weniger Zeit brauchen sie für dieselbe Arbeit.</p><div class="proportional-example"><h4>✏️ So rechnest du</h4><p><strong>Aufgabe:</strong> 4 Arbeiter brauchen 12 Stunden. Wie lange brauchen 6 Arbeiter?</p><ol><li><strong>Gesamte Arbeit:</strong> 4 × 12 = 48 Arbeiterstunden</li><li><strong>Zeit für 6 Arbeiter:</strong> 48 : 6 = 8 Stunden</li></ol><p class="simple-result">✅ Antwort: 6 Arbeiter brauchen 8 Stunden.</p><details><summary>📋 Tabelle und Merksatz anzeigen</summary><p>Merksatz: Arbeiter × Stunden bleibt gleich (x · y = k).</p>'+antiproportionalTable+'</details>'+antiproportionalVideo+'</div></article></div>')+back;return;
}
 const titles=['Zahlen vergleichen, addieren und subtrahieren','Multiplizieren und dividieren','Klammern und gemischte Rechnungen'];const battles=titles.map((t,b)=>{const x=mathLoad(mathName,b);return '<div class="player"><h3>'+RATIONAL_MATH_TITLES[b]+'</h3><p>'+esc(t)+'</p><p>'+(x?.index||0)+'/30 Aufgaben · '+(x?.score||0)+' Punkte</p>'+btn('Neu beginnen','mathStart'+b)+((x&&!x.finished)?btn('Fortsetzen','mathResume'+b,'alt'):'')+'</div>';}).join('');const x=mathLoad(mathName,3);const exercise='<div class="player"><h3>'+RATIONAL_MATH_TITLES[3]+'</h3><p>Merkkarten zu Brüchen, Rechenregeln, Vergleichen und Umwandeln</p><p>'+Math.min(MATH_CARDS.length,Number(x?.index)||0)+'/'+MATH_CARDS.length+' Karten · '+(Number(x?.score)||0)+' Punkte'+(x?.finished?' · abgeschlossen':'')+(x?.missed?.length?' · 🔁 '+x.missed.length+' zum Wiederholen':'')+'</p>'+btn(x&&x.index>0&&!x.finished?'Weiterlernen':x?.finished?'Noch einmal üben':'Starten','mathFlashStart')+(x&&x.index>0&&!x.finished?btn('Fortsetzen','mathFlashResume','alt'):'')+'</div>';app.innerHTML=card('<h2>🔢 Rationale Zahlen · Klasse 7'+(mathName?' · '+esc(mathName):'')+'</h2><p>Zahlen vergleichen, rechnen und umwandeln.</p>'+exercise+battles)+back;}
let fractionRun=null;
function fractionLoad(name,id){try{return JSON.parse(localStorage.getItem('vb2math_'+name+'_fraction_'+id)||'null');}catch{return null;}}
function fractionSave(){if(!fractionRun||!mathName)return;fractionRun.updatedAt=Date.now();localStorage.setItem('vb2math_'+mathName+'_fraction_'+fractionRun.id,JSON.stringify(fractionRun));const total=FRACTION_MODULES.find(m=>m.id===fractionRun.id)?.questions.length||0;touchLearningActivity(mathName,'math_fraction_'+fractionRun.id,{done:fractionRun.index,total,score:Number(fractionRun.score)||0,finished:!!fractionRun.finished,status:'Bruch-Fortschritt live'});void fractionSync();}
async function fractionSync(){if(!db||!uid||!fractionRun||!mathName||!resetReady)return;try{const stamp=Number(resetState[mathName+'__math_fraction_'+fractionRun.id])||resetStamp(mathName,'math');if(fractionRun.updatedAt<=stamp)return;await set(ref(db,'mathProgress/'+uid+'/'+mathName+'/fraction_'+fractionRun.id),{done:fractionRun.index,score:fractionRun.score,mistakes:fractionRun.mistakes,updatedAt:fractionRun.updatedAt,finished:!!fractionRun.finished});}catch(e){msg('Bruch-Fortschritt online noch nicht verfügbar. Lokal bleibt er gespeichert.',true);}}
function fractionOpen(id){const m=FRACTION_MODULES.find(x=>x.id===id);if(!m)return;fractionRun=null;const v=fractionLoad(mathName,id);app.innerHTML=card('<h2>➗ '+esc(m.title)+'</h2><h3>So geht’s</h3><p>'+mathText(m.lesson)+'</p><div class="player"><strong>Beispiel:</strong><p>'+mathText(m.example)+'</p></div><p>'+(v?Math.min(m.questions.length,Number(v.index)||0)+'/'+m.questions.length+' Aufgaben · '+(Number(v.score)||0)+' Punkte':'')+'</p>'+btn(v?.index&&!v.finished?'Weiterlernen':v?.finished?'Noch einmal üben':'Übung starten','fractionStart_'+id))+card(btn('Zur Mathe-Übersicht','mathHome','alt'));}
function fractionStart(id){if(mathNeedName('fractionStart_'+id))return;const old=fractionLoad(mathName,id),m=FRACTION_MODULES.find(x=>x.id===id);if(!m)return;fractionRun=old&&!old.finished?old:{id:id,index:0,score:0,finished:false,mistakes:{}};void recordLearningActivity(mathName,'math_fraction_'+id);fractionSave();fractionQuestion();}
function fractionQuestion(){if(!fractionRun)return;const m=FRACTION_MODULES.find(x=>x.id===fractionRun.id);if(!m)return;if(fractionRun.index>=m.questions.length){fractionRun.finished=true;fractionSave();app.innerHTML=card('<h2>🏁 '+esc(m.title)+' geschafft!</h2><p>'+fractionRun.score+' von '+(m.questions.length*10)+' Punkten</p>'+btn('Zur Mathe-Übersicht','mathHome'));return;}const q=m.questions[fractionRun.index];app.innerHTML=card('<h2>➗ '+esc(m.shortTitle)+'</h2><p>Aufgabe '+(fractionRun.index+1)+' von '+m.questions.length+' · '+fractionRun.score+' Punkte</p><h3>'+mathText(q.q)+'</h3><div class="answers">'+q.options.map((o,i)=>'<button data-fractionanswer="'+i+'">'+mathText(o)+'</button>').join('')+'</div>')+card(btn('Zur Übersicht','mathHome','alt'));}
function fractionAnswer(i){if(!fractionRun)return;const m=FRACTION_MODULES.find(x=>x.id===fractionRun.id),questionIndex=fractionRun.index,q=m?.questions[questionIndex];if(!q||!Number.isInteger(i)||i<0||i>=q.options.length)return;document.querySelectorAll('[data-fractionanswer]').forEach(el=>el.disabled=true);const ok=i===q.correct;void recordLearningError(mathName,'math',`math_fraction_${m.id}`,questionIndex,`Bruchrechnung · ${m.title}`,{...q,submittedAnswer:q.options?.[i]??String(i)},ok);if(ok)fractionRun.score+=10;else fractionRun.mistakes[questionIndex]=(fractionRun.mistakes[questionIndex]||0)+1;fractionRun.index++;fractionSave();if(!ok){fractionPendingSolution=null;app.innerHTML=card('<h2>❌ Schau noch einmal auf die Regel</h2><p>Die Lösung und den Rechenweg findest du im Fehlertraining unter „Das muss ich noch lernen“.</p>'+btn('Weiter ➜','fractionNext'));return;}app.innerHTML=card('<h2>✅ Richtig!</h2><p>'+fractionRun.score+' Punkte</p>'+btn('Weiter ➜','fractionNext'));}
function fractionShowSolution(){if(!fractionPendingSolution)return;const q=fractionPendingSolution.q;fractionPendingSolution=null;app.innerHTML=card('<h2>❌ Richtige Lösung</h2><p><strong>Antwort:</strong> '+mathText(q.options[q.correct])+'</p><p style="white-space:pre-line"><strong>Rechenweg:</strong> '+mathText(q.explain)+'</p><p>'+fractionRun.score+' Punkte</p>'+btn('Weiter ➜','fractionNext'));}
function mathStart(b,resume=false){if(mathNeedName((resume?'mathResume':'mathStart')+b))return;const s=resume?mathLoad(mathName,b):null;mathRun=s&&s.index>=0?s:{b,index:0,score:0,finished:false,mistakes:{}};void recordLearningActivity(mathName,mathActivityId(b));mathSave();mathQuestion();}
function mathExamData(b){
 if(b===4)return {title:'Mathe-Klassenarbeit',questions:MATH_EXAM_BATTLE};
 if(b===5)return {title:'Mathe Klassenarbeit Rationale Zahlen',questions:MATH_RATIONAL_EXAM_BATTLE};
 if(b===6)return {title:'Proportional / Antiproportional · Übungsbattle',questions:MATH_PROPORTIONAL_EXAM_BATTLE};
 if(b>=7&&b<=9){const exam=MATH_PROPORTIONAL_CLASSWORKS[b-7];return exam?{title:exam.title,questions:exam.questions,points:exam.points}:null;}
 if(b>=10&&b<=18){const block=MATH_PROPORTIONAL_PRACTICE_BLOCKS[b-10];return block?{title:block.title,questions:block.questions,points:block.points}:null;}
 return null;
}
function mathQuestion(){
 if(!mathRun)return;
 const exam=mathExamData(mathRun.b),questions=exam?.questions,total=questions?.length||30,maxPoints=exam?.points||total*10;
 if(mathRun.index>=total){mathRun.finished=true;mathSave();app.innerHTML=card('<h2>🏆 '+esc(exam?.title||RATIONAL_MATH_TITLES[mathRun.b]+' geschafft!')+'</h2><p>'+mathRun.score+' von '+maxPoints+' Punkten</p>'+btn('Zur Übersicht','mathHome'));return;}
 const q=questions?questions[mathRun.index]:MATH_BATTLES[mathRun.b][mathRun.index],title=exam?.title||RATIONAL_MATH_TITLES[mathRun.b];
 app.innerHTML=card('<h2>🔢 '+esc(title)+'</h2><p>Aufgabe '+(mathRun.index+1)+'/'+total+' · '+mathRun.score+'/'+maxPoints+' Punkte</p><h2>'+mathText(q.q)+'</h2><div class="answers">'+q.options.map((o,i)=>'<button data-mathanswer="'+i+'">'+mathText(o)+'</button>').join('')+'</div>')+card(btn('Zur Mathe-Übersicht','mathHome','alt'));
}
function mathAnswer(i){
 if(!mathRun)return;
 const exam=mathExamData(mathRun.b),questions=exam?.questions,total=questions?.length||30;
 if(mathRun.index>=total)return;
 const q=questions?questions[mathRun.index]:MATH_BATTLES[mathRun.b][mathRun.index],ok=i===q.correct;
 document.querySelectorAll('[data-mathanswer]').forEach(el=>el.disabled=true);
 const exercise=mathActivityId(mathRun.b),topic=mathExamData(mathRun.b)?.title||RATIONAL_MATH_TITLES[mathRun.b]||'Mathe';void recordLearningError(mathName,'math',exercise,mathRun.index,topic,{...q,submittedAnswer:q.options?.[i]??String(i)},ok);if(ok)mathRun.score+=Number(q.points)||10;else mathRun.mistakes[mathRun.index]=(mathRun.mistakes[mathRun.index]||0)+1;
 mathRun.index++;mathSave();
 if(!ok){mathPendingSolution=null;app.innerHTML=card('<h2>❌ Noch nicht richtig</h2><p>Die Lösung und den Rechenweg findest du im Fehlertraining unter „Das muss ich noch lernen“.</p>'+btn('Weiter ➜','mathNext'));return;}
 app.innerHTML=card('<h2>✅ Richtig!</h2><p>'+mathRun.score+' Punkte</p>'+btn('Weiter ➜','mathNext'));
}
function mathShowSolution(){if(!mathPendingSolution)return;const q=mathPendingSolution.q;mathPendingSolution=null;app.innerHTML=card('<h2>❌ Richtige Lösung</h2><p><strong>Antwort:</strong> '+mathText(q.options[q.correct])+'</p><p><strong>Rechenweg:</strong> '+mathText(q.explanation||q.explain||'')+'</p><p>'+mathRun.score+' Punkte</p>'+btn('Weiter ➜','mathNext'));}
function mathFlashStart(){if(mathNeedName('mathFlashStart'))return;mathRun={b:3,index:0,score:0,finished:false,mistakes:{},missed:[],review:false,reviewPos:0,revealed:false};void recordLearningActivity(mathName,'math_rational_cards');mathSave();mathFlashShow();}
function mathFlashResume(){if(mathNeedName('mathFlashResume'))return;const s=mathLoad(mathName,3);if(!s){mathFlashStart();return;}void recordLearningActivity(mathName,'math_rational_cards');mathRun={...s,b:3,missed:Array.isArray(s.missed)?s.missed:[],mistakes:s.mistakes||{},review:!!s.review,reviewPos:Number(s.reviewPos)||0,revealed:false};mathFlashShow();}
function mathFlashShow(){if(!mathRun)return;const cards=MATH_CARDS;if(!mathRun.review&&mathRun.index>=cards.length){if(mathRun.missed.length){mathRun.review=true;mathRun.reviewPos=0;mathRun.revealed=false;mathSave();}else{mathRun.finished=true;mathSave();app.innerHTML=card(`<h2>🏁 ${RATIONAL_MATH_TITLES[3]} geschafft!</h2><p>Du hast alle ${cards.length} Karten gelernt.</p><p class="score">${mathRun.score} von ${cards.length*10} Punkten</p>${btn('Zur Mathe-Übersicht','mathHome')}`);return;}}
 if(mathRun.review&&!mathRun.missed.length){mathRun.review=false;mathRun.finished=true;mathSave();app.innerHTML=card(`<h2>🏆 ${RATIONAL_MATH_TITLES[3]} geschafft!</h2><p>Du hast alle Karten noch einmal geübt.</p><p class="score">${mathRun.score} von ${cards.length*10} Punkten</p>${btn('Zur Mathe-Übersicht','mathHome')}`);return;}
 const index=mathRun.review?mathRun.missed[mathRun.reviewPos]:mathRun.index,[q,a]=cards[index];const num=mathRun.review?`Wiederholung ${mathRun.reviewPos+1} von ${mathRun.missed.length}`:`Karte ${mathRun.index+1} von ${cards.length}`;app.innerHTML=card(`<p class="muted">🔢 ${RATIONAL_MATH_TITLES[3]} · ${num} · ${mathRun.score} Punkte</p><div class="bar"><div class="fill" style="width:${mathRun.index/cards.length*100}%"></div></div><h2 style="margin-top:20px">${mathText(q)}</h2>${mathRun.revealed?`<div class="player"><strong>Antwort</strong><p>${mathText(a)}</p></div>${mathRun.review?btn('✅ Jetzt sicher','mathFlashReviewKnown'):btn('✅ Das kann ich','mathFlashKnown')}${mathRun.review?btn('🔁 Noch einmal','mathFlashReviewAgain','alt'):btn('🔁 Noch üben','mathFlashAgain','alt')}`:btn('💡 Antwort aufdecken','mathFlashReveal')}`)+card(btn('Zur Mathe-Übersicht','mathHome','alt'));}
function mathFlashReveal(){if(!mathRun)return;mathRun.revealed=true;mathSave();mathFlashShow();}
function mathFlashKnown(){if(!mathRun||mathRun.review)return;const index=mathRun.index,[prompt,answer]=MATH_CARDS[index]||[];void recordLearningError(mathName,'math','math_rational_cards',index,RATIONAL_MATH_TITLES[3],{
prompt,accepted:[answer||'']},true);mathRun.score+=10;mathRun.index++;mathRun.revealed=false;mathSave();mathFlashShow();}
function mathFlashAgain(){if(!mathRun||mathRun.review)return;const i=mathRun.index,[prompt,answer]=MATH_CARDS[i]||[];void recordLearningError(mathName,'math','math_rational_cards',i,RATIONAL_MATH_TITLES[3],{prompt,accepted:[answer||'']},false);if(!mathRun.missed.includes(i))mathRun.missed.push(i);mathRun.mistakes[i]=(Number(mathRun.mistakes[i])||0)+1;mathRun.index++;mathRun.revealed=false;mathSave();mathFlashShow();}
function mathFlashReviewKnown(){if(!mathRun||!mathRun.review)return;const i=mathRun.missed[mathRun.reviewPos],[prompt,answer]=MATH_CARDS[i]||[];void recordLearningError(mathName,'math','math_rational_cards',i,RATIONAL_MATH_TITLES[3],{prompt,accepted:[answer||'']},true);mathRun.missed=mathRun.missed.filter(x=>x!==i);if(mathRun.reviewPos>=mathRun.missed.length)mathRun.reviewPos=0;mathRun.revealed=false;mathSave();mathFlashShow();}
function mathFlashReviewAgain(){if(!mathRun||!mathRun.review||!mathRun.missed.length)return;mathRun.reviewPos=(mathRun.reviewPos+1)%mathRun.missed.length;mathRun.revealed=false;mathSave();mathFlashShow();}
let proportionalStudyDeck='',proportionalStudyIndex=0,proportionalStudyRevealed=false;
function mathProportionalStudyStart(deck){proportionalStudyDeck=deck;proportionalStudyIndex=0;proportionalStudyRevealed=false;void recordLearningActivity(mathName,`math_proportional_${deck}`);mathProportionalStudyShow();window.scrollTo(0,0);}
function mathProportionalStudyShow(){
 const cards=proportionalStudyDeck==='worksheet'?PROPORTIONAL_WORKSHEET_CARDS:PROPORTIONAL_FLASH_CARDS;
 const isWorksheet=proportionalStudyDeck==='worksheet';
 const title=isWorksheet?'Arbeitsblatt · Begriffe lernen':'Lernkarten · Frage und Antwort';
 const item=cards[proportionalStudyIndex];touchLearningActivity(mathName,`math_proportional_${proportionalStudyDeck}`,{taskTitle:item.front,done:proportionalStudyIndex+(proportionalStudyRevealed?1:0),total:cards.length,revealed:proportionalStudyRevealed,status:isWorksheet?'Arbeitsblatt live':'Lernkarten live'});
 const frontLabel=isWorksheet?'Begriff':'Frage';
 const backLabel=isWorksheet?'Erklärung':'Antwort';
 const percent=Math.round((proportionalStudyIndex+1)/cards.length*100);
 const answer=proportionalStudyRevealed?'<div class="proportional-learning-side proportional-learning-answer"><strong>'+backLabel+'</strong><p>'+esc(item.back)+'</p></div>':btn('💡 '+backLabel+' anzeigen','mathProportionalReveal');
 const navigation=proportionalStudyRevealed?'<div class="proportional-card-nav">'+(proportionalStudyIndex>0?btn('← Zurück','mathProportionalPrevious','alt'):'<span></span>')+btn(proportionalStudyIndex+1<cards.length?'Nächste Karte →':'Fertig','mathProportionalNext')+'</div>':'';
 app.innerHTML=card('<h2>'+title+'</h2><p class="muted">Karte '+(proportionalStudyIndex+1)+' von '+cards.length+'</p><div class="bar"><div class="fill" style="width:'+percent+'%"></div></div><div class="proportional-learning-side proportional-learning-front"><strong>'+frontLabel+'</strong><h3>'+esc(item.front)+'</h3></div>'+answer+navigation)+card(btn('Zurück zum Kapitel','mathViewProportional','alt'));
}
function mathProportionalReveal(){proportionalStudyRevealed=true;mathProportionalStudyShow();}
function mathProportionalNext(){const cards=proportionalStudyDeck==='worksheet'?PROPORTIONAL_WORKSHEET_CARDS:PROPORTIONAL_FLASH_CARDS;if(proportionalStudyIndex+1>=cards.length){touchLearningActivity(mathName,`math_proportional_${proportionalStudyDeck}`,{done:cards.length,total:cards.length,finished:true,status:'abgeschlossen'});mathSelectView('proportional');return;}proportionalStudyIndex++;proportionalStudyRevealed=false;mathProportionalStudyShow();}
function mathProportionalPrevious(){if(proportionalStudyIndex>0)proportionalStudyIndex--;proportionalStudyRevealed=false;mathProportionalStudyShow();}



const DREISATZ_EXERCISE='math_proportional_dreisatz';
const DREISATZ_TASKS=[
 {prompt:'Eine Treppe mit 14 Stufen ist 252 cm hoch. Wie hoch ist eine Treppe mit 5 Stufen?',inputLabel:'Anzahl der Stufen',outputLabel:'Höhe (cm)',inputSingular:'Stufe',inputValue:14,outputValue:252,divideBy:14,unitValue:18,targetValue:5,answer:90,intermediateTolerance:0.000001,unit:'cm',explanation:'252 : 14 = 18 cm pro Stufe. Danach 18 · 5 = 90 cm.'},
 {prompt:'In 3 Stunden werden 240 Teile gefertigt. Wie viele Stunden werden für 600 Teile benötigt?',inputLabel:'Anzahl der Teile',outputLabel:'Zeit (h)',inputSingular:'Teil',inputValue:240,outputValue:3,divideBy:240,unitValue:0.0125,targetValue:600,answer:7.5,intermediateTolerance:0.000001,unit:'h',explanation:'3 : 240 = 0,0125 h pro Teil. Danach 0,0125 · 600 = 7,5 h.'},
 {prompt:'Ein Auto verbraucht 6 l Benzin auf 100 km. Wie viel Benzin verbraucht es auf 245 km?',inputLabel:'Strecke (km)',outputLabel:'Verbrauch (l)',inputSingular:'km',inputValue:100,outputValue:6,divideBy:100,unitValue:0.06,targetValue:245,answer:14.7,intermediateTolerance:0.000001,unit:'l',explanation:'6 : 100 = 0,06 l pro km. Danach 0,06 · 245 = 14,7 l.'},
 {prompt:'100 ml Cola enthalten 10,6 g Zucker. In wie viel ml Cola sind 90,1 g Zucker?',inputLabel:'Zuckermenge (g)',outputLabel:'Cola (ml)',inputSingular:'g Zucker',inputValue:10.6,outputValue:100,divideBy:10.6,unitValue:100/10.6,targetValue:90.1,answer:850,intermediateTolerance:0.01,unit:'ml',explanation:'100 : 10,6 = 9,43396… ml pro g. Danach 9,43396… · 90,1 = 850 ml.'},
 {prompt:'4 DVDs kosten 31,60 €. Wie viel kosten 3 DVDs?',inputLabel:'Anzahl der DVDs',outputLabel:'Preis (€)',inputSingular:'DVD',inputValue:4,outputValue:31.6,divideBy:4,unitValue:7.9,targetValue:3,answer:23.7,intermediateTolerance:0.000001,unit:'€',explanation:'31,60 : 4 = 7,90 € pro DVD. Danach 7,90 · 3 = 23,70 €.'},
 {prompt:'Für 5 Regale sind 180 Schrauben nötig. Wie viele Schrauben sind für 12 Regale nötig?',inputLabel:'Anzahl der Regale',outputLabel:'Schrauben',inputSingular:'Regal',inputValue:5,outputValue:180,divideBy:5,unitValue:36,targetValue:12,answer:432,intermediateTolerance:0.000001,unit:'Schrauben',explanation:'180 : 5 = 36 Schrauben pro Regal. Danach 36 · 12 = 432 Schrauben.'},
 {prompt:'80,5 m³ Wasser füllen 7 Becken. Wie viel Wasser benötigt man für 4 Becken?',inputLabel:'Anzahl der Becken',outputLabel:'Wasser (m³)',inputSingular:'Becken',inputValue:7,outputValue:80.5,divideBy:7,unitValue:11.5,targetValue:4,answer:46,intermediateTolerance:0.000001,unit:'m³',explanation:'80,5 : 7 = 11,5 m³ pro Becken. Danach 11,5 · 4 = 46 m³.'},
 {prompt:'In 2 kg einer Farbmischung sind 0,3 kg Rot. Wie viel Rot ist in 7 kg der Farbmischung?',inputLabel:'Farbmischung (kg)',outputLabel:'Rotanteil (kg)',inputSingular:'kg Mischung',inputValue:2,outputValue:0.3,divideBy:2,unitValue:0.15,targetValue:7,answer:1.05,intermediateTolerance:0.000001,unit:'kg',explanation:'0,3 : 2 = 0,15 kg Rot pro kg Mischung. Danach 0,15 · 7 = 1,05 kg.'}
];
function mathDreisatzStart(){if(mathNeedName('mathDreisatzStart'))return;mathView='proportionalDreisatz';mathHome();window.scrollTo(0,0);}
function mathDreisatzRender(){
 const cards=DREISATZ_TASKS.map((task,index)=>{
  const first=index*6,taskSelector='[data-dreisatz-task="'+index+'"]';
  const inputStyle='display:inline-block;width:94px;max-width:100%;margin:3px 0;padding:9px;border-radius:8px;border:2px solid #8092ad;background:#fff;color:#172337;font-size:16px';
  const field=(part,disabled,label)=>{const flat=first+part;return '<input id="dreisatz-answer-'+flat+'" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-dreisatz-answer="'+flat+'" data-dreisatz-task="'+index+'" data-dreisatz-part="'+part+'" aria-label="'+esc(label)+' für Aufgabe '+(index+1)+'" placeholder="?" '+(disabled?'disabled ':'')+'style="'+inputStyle+'"><small id="dreisatz-result-'+flat+'" aria-live="polite" class="muted"></small>';};
  const lockedTarget='?';
  return '<article class="player proportional-test-card"><h3>Aufgabe '+(index+1)+'</h3><p>'+esc(task.prompt)+'</p><div class="proportional-table-wrap"><table class="proportional-table"><thead><tr><th scope="col">Schritt</th><th scope="col">'+esc(task.inputLabel)+'</th><th scope="col">'+esc(task.outputLabel)+'</th></tr></thead><tbody><tr><th scope="row">Gegeben</th><td>'+String(task.inputValue).replace('.',',')+'</td><td>'+String(task.outputValue).replace('.',',')+'</td></tr><tr class="table-rule"><th scope="row">1. Schritt: teilen</th><td>: '+field(0,false,'Divisor der linken Spalte')+'</td><td>: '+field(1,false,'Divisor der rechten Spalte')+'</td></tr><tr><th scope="row">Für 1 '+esc(task.inputSingular)+'</th><td>1</td><td>'+field(2,true,'Ergebnis nach dem Teilen')+'</td></tr><tr class="table-rule"><th scope="row">2. Schritt: multiplizieren</th><td>· '+field(3,true,'Multiplikator der linken Spalte')+'</td><td>· '+field(4,true,'Multiplikator der rechten Spalte')+'</td></tr><tr><th scope="row">Gesucht</th><td>'+lockedTarget+'</td><td>'+field(5,true,'Endergebnis')+'</td></tr></tbody></table></div></article>';
 }).join('');
 app.innerHTML=card('<h2>🧮 Dreisatz · Schritt für Schritt</h2><p>Wie auf dem Arbeitsblatt: Trage bei „:“ selbst ein, durch welche Zahl geteilt wird. Berechne danach den Wert für 1. Im zweiten Schritt trägst du bei „·“ selbst ein, mit welcher Zahl multipliziert wird. Die Faktoren kommen in beide Spalten.</p><p class="muted">8 Aufgaben · 48 Eintragungen · Dezimalzahlen mit Komma oder Punkt</p>'+cards+'<a class="proportional-video-link" href="./dreisatz-proportional-aufgaben.pdf?v=20261118" target="_blank" rel="noopener">📄 Originalblatt öffnen oder drucken</a>')+card(btn('Zurück zu Proportional / Antiproportional','mathViewProportional','alt'));
}
function mathDreisatzUnlock(taskIndex){
 const fields=Array.from(app.querySelectorAll('[data-dreisatz-task="'+taskIndex+'"]'));
 const get=part=>fields.find(field=>Number(field.dataset.dreisatzPart)===part);
 const divideReady=get(0)?.dataset.dreisatzCorrect==='true'&&get(1)?.dataset.dreisatzCorrect==='true';
 if(get(2))get(2).disabled=!divideReady;
 const unitReady=divideReady&&get(2)?.dataset.dreisatzCorrect==='true';
 if(get(3))get(3).disabled=!unitReady;
 if(get(4))get(4).disabled=!unitReady;
 const multiplyReady=unitReady&&get(3)?.dataset.dreisatzCorrect==='true'&&get(4)?.dataset.dreisatzCorrect==='true';
 if(get(5))get(5).disabled=!multiplyReady;
 const targetCell=fields[0]?.closest('tbody')?.querySelector('tr:last-child td:first-of-type');
 if(targetCell)targetCell.textContent=multiplyReady?String(DREISATZ_TASKS[taskIndex].targetValue).replace('.',','):'?';
}
async function mathDreisatzCheck(field){
 const flatIndex=Number(field.dataset.dreisatzAnswer),taskIndex=Number(field.dataset.dreisatzTask),part=Number(field.dataset.dreisatzPart),task=DREISATZ_TASKS[taskIndex],raw=String(field.value||'').trim();
 if(!task||!Number.isInteger(flatIndex)||flatIndex<0||flatIndex>=DREISATZ_TASKS.length*6||field.dataset.dreisatzChecking==='1')return;
 if(!raw){field.dataset.dreisatzCorrect='';field.style.borderColor='#8092ad';const status=document.getElementById('dreisatz-result-'+flatIndex);if(status)status.textContent='';mathDreisatzUnlock(taskIndex);await mathDreisatzSaveLiveState(flatIndex);return;}
 if(field.disabled)return;
 field.dataset.dreisatzChecking='1';
 try{
  await ensureFirebaseAuth();
  const expected=part===0||part===1?task.divideBy:part===2?task.unitValue:part===3||part===4?task.targetValue:task.answer;
  const tolerance=part===2?task.intermediateTolerance:0.000001,value=Number(raw.replace(/\s/g,'').replace(',','.')),correct=Number.isFinite(value)&&Math.abs(value-expected)<tolerance,at=Date.now();
  field.dataset.dreisatzCorrect=correct?'true':'false';field.dataset.dreisatzUpdatedAt=String(at);field.style.borderColor=correct?'#63e6b3':'#ff8b92';
  const result=document.getElementById('dreisatz-result-'+flatIndex),unit=part===2||part===5?' '+task.unit:'';
  const prompts=['Divisor in Spalte 1','Divisor in Spalte 2','Ergebnis nach dem Teilen','Multiplikator in Spalte 1','Multiplikator in Spalte 2','Endergebnis'];
  if(result){
   if(correct)result.innerHTML='<strong style="color:#63e6b3">✅ Richtig!</strong>';
   else result.innerHTML='<strong style="color:#ff9ca5">❌ Noch nicht richtig.</strong><br>Richtige Zahl: <strong>'+esc(String(expected).replace('.',','))+esc(unit)+'</strong><br>'+esc(task.explanation);
  }
  mathDreisatzUnlock(taskIndex);
  await mathDreisatzSaveLiveState(flatIndex,at);
  const prompt=task.prompt+' · '+prompts[part];
  const expectedText=String(expected).replace('.',',');
  await recordLearningError(mathName,'math',DREISATZ_EXERCISE,flatIndex,'Proportional / Antiproportional · Dreisatz · Aufgabe '+(taskIndex+1),{prompt,submittedAnswer:raw,answer:expectedText,explanation:task.explanation},correct,at);
 }catch(error){
  const result=document.getElementById('dreisatz-result-'+flatIndex);
  if(result)result.textContent='Eingabe konnte gerade nicht gespeichert werden. Bitte Verbindung prüfen und die Antwort erneut eingeben.';
  console.warn('Dreisatz-Antwort konnte nicht gespeichert werden:',error);
 }finally{field.dataset.dreisatzChecking='0';}
}
async function mathDreisatzSaveLiveState(activeIndex,activeAt=Date.now()){
 const fields=Array.from(app.querySelectorAll('[data-dreisatz-answer]'));
 const answers=fields.map(field=>String(field.value||''));
 const updated=fields.map(field=>Number(field.dataset.dreisatzUpdatedAt)||0);
 if(Number.isInteger(activeIndex)){answers[activeIndex]=String(fields[activeIndex]?.value||'');updated[activeIndex]=String(fields[activeIndex]?.value||'').trim()?activeAt:0;}
 const entered=fields.filter(field=>String(field.value||'').trim()).length;
 const correctCount=fields.filter(field=>field.dataset.dreisatzCorrect==='true').length;
 const prompts=DREISATZ_TASKS.flatMap((task,index)=>[
  task.prompt+' · Aufgabe '+(index+1)+' · Divisor links',task.prompt+' · Aufgabe '+(index+1)+' · Divisor rechts',
  task.prompt+' · Aufgabe '+(index+1)+' · Einheitswert',task.prompt+' · Aufgabe '+(index+1)+' · Multiplikator links',
  task.prompt+' · Aufgabe '+(index+1)+' · Multiplikator rechts',task.prompt+' · Aufgabe '+(index+1)+' · Endergebnis'
 ]);
 const liveState={taskTitle:'Dreisatz · Schritt',done:entered,total:DREISATZ_TASKS.length*6,draftAnswers:answers,draftUpdatedAt:updated,draftPrompts:prompts,status:entered+' von 48 Eintragungen · '+correctCount+' richtig'};
 await recordLearningActivity(mathName,DREISATZ_EXERCISE,false,liveState);
}

const TRIANGLE_TASK_SETS={"winkel":{"title":"Winkel im Dreieck","icon":"📐","questions":[{"q":"Im Dreieck sind zwei Winkel 38° und 31°. Wie groß ist der dritte Winkel γ?","options":["101°","111°","121°","69°"],"correct":1,"explanation":"γ = 180° − 38° − 31° = 111°."},{"q":"Ein Dreieck hat die Winkel 51° und 99°. Wie groß ist der fehlende Winkel α?","options":["20°","30°","40°","129°"],"correct":1,"explanation":"α = 180° − 51° − 99° = 30°."},{"q":"In einem Dreieck sind zwei Winkel 47° und 32°. Wie groß ist der dritte Winkel?","options":["79°","91°","101°","111°"],"correct":2,"explanation":"180° − 47° − 32° = 101°."},{"q":"β = 90° und γ = 34°. Berechne α.","options":["46°","56°","66°","124°"],"correct":1,"explanation":"α = 180° − 90° − 34° = 56°."},{"q":"α = 60° und γ = 75°. Wie groß ist β?","options":["35°","45°","55°","75°"],"correct":1,"explanation":"β = 180° − 60° − 75° = 45°."},{"q":"β = 45° und γ = 105°. Wie groß ist α?","options":["20°","30°","40°","60°"],"correct":1,"explanation":"α = 180° − 45° − 105° = 30°."},{"q":"Ein rechtwinkliges Dreieck hat außerdem einen Winkel von 23°. Wie groß ist der dritte Winkel?","options":["57°","67°","77°","90°"],"correct":1,"explanation":"180° − 90° − 23° = 67°."},{"q":"Welche drei Winkel können zusammen ein Dreieck bilden?","options":["50°, 60°, 70°","40°, 60°, 70°","80°, 50°, 40°","90°, 60°, 40°"],"correct":0,"explanation":"Nur 50° + 60° + 70° ergeben 180°."}]},"formen":{"title":"Dreiecksformen","icon":"🔺","questions":[{"q":"Ein Dreieck hat drei gleich lange Seiten. Wie heißt es nach seinen Seiten?","options":["allgemein","gleichschenklig","gleichseitig","rechtwinklig"],"correct":2,"explanation":"Bei einem gleichseitigen Dreieck sind alle drei Seiten gleich lang."},{"q":"Ein Dreieck hat genau einen Winkel von 90°. Wie heißt es nach seinen Winkeln?","options":["spitzwinklig","stumpfwinklig","rechtwinklig","gleichseitig"],"correct":2,"explanation":"Ein Dreieck mit einem 90°-Winkel heißt rechtwinklig."},{"q":"Die Seiten eines Dreiecks sind 5 cm, 5 cm und 5 cm. Welche Aussage passt?","options":["gleichseitig und spitzwinklig","gleichschenklig und rechtwinklig","allgemein und stumpfwinklig","gleichseitig und rechtwinklig"],"correct":0,"explanation":"Alle Seiten sind gleich lang. Daher sind alle Winkel 60° und spitz."},{"q":"Ein Dreieck hat die Winkel 90°, 35° und 55°. Welche Winkelart ist es?","options":["spitzwinklig","rechtwinklig","stumpfwinklig","gleichseitig"],"correct":1,"explanation":"Ein Winkel ist genau 90°."},{"q":"In einem gleichschenkligen Dreieck ist jeder Basiswinkel 34°. Wie groß ist der dritte Winkel?","options":["68°","102°","112°","146°"],"correct":2,"explanation":"Die Basiswinkel sind gleich: 180° − 34° − 34° = 112°."},{"q":"Ein Winkel eines gleichschenkligen Dreiecks ist 38°. Welche Kombinationen für die beiden anderen Winkel sind möglich?","options":["71° und 71° oder 38° und 104°","38° und 38° oder 71° und 71°","90° und 52° oder 38° und 104°","71° und 38° oder 90° und 52°"],"correct":0,"explanation":"Ist 38° der Spitzenwinkel, bleiben zweimal 71°. Ist 38° ein Basiswinkel, ist der andere auch 38° und der Spitzenwinkel 104°."},{"q":"Kann ein Dreieck zwei stumpfe Winkel haben?","options":["Ja, immer","Ja, wenn es gleichschenklig ist","Nein, denn die Winkelsumme beträgt 180°","Nein, Dreiecke haben nie stumpfe Winkel"],"correct":2,"explanation":"Zwei Winkel über 90° würden zusammen schon mehr als 180° ergeben."},{"q":"Ein Dreieck hat die Seiten 4 cm, 5 cm und 6 cm. Wie heißt es nach seinen Seiten?","options":["gleichseitig","gleichschenklig","allgemein","rechtwinklig"],"correct":2,"explanation":"Alle drei Seitenlängen sind verschieden. Es ist ein allgemeines Dreieck."}]},"konstruieren":{"title":"Dreiecke konstruieren","icon":"📏","questions":[{"q":"Drei Seitenlängen eines Dreiecks sind gegeben. Welcher Kongruenzsatz passt?","options":["SSS","SWS","WSW","SsW"],"correct":0,"explanation":"SSS bedeutet: Seite, Seite, Seite."},{"q":"Zwei Seiten und der Winkel dazwischen sind gegeben. Welcher Kongruenzsatz passt?","options":["SSS","SWS","WSW","SsW"],"correct":1,"explanation":"SWS: Der gegebene Winkel liegt zwischen den beiden gegebenen Seiten."},{"q":"Zwei Winkel und die dazwischenliegende Seite sind gegeben. Welcher Kongruenzsatz passt?","options":["SSS","SWS","WSW","SsW"],"correct":2,"explanation":"WSW: Winkel, Seite, Winkel."},{"q":"Bei welchem Fall sind zwei Seiten und ein Winkel gegeben, der einer dieser Seiten gegenüberliegt?","options":["SSS","SWS","WSW","SsW"],"correct":3,"explanation":"Das ist der Kongruenzsatz SsW."},{"q":"Gegeben sind c = 7 cm, α = 81° und γ = 63°. Wie groß ist β?","options":["26°","36°","46°","99°"],"correct":1,"explanation":"β = 180° − 81° − 63° = 36°. Die Angaben entsprechen WSW."},{"q":"Gegeben sind a = 3 cm, b = 5 cm und c = 6 cm. Mit welchem Satz konstruierst du das Dreieck?","options":["SSS","SWS","WSW","SsW"],"correct":0,"explanation":"Alle drei Seiten sind gegeben: SSS."},{"q":"Für ein gleichschenkliges Dreieck ist ein Schenkel 2,25 m lang. In der maßstäblichen Zeichnung misst die Grundseite ungefähr 6,4 cm bei Maßstab 1:50. Wie breit ist das Haus ungefähr?","options":["1,28 m","2,25 m","3,2 m","6,4 m"],"correct":2,"explanation":"6,4 cm × 50 = 320 cm = 3,2 m."},{"q":"Gegeben sind zwei Seiten und ein Winkel, der nicht zwischen den beiden Seiten liegt. Welcher Satz kann passen, wenn der Winkel der längeren gegebenen Seite gegenüberliegt?","options":["SSS","SWS","WSW","SsW"],"correct":3,"explanation":"Das ist der SsW-Fall."}]},"thales":{"title":"Satz des Thales","icon":"⭕","questions":[{"q":"AB ist der Durchmesser eines Halbkreises. Punkt C liegt auf dem Halbkreis. Wie groß ist der Winkel ACB?","options":["45°","60°","90°","180°"],"correct":2,"explanation":"Nach dem Satz des Thales ist der Winkel über dem Durchmesser immer 90°."},{"q":"Welcher Punkt kann auf dem Thaleskreis über AB liegen?","options":["Ein Punkt, bei dem der Winkel ACB 70° beträgt","Ein Punkt, bei dem der Winkel ACB 90° beträgt","Ein Punkt, bei dem der Winkel ACB 110° beträgt","Keiner dieser Punkte"],"correct":1,"explanation":"Nur ein rechter Winkel passt zum Thaleskreis."},{"q":"In einem Dreieck auf dem Thaleskreis ist ein spitzer Winkel 36°. Wie groß ist der andere spitze Winkel?","options":["44°","54°","64°","90°"],"correct":1,"explanation":"Die beiden spitzen Winkel ergeben zusammen 90°: 90° − 36° = 54°."},{"q":"Der Mittelpunkt M liegt auf der Strecke AB. Welche besondere Bedeutung hat M beim Thaleskreis?","options":["M ist der Mittelpunkt des Durchmessers AB","M ist immer ein Eckpunkt des Dreiecks","M ist der Schnittpunkt aller Höhen","M ist der größte Winkel"],"correct":0,"explanation":"Der Durchmesser AB geht durch den Mittelpunkt M des Halbkreises."},{"q":"Ein Dreieck hat einen rechten Winkel bei C. Welche Seite ist dann der Durchmesser des Thaleskreises?","options":["AC","BC","AB","Keine Seite"],"correct":2,"explanation":"Der rechte Winkel liegt gegenüber dem Durchmesser. Deshalb ist AB der Durchmesser."}]},"hoehen":{"title":"Höhen, Mittelsenkrechte und Umkreis","icon":"📍","questions":[{"q":"Was ist eine Höhe im Dreieck?","options":["Eine Strecke vom Eckpunkt senkrecht zur gegenüberliegenden Seite","Eine Linie durch zwei Seitenmittelpunkte","Eine Seite, die immer waagerecht liegt","Eine Winkelhalbierende"],"correct":0,"explanation":"Eine Höhe steht senkrecht auf der gegenüberliegenden Seite oder deren Verlängerung."},{"q":"Die Seite AB heißt c. Wie heißt die Höhe, die von C senkrecht auf c fällt?","options":["hₐ","hᵦ","h𝑐","m𝑐"],"correct":2,"explanation":"Die Höhe auf Seite c heißt h_c."},{"q":"A(1|1), B(6|1), C(4|6). Die Seite AB ist waagerecht. Wie lang ist die Höhe von C auf AB?","options":["3 Einheiten","4 Einheiten","5 Einheiten","6 Einheiten"],"correct":2,"explanation":"AB liegt auf y = 1. Der senkrechte Abstand von C mit y = 6 beträgt 5."},{"q":"Ein Kanal ist im Maßstab 1:500 gezeichnet. Die gemessene Breite beträgt 3 cm. Wie breit ist der Kanal in Wirklichkeit?","options":["1,5 m","15 m","150 m","1 500 m"],"correct":1,"explanation":"3 cm × 500 = 1 500 cm = 15 m."},{"q":"Wo schneiden sich die drei Mittelsenkrechten eines Dreiecks?","options":["Im Höhenschnittpunkt","Im Umkreismittelpunkt","Im Schwerpunkt","Auf einer Dreiecksseite"],"correct":1,"explanation":"Die Mittelsenkrechten treffen sich im Mittelpunkt des Umkreises."},{"q":"Der Schnittpunkt zweier Mittelsenkrechten hat zu A und B denselben Abstand. Was gilt für jeden Punkt auf der Mittelsenkrechten von AB?","options":["Er ist von A und B gleich weit entfernt","Er liegt immer auf AB","Er bildet mit AB immer 90°","Er ist näher an A als an B"],"correct":0,"explanation":"Jeder Punkt auf der Mittelsenkrechten einer Strecke ist von deren Endpunkten gleich weit entfernt."},{"q":"Zu zwei Punkten A(1|3) und B(4|0) liegt der Mittelpunkt der Strecke bei M(2,5|1,5). Wo verläuft die Mittelsenkrechte?","options":["Durch M und senkrecht zu AB","Durch A und parallel zu AB","Durch B und parallel zu AB","Immer waagerecht"],"correct":0,"explanation":"Die Mittelsenkrechte geht durch den Streckenmittelpunkt und steht senkrecht auf der Strecke."}]},"training":{"title":"Basistraining","icon":"🧠","questions":[{"q":"Bei zwei parallelen Geraden g ∥ h schneidet eine Gerade beide. Ein Winkel ist 115°. Wie groß ist der zugehörige Nebenwinkel?","options":["55°","65°","115°","245°"],"correct":1,"explanation":"Nebenwinkel ergeben 180°: 180° − 115° = 65°."},{"q":"Im Dreieck ABC sind α = 82° und γ = 34°. Wie groß ist β?","options":["54°","64°","74°","84°"],"correct":1,"explanation":"β = 180° − 82° − 34° = 64°."},{"q":"Im Dreieck ABC sind α = 106° und β = 17°. Wie groß ist γ?","options":["47°","57°","67°","77°"],"correct":1,"explanation":"γ = 180° − 106° − 17° = 57°."},{"q":"Wie heißt die Gerade, auf der alle Punkte von A und B gleich weit entfernt sind?","options":["Höhe","Winkelhalbierende","Mittelsenkrechte von AB","Seitenhalbierende"],"correct":2,"explanation":"Die Menge aller Punkte mit gleichem Abstand zu A und B ist die Mittelsenkrechte von AB."},{"q":"Ein Dreieck ist gleichseitig. Wie groß ist jeder Innenwinkel?","options":["45°","60°","90°","120°"],"correct":1,"explanation":"180° geteilt durch 3 ergibt 60°."},{"q":"Ein Dreieck hat α = 43° und β = 68°. Wie groß ist γ?","options":["59°","69°","79°","89°"],"correct":1,"explanation":"γ = 180° − 43° − 68° = 69°."}]}};

const ANGLE_SETS={"grundlagen":{"title":"Aufgaben 1–4 · Grundlagen","icon":"📐","questions":[{"q":"1a: Wie heißt der gemeinsame Punkt zweier Schenkel?","options":["Scheitelpunkt","Schenkel","Winkelbogen"],"correct":0,"explanation":"Richtig: Scheitelpunkt"},{"q":"1b: Wie heißen die beiden Strahlen eines Winkels?","options":["Scheitel","Schenkel","Seitenflächen"],"correct":1,"explanation":"Richtig: Schenkel"},{"q":"2a/4: Stehleiter – Winkelart?","options":["recht","stumpf","spitz"],"correct":2,"explanation":"Richtig: spitz"},{"q":"2b/4: Uhr mit Zeigern auf 3 und 12 – Winkelart?","options":["recht","spitz","stumpf"],"correct":0,"explanation":"Richtig: recht"},{"q":"2c/4: Leicht geöffnete Filmklappe – Winkelart?","options":["recht","spitz","stumpf"],"correct":1,"explanation":"Richtig: spitz"},{"q":"2d/4: Weit geöffnete Schere (über 90°) – Winkelart?","options":["spitz","recht","stumpf"],"correct":2,"explanation":"Richtig: stumpf"},{"q":"3: Welches Zeichen steht für Alpha?","options":["β","γ","α","δ"],"correct":2,"explanation":"Richtig: α"},{"q":"3: Welches Zeichen steht für Beta?","options":["α","γ","δ","β"],"correct":3,"explanation":"Richtig: β"},{"q":"3: Welches Zeichen steht für Gamma?","options":["γ","α","β","δ"],"correct":0,"explanation":"Richtig: γ"},{"q":"3: Welches Zeichen steht für Delta?","options":["α","δ","β","γ"],"correct":1,"explanation":"Richtig: δ"}]}};
Object.assign(TRIANGLE_TASK_SETS,Object.fromEntries(Object.entries(ANGLE_SETS).map(([k,v])=>['angles_'+k,v])));
function angleKind(n){return n===360?'voll':n===180?'gestreckt':n===90?'recht':n<90?'spitz':n<180?'stumpf':'überstumpf';}
function angleSvg(n,protractor=false){const x=150+110*Math.cos(n*Math.PI/180),y=150-110*Math.sin(n*Math.PI/180);let ticks='';if(protractor)for(let a=0;a<=180;a+=5){const t=a*Math.PI/180;const p=(r)=>[150+r*Math.cos(t),150-r*Math.sin(t)];const u=p(120),v=p(a%10===0?109:115),w=p(98);ticks+='<line x1="'+u[0]+'" y1="'+u[1]+'" x2="'+v[0]+'" y2="'+v[1]+'" stroke="#64748b"/>';if(a%30===0)ticks+='<text x="'+w[0]+'" y="'+w[1]+'" font-size="10" text-anchor="middle" fill="#334155">'+a+'</text>';}return '<svg viewBox="0 0 300 280" style="width:100%;max-height:300px;background:white;border-radius:12px">'+ticks+'<line x1="150" y1="150" x2="270" y2="150" stroke="#111827" stroke-width="3"/><line x1="150" y1="150" x2="'+x+'" y2="'+y+'" stroke="#2563eb" stroke-width="3"/><circle cx="150" cy="150" r="4" fill="#111827"/><text x="140" y="168" fill="#111827">S</text>'+(n===360?'<circle cx="150" cy="150" r="30" fill="none" stroke="#2563eb" stroke-width="2"/>':'')+'</svg>';}
const angleTasks=[...[[5,30],[5,140],[6,55],[6,24],[6,75],[7,120],[7,135],[7,160]].map(([group,n])=>({group,n,mode:group===5?'draw':'measure'})),...[15,30,145,175].map(n=>({group:8,n,mode:'draw'})),...[180,90,360].map(n=>({group:9,n,mode:'draw'})),...[52,95,72,136].map(n=>({group:10,n,mode:'draw'}))];
let angleRun=null;
function mathAngles(){if(!mathName){mathNeedName('mathAngles');return;}const tiles=[['01–04','Grundlagen','Scheitel, Schenkel und Winkelarten','🧠','mathTriangleStart_angles_grundlagen','#a78bfa'],['05','Winkel einstellen','30° und 140°','🎛️','angleStart_5','#2dd4bf'],['06','Winkel messen','Mit dem Geodreieck','📏','angleStart_6','#38bdf8'],['07','Winkel bestimmen','Messen und benennen','📐','angleStart_7','#38bdf8'],['08','Winkel zeichnen','Vier vorgegebene Winkel','✏️','angleStart_8','#fbbf24'],['09','Besondere Winkel','90°, 180° und 360°','🔄','angleStart_9','#fbbf24'],['10','Winkel farbig markieren','Spitz oder stumpf?','🎨','angleStart_10','#fb7185']];app.innerHTML=card('<div style="font-size:12px;letter-spacing:.14em;color:#82f5ff;font-weight:800">MATHE · KLASSE 7</div><h2 style="margin:8px 0">📐 Winkel</h2><p class="muted">Messen, zeichnen und berechnen</p>'+childLearningIdentity(mathName,'mathTriangleChangeName')+'<div style="display:grid;gap:12px;margin-top:20px">'+tiles.map(([num,title,desc,icon,action,color])=>'<button data-angle-menu="'+action+'" style="width:100%;display:flex;align-items:center;gap:12px;text-align:left;background:linear-gradient(120deg,#243452,#181d40);color:white;border:1px solid '+color+';border-left:5px solid '+color+';box-shadow:none;padding:14px;border-radius:15px;min-height:84px"><span style="font-size:26px;width:38px;text-align:center;flex-shrink:0">'+icon+'</span><span style="flex:1;min-width:0"><span style="display:block;color:'+color+';font-size:11px;letter-spacing:.08em">AUFGABE '+num+'</span><strong style="display:block;font-size:17px;margin:3px 0">'+title+'</strong><span style="display:block;color:#c3cfdf;font-size:12px;font-weight:500">'+desc+'</span></span><span style="font-size:24px;color:'+color+'">›</span></button>').join('')+'</div>')+card('<div class="name-actions">'+btn('Zur Mathe-Auswahl','mathNewHome','alt')+'</div>');app.querySelectorAll('[data-angle-menu]').forEach(b=>b.onclick=()=>mathAction(b.dataset.angleMenu));}
function angleStart(g){angleRun={g,i:0,id:'angle_'+Date.now()+'_'+Math.random().toString(36).slice(2),busy:false};angleShow();}
function angleShow(){const r=angleRun,qs=angleTasks.filter(t=>t.group===r.g),q=qs[r.i];if(!q){app.innerHTML=card('<h2>Geschafft!</h2>'+btn('Zur Winkelübersicht','mathAngles'));return;}const draw=q.mode==='draw';app.innerHTML=card('<h2>Aufgabe '+r.g+' · '+(r.i+1)+'/'+qs.length+'</h2><p>'+(draw?'Stelle den Winkel '+q.n+'° ein.':'Miss den Winkel mit der Skala.')+'</p><div id="angleGraphic">'+angleSvg(draw?0:q.n,!draw)+'</div>'+(draw?'<label>Winkel einstellen <input id="angleValue" type="range" min="0" max="360" value="0" step="1"></label><output id="angleOutput">0°</output>':'<label>Winkelgröße in Grad<input id="angleValue" type="number" min="0" max="360" inputmode="numeric"></label>')+'<label>Winkelart<select id="angleType"><option value="">Bitte wählen</option>'+['spitz','recht','stumpf','gestreckt','überstumpf','voll'].map(k=>'<option>'+k+'</option>').join('')+'</select></label>'+(r.g===10?'<label>Farbe<select id="angleColor"><option value="">Bitte wählen</option><option>rot</option><option>blau</option></select></label>':'')+'<button id="angleCheck">Antwort prüfen</button><p id="angleFeedback" aria-live="polite"></p>')+card(btn('Zur Winkelübersicht','mathAngles','alt'));const input=document.getElementById('angleValue');if(draw)input.oninput=()=>{document.getElementById('angleGraphic').innerHTML=angleSvg(Number(input.value));document.getElementById('angleOutput').textContent=input.value+'°';};document.getElementById('angleCheck').onclick=async()=>{if(r.busy)return;const type=document.getElementById('angleType').value,color=document.getElementById('angleColor')?.value||'',feedback=document.getElementById('angleFeedback');if(input.value===''||!type||(r.g===10&&!color)){feedback.textContent='Bitte alle Angaben ausfüllen.';return;}const n=Number(input.value),kind=angleKind(q.n),expectedColor=kind==='spitz'?'rot':'blau',ok=Math.abs(n-q.n)<=(draw?0:2)&&type===kind&&(r.g!==10||color===expectedColor);r.busy=true;const saved=await recordLearningError(mathName,'math','math_triangles_angles_'+r.g,r.i,'Winkel · Aufgabe '+r.g,{prompt:'Aufgabe '+r.g+' · '+(draw?'Zeichne '+q.n+'°':'Miss Winkel '+(r.i+1)),submittedAnswer:n+'° · '+type+(color?' · '+color:''),accepted:[q.n+'° · '+kind+(r.g===10?' · '+expectedColor:'')],runId:r.id},ok);r.busy=false;if(!saved){feedback.textContent='Nicht gespeichert (Verbindung oder Wertungszeit prüfen).';return;}feedback.textContent=ok?'Richtig!':'Lösung: '+q.n+'° · '+kind+(r.g===10?' · '+expectedColor:'');document.getElementById('angleCheck').disabled=true;const next=document.createElement('button');next.textContent='Weiter';next.onclick=()=>{r.i++;angleShow();};feedback.after(next);};}

let triangleRun=null;
function mathNewHome(){app.innerHTML=card('<h2>🧮 Mathe</h2><p>Wähle ein Thema.</p><div class="name-actions">'+btn('📐 Dreiecke','mathTriangles','math-choice-diagrams')+btn('📐 Winkel','mathAngles','math-choice-diagrams')+'</div>')+card(btn('Zurück zur Startseite','home','alt'));}
function mathTriangleInfo(){app.innerHTML=card("<article class=\"proportional-notes\">\n<h2>📘 Informationen über Dreiecke</h2>\n<p>Gehe die Schritte der Reihe nach durch. So lernst du zuerst den Aufbau kennen und kannst danach Winkel berechnen und Dreiecke konstruieren.</p>\n<section class=\"proportional-note proportional-card\"><div class=\"proportional-note-heading\"><span class=\"proportional-note-icon\">1</span><div><span class=\"proportional-kicker\">Zuerst verstehen</span><h3>Aufbau und Beschriftung</h3></div></div>\n<p>Ein Dreieck hat drei Eckpunkte, drei Seiten und drei Innenwinkel. Die Eckpunkte heißen meist <strong>A, B, C</strong>. Die gegenüberliegenden Seiten heißen <strong>a, b, c</strong>; die Winkel heißen <strong>α (Alpha), β (Beta), γ (Gamma)</strong>. Beschriftet wird der Reihe nach gegen den Uhrzeigersinn.</p>\n<div style=\"max-width:320px;margin:12px auto;padding:10px;background:rgba(255,255,255,.08);border-radius:14px\"><svg viewBox=\"0 0 300 180\" role=\"img\" aria-label=\"Dreieck ABC mit Seiten a, b und c sowie Winkeln Alpha, Beta und Gamma\" style=\"width:100%;height:auto\"><path d=\"M45 145 L150 25 L255 145 Z\" fill=\"rgba(48,239,255,.12)\" stroke=\"#82f5ff\" stroke-width=\"4\"/><text x=\"35\" y=\"165\" fill=\"white\" font-size=\"18\">A · α</text><text x=\"141\" y=\"20\" fill=\"white\" font-size=\"18\">B · β</text><text x=\"248\" y=\"165\" fill=\"white\" font-size=\"18\">C · γ</text><text x=\"91\" y=\"79\" fill=\"#ffe45e\" font-size=\"18\">c</text><text x=\"202\" y=\"79\" fill=\"#ffe45e\" font-size=\"18\">a</text><text x=\"144\" y=\"160\" fill=\"#ffe45e\" font-size=\"18\">b</text></svg></div>\n<div class=\"proportional-example\"><strong>Beispiel</strong><p>Die Seite <strong>a</strong> liegt gegenüber vom Punkt <strong>A</strong> und Winkel <strong>α</strong>. Entsprechend liegt <strong>b</strong> gegenüber von B und <strong>c</strong> gegenüber von C.</p></div></section>\n<section class=\"proportional-note antiproportional-card\"><div class=\"proportional-note-heading\"><span class=\"proportional-note-icon\">2</span><div><span class=\"proportional-kicker\">Dann unterscheiden</span><h3>Dreiecksarten</h3></div></div>\n<p><strong>Nach den Seiten:</strong> gleichseitig (drei gleich lange Seiten), gleichschenklig (zwei gleich lange Seiten) oder unregelmäßig (alle Seiten verschieden).</p><p><strong>Nach den Winkeln:</strong> spitzwinklig (alle Winkel kleiner als 90°), rechtwinklig (ein Winkel genau 90°) oder stumpfwinklig (ein Winkel größer als 90°).</p>\n<div class=\"proportional-example\"><strong>Beispiele</strong><p>Seiten 5 cm, 5 cm und 5 cm → gleichseitig. Winkel 90°, 35° und 55° → rechtwinklig.</p></div></section>\n<section class=\"proportional-note proportional-card\"><div class=\"proportional-note-heading\"><span class=\"proportional-note-icon\">3</span><div><span class=\"proportional-kicker\">Wichtige Regel</span><h3>Winkelsumme im Dreieck</h3></div><strong class=\"proportional-formula\">α + β + γ = 180°</strong></div>\n<p>Die drei Innenwinkel ergeben zusammen immer <strong>180°</strong>. Sind zwei Winkel bekannt, ziehst du sie von 180° ab.</p>\n<div class=\"proportional-example\"><strong>Beispiel: fehlenden Winkel berechnen</strong><p>α = 70° und β = 45°<br>γ = 180° − 70° − 45° = <strong>65°</strong></p></div>\n<div class=\"proportional-example\"><strong>Prüfen, ob drei Winkel passen</strong><p>50° + 60° + 70° = 180° → Ein Dreieck ist möglich.<br>40° + 60° + 70° = 170° → So entsteht kein Dreieck.</p></div></section>\n<section class=\"proportional-note antiproportional-card\"><div class=\"proportional-note-heading\"><span class=\"proportional-note-icon\">4</span><div><span class=\"proportional-kicker\">Zum Schluss konstruieren</span><h3>Dreiecke zeichnen</h3></div></div>\n<p>Zeichne mit Lineal, Geodreieck und Zirkel. Prüfe zuerst, welche Angaben gegeben sind:</p><ul><li><strong>SSS:</strong> drei Seiten sind gegeben.</li><li><strong>SWS:</strong> zwei Seiten und der eingeschlossene Winkel sind gegeben.</li><li><strong>WSW:</strong> zwei Winkel und die dazwischenliegende Seite sind gegeben.</li></ul>\n<div class=\"proportional-example\"><strong>Beispiel SWS</strong><p>Gegeben sind zwei Seiten und der Winkel dazwischen: Zeichne zuerst den Winkel, trage die beiden Seitenlängen an seinen Schenkeln ab und verbinde ihre Endpunkte.</p></div></section>\n<section class=\"proportional-note proportional-card\"><div class=\"proportional-note-heading\"><span class=\"proportional-note-icon\">5</span><div><span class=\"proportional-kicker\">Weitere Konstruktionen</span><h3>Inkreis und Umkreis</h3></div></div>\n<p>Die <strong>Winkelhalbierenden</strong> treffen sich im Mittelpunkt des Inkreises. Der Inkreis liegt innerhalb des Dreiecks und berührt alle drei Seiten.</p><p>Die <strong>Mittelsenkrechten</strong> der Seiten treffen sich im Mittelpunkt des Umkreises. Der Umkreis geht durch alle drei Eckpunkte.</p></section>\n<div class=\"proportional-example\"><strong>Merke dir diese Reihenfolge</strong><p>1. Eckpunkte und Seiten benennen → 2. Dreiecksarten erkennen → 3. Winkelsumme nutzen → 4. passende Konstruktion auswählen → 5. besondere Linien und Kreise unterscheiden.</p></div>\n</article>")+card(btn('Zurück zu Dreiecke','mathTriangles','alt'))+card(btn('Zur Mathe-Auswahl','mathNewHome','alt'));}function childLearningIdentity(name,action='soloChangeName'){return '<div class="player" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><strong>👤 '+esc(name)+' lernt gerade</strong>'+btn('Kind wechseln',action,'alt')+'</div>';}
function mathTriangleChangeName(){triangleRun=null;mathName='';mathRun=null;fractionRun=null;localStorage.removeItem('vb2math_name');mathNeedName('mathTriangles');}
function mathTriangles(){if(!mathName){mathNeedName('mathTriangles');return;}const tiles=Object.entries(TRIANGLE_TASK_SETS).map(([id,set])=>{let saved=null;try{saved=JSON.parse(localStorage.getItem('mathTriangles_'+mathName+'_'+id)||'null');}catch{}const done=Math.min(set.questions.length,Number(saved?.index)||0);const label=saved?.finished?'Nochmal üben':done?'Weiterlernen':'Aufgaben starten';return '<div class="player"><h3>'+set.icon+' '+esc(set.title)+'</h3><p>'+done+'/'+set.questions.length+' Aufgaben erledigt</p>'+btn(label,'mathTriangleStart_'+id)+'</div>';}).join('');app.innerHTML=card('<h2>📐 Dreiecke · Klasse 7</h2>'+childLearningIdentity(mathName,'mathTriangleChangeName')+'<p>Übe die Themen in kurzen Aufgabenblöcken am Handy. Deine Antworten werden geprüft und in der Lernübersicht festgehalten.</p><div class="name-actions">'+btn('📘 Informationen über Dreiecke','mathTriangleInfo','math-choice-diagrams')+'</div>'+tiles)+card(btn('🔁 Das muss ich noch lernen · Mathe','reviewMathChild','alt'))+card(btn('Zur Mathe-Auswahl','mathNewHome','alt'))+card(btn('Zurück zur Startseite','home','alt'));}
function mathTriangleStart(id){if(!mathName){mathNeedName('mathTriangleStart_'+id);return;}const set=TRIANGLE_TASK_SETS[id];if(!set)return;let saved=null;try{saved=JSON.parse(localStorage.getItem('mathTriangles_'+mathName+'_'+id)||'null');}catch{}triangleRun=saved&&!saved.finished?{...saved,id,attempts:saved.attempts||0,runId:saved.runId||('tri_'+Date.now())}:{id,index:0,score:0,finished:false,attempts:0,runId:'tri_'+Date.now()+'_'+Math.random().toString(36).slice(2,8)};mathTriangleSave();triangleRun.startedAt=Date.now();touchLearningActivity(mathName,'math_triangles_'+id,{status:'Dreiecke · '+set.title,done:triangleRun.index,total:set.questions.length,draftAnswers:[],draftUpdatedAt:[],draftPrompts:[]});mathTriangleShow();}
function mathTriangleSave(){if(!triangleRun||!mathName)return;localStorage.setItem('mathTriangles_'+mathName+'_'+triangleRun.id,JSON.stringify(triangleRun));}
function mathTriangleShow(){if(!triangleRun)return;const set=TRIANGLE_TASK_SETS[triangleRun.id],qs=set.questions;if(triangleRun.index>=qs.length){triangleRun.finished=true;mathTriangleSave();touchLearningActivity(mathName,'math_triangles_'+triangleRun.id,{status:'Dreiecke · '+set.title+' abgeschlossen',done:qs.length,total:qs.length,finished:true,draftAnswers:[],draftUpdatedAt:[],draftPrompts:[]});app.innerHTML=card(childLearningIdentity(mathName,'mathTriangleChangeName')+'<h2>🏁 '+esc(set.title)+' geschafft!</h2><p>Du hast '+triangleRun.score+' von '+qs.length+' Aufgaben direkt richtig gelöst.</p>'+btn('Zur Aufgabenübersicht','mathTriangles'))+card(btn('Noch einmal üben','mathTriangleStart_'+triangleRun.id,'alt'));return;}const q=qs[triangleRun.index];const choices=q.options.map((o,i)=>'<button data-triangle-answer="'+i+'"'+(triangleRun.firstChoice===i?' disabled':'')+'>'+String.fromCharCode(65+i)+') '+esc(o)+'</button>').join('');const feedback=triangleRun.feedback?'<div class="player" aria-live="polite"><strong class="'+(triangleRun.lastCorrect?'good':'error')+'">'+(triangleRun.lastCorrect?'✅ Richtig!':'❌ Noch nicht richtig.')+'</strong><p>'+esc(triangleRun.feedback)+'</p>'+(!triangleRun.resolved&&!triangleRun.lastCorrect&&triangleRun.attempts<2?btn('Noch einmal versuchen','mathTriangleRetry','alt'):'')+(!triangleRun.lastCorrect&&triangleRun.attempts>=2?'<p><strong>Richtige Antwort:</strong> '+esc(q.options[q.correct])+'</p><p>'+esc(q.explanation)+'</p>':'')+((triangleRun.resolved||triangleRun.attempts>=2)?btn('Nächste Aufgabe','mathTriangleNext'):'')+'</div>':'';app.innerHTML=card(childLearningIdentity(mathName,'mathTriangleChangeName')+'<h2>'+set.icon+' '+esc(set.title)+'</h2><p>Aufgabe '+(triangleRun.index+1)+' von '+qs.length+' · '+triangleRun.score+' richtig</p><h3>'+esc(q.q)+'</h3><div class="answers">'+choices+'</div>'+feedback)+card(btn('Zur Aufgabenübersicht','mathTriangles','alt'));}
async function mathTriangleAnswer(choice){if(!triangleRun||triangleRun.feedback)return;const set=TRIANGLE_TASK_SETS[triangleRun.id],q=set.questions[triangleRun.index],correct=choice===q.correct,exercise='math_triangles_'+triangleRun.id,attempt=triangleRun.attempts+1;triangleRun.attempts=attempt;if(attempt===1)triangleRun.firstChoice=choice;triangleRun.lastCorrect=correct;triangleRun.feedback=correct?q.explanation:(attempt===1?'Prüfe deine Rechnung noch einmal und wähle erneut.':'Der zweite Versuch war leider auch nicht richtig. Schau dir die Lösung an.');triangleRun.resolved=correct||attempt>=2;if(correct)triangleRun.score++;const record={...q,q:q.q,submittedAnswer:q.options[choice],runId:triangleRun.runId};await recordLearningError(mathName,'math',exercise,triangleRun.index,set.title,record,correct);mathTriangleSave();mathTriangleShow();}
function mathTriangleRetry(){if(!triangleRun)return;triangleRun.feedback='';mathTriangleSave();mathTriangleShow();}
function mathTriangleNext(){if(!triangleRun)return;triangleRun.index++;triangleRun.attempts=0;triangleRun.feedback='';triangleRun.lastCorrect=false;triangleRun.resolved=false;delete triangleRun.firstChoice;mathTriangleSave();touchLearningActivity(mathName,'math_triangles_'+triangleRun.id,{status:'Dreiecke · '+TRIANGLE_TASK_SETS[triangleRun.id].title,done:triangleRun.index,total:TRIANGLE_TASK_SETS[triangleRun.id].questions.length,draftAnswers:[],draftUpdatedAt:[],draftPrompts:[]});mathTriangleShow();}

function mathAction(v){if(v==='mathAngles'){mathAngles();return true;}if(v.startsWith('angleStart_')){angleStart(Number(v.slice(11)));return true;}if(v==='mathTriangleChangeName'){mathTriangleChangeName();return true;}if(v==='mathNewHome'){mathNewHome();return true;}if(v==='mathTriangles'){mathTriangles();return true;}if(v==='mathTriangleInfo'){mathTriangleInfo();return true;}if(v.startsWith('mathTriangleStart_')){mathTriangleStart(v.slice(18));return true;}if(v==='mathTriangleRetry'){mathTriangleRetry();return true;}if(v==='mathTriangleNext'){mathTriangleNext();return true;}if(v==='mathChangeName'){mathChangeName();return true;}if(v.startsWith('fractionOpen_')){fractionOpen(v.slice(13));return true;}if(v.startsWith('fractionStart_')){fractionStart(v.slice(14));return true;}if(v==='fractionNext'){fractionQuestion();return true;}if(v==='mathChoose')mathChoose();else if(v==='mathViewFractions')mathSelectView('fractions');else if(v==='mathViewRational')mathSelectView('rational');else if(v==='mathViewExam')mathSelectView('exam');else if(v==='mathViewRationalExam')mathSelectView('rationalExam');else if(v==='mathViewProportional')mathSelectView('proportional');else if(v==='mathViewProportionalExam')mathSelectView('proportionalExam');else if(v==='mathPracticePro'){mathPracticeGroup='proportional';mathView='proportionalPractice';mathHome();}else if(v==='mathPracticeAnti'){mathPracticeGroup='antiproportional';mathView='proportionalPractice';mathHome();}else if(v==='mathPracticeMixed'){mathPracticeGroup='mixed';mathView='proportionalPractice';mathHome();}else if(v==='mathDreisatzStart')mathDreisatzStart();else if(v==='mathDiagramsStart')mathDiagramsStart();else if(v==='mathProportionalWorksheet')mathProportionalStudyStart('worksheet');else if(v==='mathProportionalFlashcards')mathProportionalStudyStart('flashcards');else if(v==='mathProportionalReveal')mathProportionalReveal();else if(v==='mathProportionalNext')mathProportionalNext();else if(v==='mathProportionalPrevious')mathProportionalPrevious();else if(v==='mathHome')mathHome();else if(v==='mathShowSolution')mathShowSolution();else if(v==='fractionShowSolution')fractionShowSolution();else if(v==='mathNext')mathQuestion();else if(v==='mathFlashStart')mathFlashStart();else if(v==='mathFlashResume')mathFlashResume();else if(v==='mathFlashReveal')mathFlashReveal();else if(v==='mathFlashKnown')mathFlashKnown();else if(v==='mathFlashAgain')mathFlashAgain();else if(v==='mathFlashReviewKnown')mathFlashReviewKnown();else if(v==='mathFlashReviewAgain')mathFlashReviewAgain();else if(/^mathName[0-4]$/.test(v))mathSetName(Number(v.slice(-1)));else if(/^mathStart\d+$/.test(v))mathStart(Number(v.slice(9)));else if(/^mathResume\d+$/.test(v))mathStart(Number(v.slice(10)),true);else return false;return true;}

const VOCAB_WORK_BATTLE_QUESTIONS=[
 {title:"Seite 1 · Aufgabe 1 · water sports",category:"water sports",prompt:"Name a water sport. Any correct water sports is accepted.",accepted:["swimming", "open water swimming", "marathon swimming", "freestyle swimming", "artistic swimming", "synchronized swimming", "synchronised swimming", "water ballet", "diving", "springboard diving", "platform diving", "high diving", "cliff diving", "scuba diving", "free diving", "freediving", "snorkeling", "snorkelling", "finswimming", "underwater swimming", "underwater hockey", "underwater rugby", "underwater football", "underwater orienteering", "underwater target shooting", "water polo", "waterball", "water ball", "canoeing", "canoe sprint", "canoe slalom", "canoe cross", "kayaking", "whitewater kayaking", "kayak cross", "rafting", "white water rafting", "river rafting", "canoe polo", "kayak polo", "rowing", "coastal rowing", "dragon boat racing", "dragon boating", "sailing", "yachting", "regatta", "boat racing", "powerboat racing", "windsurfing", "wind surfing", "kitesurfing", "kite surfing", "kiteboarding", "stand up paddleboarding", "stand-up paddleboarding", "paddleboarding", "sup", "surfing", "river surfing", "bodyboarding", "boogie boarding", "skimboarding", "wakeboarding", "water skiing", "waterskiing", "barefoot water skiing", "kneeboarding", "jet skiing", "jetskiing", "personal watercraft racing", "parasailing", "flyboarding", "hydroflight", "hydrofoil surfing", "foil surfing", "paddle surfing", "tubing", "water tubing", "canyoning", "canyoneering", "coasteering", "river trekking", "sport fishing", "fly fishing", "spearfishing", "aquathlon", "water basketball", "water volleyball", "beach water polo", "water aerobics", "aqua aerobics", "aquabiking", "aqua zumba", "ice swimming", "lifesaving sport", "surf lifesaving", "water rescue sport", "Schwimmen", "Freiwasserschwimmen", "Synchronschwimmen", "Kunstschwimmen", "Wasserspringen", "Turmspringen", "Wasserball", "Wasserballspiel", "Kanufahren", "Kanusport", "Kanurennsport", "Kanuslalom", "Kajakfahren", "Wildwasserkajak", "Rudern", "Drachenboot", "Drachenbootrennen", "Segeln", "Regattasegeln", "Surfen", "Wellenreiten", "Windsurfen", "Kitesurfen", "Stand-up-Paddling", "Stehpaddeln", "Wasserski", "Wakeboard", "Wasserskifahren", "Tauchen", "Sporttauchen", "Schnorcheln", "Unterwasserrugby", "Unterwasserhockey", "Jetski", "Wassermotorradrennen", "Wasserrettungssport", "Sportfischen", "Fliegenfischen"]},
 {title:"Seite 1 · Aufgabe 1 · water sports",category:"water sports",prompt:"Name a water sport. Any correct water sports is accepted.",accepted:["swimming", "open water swimming", "marathon swimming", "freestyle swimming", "artistic swimming", "synchronized swimming", "synchronised swimming", "water ballet", "diving", "springboard diving", "platform diving", "high diving", "cliff diving", "scuba diving", "free diving", "freediving", "snorkeling", "snorkelling", "finswimming", "underwater swimming", "underwater hockey", "underwater rugby", "underwater football", "underwater orienteering", "underwater target shooting", "water polo", "waterball", "water ball", "canoeing", "canoe sprint", "canoe slalom", "canoe cross", "kayaking", "whitewater kayaking", "kayak cross", "rafting", "white water rafting", "river rafting", "canoe polo", "kayak polo", "rowing", "coastal rowing", "dragon boat racing", "dragon boating", "sailing", "yachting", "regatta", "boat racing", "powerboat racing", "windsurfing", "wind surfing", "kitesurfing", "kite surfing", "kiteboarding", "stand up paddleboarding", "stand-up paddleboarding", "paddleboarding", "sup", "surfing", "river surfing", "bodyboarding", "boogie boarding", "skimboarding", "wakeboarding", "water skiing", "waterskiing", "barefoot water skiing", "kneeboarding", "jet skiing", "jetskiing", "personal watercraft racing", "parasailing", "flyboarding", "hydroflight", "hydrofoil surfing", "foil surfing", "paddle surfing", "tubing", "water tubing", "canyoning", "canyoneering", "coasteering", "river trekking", "sport fishing", "fly fishing", "spearfishing", "aquathlon", "water basketball", "water volleyball", "beach water polo", "water aerobics", "aqua aerobics", "aquabiking", "aqua zumba", "ice swimming", "lifesaving sport", "surf lifesaving", "water rescue sport", "Schwimmen", "Freiwasserschwimmen", "Synchronschwimmen", "Kunstschwimmen", "Wasserspringen", "Turmspringen", "Wasserball", "Wasserballspiel", "Kanufahren", "Kanusport", "Kanurennsport", "Kanuslalom", "Kajakfahren", "Wildwasserkajak", "Rudern", "Drachenboot", "Drachenbootrennen", "Segeln", "Regattasegeln", "Surfen", "Wellenreiten", "Windsurfen", "Kitesurfen", "Stand-up-Paddling", "Stehpaddeln", "Wasserski", "Wakeboard", "Wasserskifahren", "Tauchen", "Sporttauchen", "Schnorcheln", "Unterwasserrugby", "Unterwasserhockey", "Jetski", "Wassermotorradrennen", "Wasserrettungssport", "Sportfischen", "Fliegenfischen"]},
 {title:"Seite 1 · Aufgabe 1 · water sports",category:"water sports",prompt:"Name a water sport. Any correct water sports is accepted.",accepted:["swimming", "open water swimming", "marathon swimming", "freestyle swimming", "artistic swimming", "synchronized swimming", "synchronised swimming", "water ballet", "diving", "springboard diving", "platform diving", "high diving", "cliff diving", "scuba diving", "free diving", "freediving", "snorkeling", "snorkelling", "finswimming", "underwater swimming", "underwater hockey", "underwater rugby", "underwater football", "underwater orienteering", "underwater target shooting", "water polo", "waterball", "water ball", "canoeing", "canoe sprint", "canoe slalom", "canoe cross", "kayaking", "whitewater kayaking", "kayak cross", "rafting", "white water rafting", "river rafting", "canoe polo", "kayak polo", "rowing", "coastal rowing", "dragon boat racing", "dragon boating", "sailing", "yachting", "regatta", "boat racing", "powerboat racing", "windsurfing", "wind surfing", "kitesurfing", "kite surfing", "kiteboarding", "stand up paddleboarding", "stand-up paddleboarding", "paddleboarding", "sup", "surfing", "river surfing", "bodyboarding", "boogie boarding", "skimboarding", "wakeboarding", "water skiing", "waterskiing", "barefoot water skiing", "kneeboarding", "jet skiing", "jetskiing", "personal watercraft racing", "parasailing", "flyboarding", "hydroflight", "hydrofoil surfing", "foil surfing", "paddle surfing", "tubing", "water tubing", "canyoning", "canyoneering", "coasteering", "river trekking", "sport fishing", "fly fishing", "spearfishing", "aquathlon", "water basketball", "water volleyball", "beach water polo", "water aerobics", "aqua aerobics", "aquabiking", "aqua zumba", "ice swimming", "lifesaving sport", "surf lifesaving", "water rescue sport", "Schwimmen", "Freiwasserschwimmen", "Synchronschwimmen", "Kunstschwimmen", "Wasserspringen", "Turmspringen", "Wasserball", "Wasserballspiel", "Kanufahren", "Kanusport", "Kanurennsport", "Kanuslalom", "Kajakfahren", "Wildwasserkajak", "Rudern", "Drachenboot", "Drachenbootrennen", "Segeln", "Regattasegeln", "Surfen", "Wellenreiten", "Windsurfen", "Kitesurfen", "Stand-up-Paddling", "Stehpaddeln", "Wasserski", "Wakeboard", "Wasserskifahren", "Tauchen", "Sporttauchen", "Schnorcheln", "Unterwasserrugby", "Unterwasserhockey", "Jetski", "Wassermotorradrennen", "Wasserrettungssport", "Sportfischen", "Fliegenfischen"]},
 {title:"Seite 1 · Aufgabe 1 · ball sports",category:"ball sports",prompt:"Name a ball sport. Any correct ball sports is accepted.",accepted:["football", "soccer", "association football", "american football", "canadian football", "australian rules football", "gaelic football", "rugby", "rugby union", "rugby league", "rugby sevens", "flag football", "futsal", "indoor soccer", "beach soccer", "basketball", "3x3 basketball", "wheelchair basketball", "streetball", "netball", "fast5 netball", "volleyball", "beach volleyball", "snow volleyball", "sitting volleyball", "water volleyball", "water polo", "waterball", "water basketball", "handball", "team handball", "field handball", "beach handball", "american handball", "gaelic handball", "hockey", "field hockey", "indoor hockey", "floorball", "roller hockey", "street hockey", "ice hockey", "bandy", "rink bandy", "cricket", "baseball", "softball", "baseball5", "rounders", "pesapallo", "tee ball", "kickball", "wiffleball", "tennis", "table tennis", "ping pong", "badminton", "squash", "racquetball", "padel", "paddle tennis", "pickleball", "beach tennis", "crossminton", "speed badminton", "golf", "mini golf", "golfcross", "bowling", "ten-pin bowling", "nine-pin bowling", "lawn bowls", "bocce", "bocce ball", "boules", "petanque", "pétanque", "billiards", "pool", "snooker", "carom billiards", "dodgeball", "battle ball", "tchoukball", "korfball", "lacrosse", "field lacrosse", "box lacrosse", "hurling", "camogie", "fistball", "fives", "jai alai", "basque pelota", "frontenis", "xare", "valencian pilota", "sepak takraw", "sipa", "footvolley", "teqball", "bossaball", "roundnet", "spikeball", "four square", "tetherball", "kin-ball", "kin ball", "gaga ball", "gaga", "goalball", "crossnet", "cestoball", "cycle ball", "cycleball", "bicycle polo", "canoe polo", "kayak polo", "horseball", "polo", "polocrosse", "pushball", "ringball", "ring tennis", "ringtennis", "ultimate frisbee", "frisbee", "disc golf", "boccia", "bocce volo", "skittleball", "klootschieten", "shuffleboard", "croquet", "stickball", "paintball", "skee ball", "slamball", "flickerball", "hooverball", "newcomb ball", "patball", "downball", "wallball", "wireball", "wiffle ball", "whiffle ball", "baseketball", "basketball tennis", "football tennis", "table football", "foosball", "table soccer", "carom", "candlepin bowling", "duckpin bowling", "five-pin bowling", "crown green bowls", "lawn tennis", "platform tennis", "soft tennis", "real tennis", "paddleball", "paddle ball", "squash tennis", "underwater rugby", "underwater football", "Fußball", "Hallenfußball", "Rollstuhlbasketball", "Beachvolleyball", "Schneevolleyball", "Wasserball", "Wasserballspiel", "Wasserbasketball", "Beachhandball", "Feldhockey", "Hallenhockey", "Unihockey", "Eishockey", "Pesäpallo", "Tischtennis", "Pingpong", "Minigolf", "Kegeln", "Boule", "Billard", "Poolbillard", "Völkerball", "Faustball", "Pelota", "Vier gewinnt Ballspiel", "Kanu-Polo", "Kajak-Polo", "Pferdepolo", "Klootschießen", "Tischfußball", "Schlagball", "Brennball"]},

 {title:"Seite 1 · Aufgabe 1 · ball sports",category:"ball sports",prompt:"Name a ball sport. Any correct ball sports is accepted.",accepted:["football", "soccer", "association football", "american football", "canadian football", "australian rules football", "gaelic football", "rugby", "rugby union", "rugby league", "rugby sevens", "flag football", "futsal", "indoor soccer", "beach soccer", "basketball", "3x3 basketball", "wheelchair basketball", "streetball", "netball", "fast5 netball", "volleyball", "beach volleyball", "snow volleyball", "sitting volleyball", "water volleyball", "water polo", "waterball", "water basketball", "handball", "team handball", "field handball", "beach handball", "american handball", "gaelic handball", "hockey", "field hockey", "indoor hockey", "floorball", "roller hockey", "street hockey", "ice hockey", "bandy", "rink bandy", "cricket", "baseball", "softball", "baseball5", "rounders", "pesapallo", "tee ball", "kickball", "wiffleball", "tennis", "table tennis", "ping pong", "badminton", "squash", "racquetball", "padel", "paddle tennis", "pickleball", "beach tennis", "crossminton", "speed badminton", "golf", "mini golf", "golfcross", "bowling", "ten-pin bowling", "nine-pin bowling", "lawn bowls", "bocce", "bocce ball", "boules", "petanque", "pétanque", "billiards", "pool", "snooker", "carom billiards", "dodgeball", "battle ball", "tchoukball", "korfball", "lacrosse", "field lacrosse", "box lacrosse", "hurling", "camogie", "fistball", "fives", "jai alai", "basque pelota", "frontenis", "xare", "valencian pilota", "sepak takraw", "sipa", "footvolley", "teqball", "bossaball", "roundnet", "spikeball", "four square", "tetherball", "kin-ball", "kin ball", "gaga ball", "gaga", "goalball", "crossnet", "cestoball", "cycle ball", "cycleball", "bicycle polo", "canoe polo", "kayak polo", "horseball", "polo", "polocrosse", "pushball", "ringball", "ring tennis", "ringtennis", "ultimate frisbee", "frisbee", "disc golf", "boccia", "bocce volo", "skittleball", "klootschieten", "shuffleboard", "croquet", "stickball", "paintball", "skee ball", "slamball", "flickerball", "hooverball", "newcomb ball", "patball", "downball", "wallball", "wireball", "wiffle ball", "whiffle ball", "baseketball", "basketball tennis", "football tennis", "table football", "foosball", "table soccer", "carom", "candlepin bowling", "duckpin bowling", "five-pin bowling", "crown green bowls", "lawn tennis", "platform tennis", "soft tennis", "real tennis", "paddleball", "paddle ball", "squash tennis", "underwater rugby", "underwater football", "Fußball", "Hallenfußball", "Rollstuhlbasketball", "Beachvolleyball", "Schneevolleyball", "Wasserball", "Wasserballspiel", "Wasserbasketball", "Beachhandball", "Feldhockey", "Hallenhockey", "Unihockey", "Eishockey", "Pesäpallo", "Tischtennis", "Pingpong", "Minigolf", "Kegeln", "Boule", "Billard", "Poolbillard", "Völkerball", "Faustball", "Pelota", "Vier gewinnt Ballspiel", "Kanu-Polo", "Kajak-Polo", "Pferdepolo", "Klootschießen", "Tischfußball", "Schlagball", "Brennball"]},
 {title:"Seite 1 · Aufgabe 1 · ball sports",category:"ball sports",prompt:"Name a ball sport. Any correct ball sports is accepted.",accepted:["football", "soccer", "association football", "american football", "canadian football", "australian rules football", "gaelic football", "rugby", "rugby union", "rugby league", "rugby sevens", "flag football", "futsal", "indoor soccer", "beach soccer", "basketball", "3x3 basketball", "wheelchair basketball", "streetball", "netball", "fast5 netball", "volleyball", "beach volleyball", "snow volleyball", "sitting volleyball", "water volleyball", "water polo", "waterball", "water basketball", "handball", "team handball", "field handball", "beach handball", "american handball", "gaelic handball", "hockey", "field hockey", "indoor hockey", "floorball", "roller hockey", "street hockey", "ice hockey", "bandy", "rink bandy", "cricket", "baseball", "softball", "baseball5", "rounders", "pesapallo", "tee ball", "kickball", "wiffleball", "tennis", "table tennis", "ping pong", "badminton", "squash", "racquetball", "padel", "paddle tennis", "pickleball", "beach tennis", "crossminton", "speed badminton", "golf", "mini golf", "golfcross", "bowling", "ten-pin bowling", "nine-pin bowling", "lawn bowls", "bocce", "bocce ball", "boules", "petanque", "pétanque", "billiards", "pool", "snooker", "carom billiards", "dodgeball", "battle ball", "tchoukball", "korfball", "lacrosse", "field lacrosse", "box lacrosse", "hurling", "camogie", "fistball", "fives", "jai alai", "basque pelota", "frontenis", "xare", "valencian pilota", "sepak takraw", "sipa", "footvolley", "teqball", "bossaball", "roundnet", "spikeball", "four square", "tetherball", "kin-ball", "kin ball", "gaga ball", "gaga", "goalball", "crossnet", "cestoball", "cycle ball", "cycleball", "bicycle polo", "canoe polo", "kayak polo", "horseball", "polo", "polocrosse", "pushball", "ringball", "ring tennis", "ringtennis", "ultimate frisbee", "frisbee", "disc golf", "boccia", "bocce volo", "skittleball", "klootschieten", "shuffleboard", "croquet", "stickball", "paintball", "skee ball", "slamball", "flickerball", "hooverball", "newcomb ball", "patball", "downball", "wallball", "wireball", "wiffle ball", "whiffle ball", "baseketball", "basketball tennis", "football tennis", "table football", "foosball", "table soccer", "carom", "candlepin bowling", "duckpin bowling", "five-pin bowling", "crown green bowls", "lawn tennis", "platform tennis", "soft tennis", "real tennis", "paddleball", "paddle ball", "squash tennis", "underwater rugby", "underwater football", "Fußball", "Hallenfußball", "Rollstuhlbasketball", "Beachvolleyball", "Schneevolleyball", "Wasserball", "Wasserballspiel", "Wasserbasketball", "Beachhandball", "Feldhockey", "Hallenhockey", "Unihockey", "Eishockey", "Pesäpallo", "Tischtennis", "Pingpong", "Minigolf", "Kegeln", "Boule", "Billard", "Poolbillard", "Völkerball", "Faustball", "Pelota", "Vier gewinnt Ballspiel", "Kanu-Polo", "Kajak-Polo", "Pferdepolo", "Klootschießen", "Tischfußball", "Schlagball", "Brennball"]},
 {title:"Seite 1 · Aufgabe 1 · winter sport",category:"winter sport",prompt:"Name a winter sport. Any correct winter sport is accepted.",accepted:["alpine skiing", "skiing", "downhill skiing", "freestyle skiing", "mogul skiing", "ski cross", "ski jumping", "ski flying", "cross country skiing", "cross-country skiing", "nordic skiing", "nordic combined", "ski mountaineering", "skimo", "telemark skiing", "speed skiing", "extreme skiing", "heli skiing", "heliskiing", "ski orienteering", "ski ballet", "firngleiten", "fun carving", "monoski", "skibob", "snowboarding", "snowboard cross", "snowboard slopestyle", "snowboard halfpipe", "snowboard big air", "snowkiting", "snowshoeing", "snowmobiling", "snowmobile racing", "snow scooting", "snowscooting", "snow tubing", "sledding", "sleighing", "tobogganing", "luge", "bobsleigh", "bobsled", "skeleton", "ice hockey", "sledge hockey", "para ice hockey", "figure skating", "ice dancing", "speed skating", "short track speed skating", "short track", "curling", "ice stock sport", "ice stock", "broomball", "bandy", "rinkball", "ringette", "ice climbing", "ice cross downhill", "ice sailing", "ice yachting", "ice biking", "winter triathlon", "winter pentathlon", "dog sled racing", "dog sledding", "sled dog racing", "skijoring", "snow rugby", "snow polo", "snow cricket", "snow volleyball", "snow golf", "snow kayaking", "snowball fighting", "yukigassen", "winter swimming", "cold water surfing", "ice fishing", "ice racing", "ice speedway", "barrel jumping", "synchronized skating", "synchronised skating", "figure skating pairs", "bobsleighing", "ice skating", "skating", "ski racing", "biathlon", "biathlon relay", "Ski", "Skifahren", "Ski alpin", "Abfahrtslauf", "Freestyle-Skiing", "Buckelpiste", "Skicross", "Skispringen", "Skifliegen", "Skilanglauf", "Langlauf", "Nordische Kombination", "Skibergsteigen", "Skitourengehen", "Telemark", "Geschwindigkeitsskifahren", "Extremskifahren", "Ski-Orientierungslauf", "Fun-Carving", "Snowboard", "Snowboardcross", "Snowkiten", "Schneeschuhwandern", "Schneemobilrennen", "Snowscoot", "Snowtubing", "Schlittenfahren", "Rodeln", "Rennrodeln", "Bob", "Bobsport", "Eishockey", "Para-Eishockey", "Eiskunstlauf", "Eistanz", "Eisschnelllauf", "Shorttrack", "Eisstockschießen", "Eisklettern", "Eisrennen", "Eissegeln", "Eisbike", "Wintertriathlon", "Hundeschlittenrennen", "Skijöring", "Snowrugby", "Snowpolo", "Snowcricket", "Schneeballwerfen", "Winterbaden", "Winterschwimmen", "Eisschwimmen", "Eisangeln", "Eisspeedway"]},
 {title:'Seite 1 · Aufgabe 2 · Find the opposites',prompt:'Find the opposite of “big”.',accepted:['small']},
 {title:'Seite 1 · Aufgabe 2 · Find the opposites',prompt:'Find the opposite of “quiet”.',accepted:['loud']},
 {title:'Seite 1 · Aufgabe 2 · Find the opposites',prompt:'Find the opposite of “quick”.',accepted:['slow']},
 {title:'Seite 1 · Aufgabe 2 · Find the opposites',prompt:'Find the opposite of “interesting”.',accepted:['boring']},
 {title:'Seite 1 · Aufgabe 2 · Find the opposites',prompt:'Find the opposite of “safe”.',accepted:['dangerous']},
 {title:'Seite 1 · Aufgabe 2 · Find the opposites',prompt:'Find the opposite of “easy”.',accepted:['difficult', 'hard']},
 {title:'Seite 1 · Aufgabe 2 · Find the opposites',prompt:'Find the opposite of “good”.',accepted:['bad']},
 {title:'Seite 1 · Aufgabe 2 · Find the opposites',prompt:'Find the opposite of “fit”.',accepted:['unfit']},
 {title:'Seite 1 · Aufgabe 3 · Finish the sentences',prompt:'Finish the sentence: Rugby is a very fast and ___ sport.',accepted:['tough']},
 {title:'Seite 1 · Aufgabe 3 · Finish the sentences',prompt:'Finish the sentence: There are lots of trees in the ___.',accepted:['wood', 'woods']},
 {title:'Seite 1 · Aufgabe 3 · Finish the sentences',prompt:'Finish the sentence: Let’s take a ___ to the mountains next weekend.',accepted:['trip']},
 {title:'Seite 1 · Aufgabe 3 · Finish the sentences',prompt:'Finish the sentence: You can ___ up a mountain or a tree.',accepted:['climb']},
 {title:'Seite 1 · Aufgabe 3 · Finish the sentences',prompt:'Finish the sentence: To find out what you can or can’t do in a sport, you have to learn the ___.',accepted:['rules']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: I love ___ (Freiluft-) activities.',accepted:['outdoor']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: The trip wasn’t ___ (gefährlich).',accepted:['dangerous']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: We had to wear special ___ (Ausrüstung).',accepted:['equipment']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: The equipment kept us ___ (sicher).',accepted:['safe']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: We had a friendly and ___ (geduldig) instructor.',accepted:['patient']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: She said I was very ___ (begabt).',accepted:['talented']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: Mara is a really ___ (leistungsorientiert) girl.',accepted:['competitive']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: She always wants to be most ___ (erfolgreich).',accepted:['successful']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: She was even ___ (frech) to me.',accepted:['cheeky']},
 {title:'Seite 2 · Aufgabe 4 · Julie’s message',prompt:'Julie’s message · Complete the gap: In the evening I was ___ (erschöpft).',accepted:['exhausted']}
];
const VOCAB_WORK_STATION2_BATTLE_QUESTIONS=[
 {title:"Seite 1 · Aufgabe 1 · Bild 1",prompt:"What is it? Write the right word under each picture. 1.",accepted:["plaster"],image:"./station2-plaster.png"},
 {title:"Seite 1 · Aufgabe 1 · Bild 2",prompt:"What is it? Write the right word under each picture. 2.",accepted:["bandage"],image:"./station2-bandage.jpg"},
 {title:"Seite 1 · Aufgabe 1 · Bild 3",prompt:"What is it? Write the right word under each picture. 3.",accepted:["ambulance"],image:"./station2-ambulance.jpg"},
 {title:"Seite 1 · Aufgabe 1 · Bild 4",prompt:"What is it? Write the right word under each picture. 4.",accepted:["tooth"],image:"./station2-tooth.png"},
 {title:"Seite 1 · Aufgabe 1 · Bild 5",prompt:"What is it? Write the right word under each picture. 5.",accepted:["tablet", "medicine", "tablet/medicine", "tablet / medicine"],image:"./station2-tablet.png"},
 {title:"Seite 1 · Aufgabe 1 · Bild 6",prompt:"What is it? Write the right word under each picture. 6.",accepted:["cast"],image:"./station2-cast.jpg"},
 {title:"Seite 1 · Aufgabe 2 · Satz 1",prompt:"Complete the sentence: “Look, there has been an ___. We must call an ambulance!”",accepted:["accident"]},
 {title:"Seite 1 · Aufgabe 2 · Satz 2",prompt:"Complete the sentence: When I cut my finger, it started to ___ badly.",accepted:["bleed"]},
 {title:"Seite 1 · Aufgabe 2 · Satz 3",prompt:"Complete the sentence: Your ___ is a part of your leg.",accepted:["knee"]},
 {title:"Seite 1 · Aufgabe 2 · Satz 4",prompt:"Complete the sentence: When you ___ your ankle, you should put a bandage on it.",accepted:["sprain", "twist", "hurt"]},
 {title:"Seite 1 · Aufgabe 2 · Satz 5",prompt:"Complete the sentence: “Be careful! It’s hot. Don’t ___ your hand when you take it out.”",accepted:["burn"]},
 {title:"Seite 1 · Aufgabe 2 · Satz 6",prompt:"Complete the sentence: Call 999 for the ___ services in the UK.",accepted:["emergency"]},
 {title:"Seite 2 · Aufgabe 3 · Satz 1",prompt:"Put in the right verb: You ___ (have / make) an accident.",accepted:["have"]},
 {title:"Seite 2 · Aufgabe 3 · Satz 2",prompt:"Put in the right verb: You ___ (invite / call) the operator.",accepted:["call"]},
 {title:"Seite 2 · Aufgabe 3 · Satz 3",prompt:"Put in the right verb: You ___ (give / ask) your name on the phone.",accepted:["give"]},
 {title:"Seite 2 · Aufgabe 3 · Satz 4",prompt:"Put in the right verb: You ___ (speak / say) where you are.",accepted:["say"]},
 {title:"Seite 2 · Aufgabe 3 · Satz 5",prompt:"Put in the right verb: You ___ (stay with / wait for) the hurt person.",accepted:["stay with"]},
 {title:"Seite 2 · Aufgabe 3 · Satz 6",prompt:"Put in the right verb: You ___ (take / bring) a person to hospital.",accepted:["take"]},
 {title:"Seite 2 · Aufgabe 4 · Emergency services 1",prompt:"Name the four emergency services in the UK · 1.",accepted:["police"]},
 {title:"Seite 2 · Aufgabe 4 · Emergency services 2",prompt:"Name the four emergency services in the UK · 2.",accepted:["fire brigade"]},
 {title:"Seite 2 · Aufgabe 4 · Emergency services 3",prompt:"Name the four emergency services in the UK · 3.",accepted:["ambulance"]},
 {title:"Seite 2 · Aufgabe 4 · Emergency services 4",prompt:"Name the four emergency services in the UK · 4.",accepted:["coastguard", "coast guard"]}
];
const emergencyServiceInitials=['P','F','A','C'];
const kidGbQuestions=station=>GRAMMAR[station].tasks.flatMap((task,ti)=>(task.items||task.open||[]).map((item,i)=>({title:task.title,number:i+1,task:ti,prompt:task.items?item[0]+' _____ '+(station===1&&ti===0?' (has/have + '+(String(item[1]).match(/has\/have\s*\+\s*([^)]*)/)?.[1]?.trim()||String(item[1]).replace(/^\s*\(|\)\s*$/g,''))+')':item[1]):(task.prompts?.[i]||'Schreibe einen vollständigen englischen Satz.'),image:String(task.images?.[i]||task.image||(station===0&&ti===2?'./grammar1-task3.jpg?v=20261022-1':station===0&&ti===3?'./grammar1-task4.jpg?v=20261022-1':station===1&&ti===0?'./grammar2-linda.svg?v=1':station===1&&ti===1?'./grammar2-task2.png?v=20261027-1':''))})));
function gbListen(){if(gbOff)gbOff();if(gbTimer){clearInterval(gbTimer);gbTimer=null;}gbOff=onValue(ref(db,'grammarRooms/'+gbCode),snap=>{const previous=gbRoom;gbRoom=snap.val();if(!gbRoom){msg('Grammatik-Raum nicht gefunden.',true);return;}const field=document.activeElement,oldMeta=previous?.meta||{},newMeta=gbRoom.meta||{},keepTyping=gbRole==='player'&&field?.matches?.('[data-kid-gbtext]')&&app.contains(field)&&oldMeta.stage==='question'&&newMeta.stage==='question'&&Number(oldMeta.index)===Number(newMeta.index)&&!previous?.submissions?.[newMeta.index]?.[uid]&&!gbRoom.submissions?.[newMeta.index]?.[uid]&&!previous?.reviews?.[newMeta.index]?.[uid]&&!gbRoom.reviews?.[newMeta.index]?.[uid];if(!keepTyping)gbRender();},e=>msg('Grammatik-Battle: '+e.message,true));}
function gbClock(){const m=gbRoom?.meta||{},el=document.querySelector('#kid-gb-clock');if(!el||m.stage!=='question')return;el.textContent='⏱️ Noch '+Math.max(0,Math.ceil((Number(m.deadline||0)-Date.now())/1000))+' Sekunden';}

function gbRender(){const m=gbRoom?.meta||{},draftKey=`${gbCode}:${m.index}:${uid}`;if(draftKey!==gbDraftKey){gbDraftKey=draftKey;gbDraft='';}const activeDraft=document.querySelector('[data-kid-gbtext]');if(activeDraft)gbDraft=activeDraft.value;const isVocabWork=m.kind==='vocab-work'||m.kind==='vocab-work-station2',isVocabWork2=m.kind==='vocab-work-station2',questions=isVocabWork2?VOCAB_WORK_STATION2_BATTLE_QUESTIONS:isVocabWork?VOCAB_WORK_BATTLE_QUESTIONS:kidGbQuestions(Number(m.station||0)),q=questions[Number(m.index||0)],answer=gbRoom.submissions?.[m.index]?.[uid],review=gbRoom.reviews?.[m.index]?.[uid],title=isVocabWork2?'Vokabelarbeit · Station 2 · Seiten 1 + 2':isVocabWork?'Vokabelarbeit · Station 1 · Seiten 1 + 2':'Grammatik · Station '+(Number(m.station)+1),image=q?.image?'<img src="'+esc(q.image)+'" alt="Abbildung zu '+esc(q.title)+'" style="display:block;width:min(100%,340px);height:190px;object-fit:contain;background:#fff;border-radius:14px;border:2px solid #a9bad0;padding:8px;margin:12px auto">':'',reveal=isVocabWork&&m.stage==='reveal';let content='';if(m.stage==='lobby')content='<h3>Warteraum</h3><p>Warte, bis der Schiedsrichter startet.</p>';else if(m.stage==='finished')content='<h3>'+(isVocabWork?'Vokabelarbeit':'Grammatik')+'-Battle beendet</h3><p>Dein Ergebnis steht in der Rangliste.</p>';else if(q){content='<div style="background:#eaf6ec;color:#193e2d;padding:14px;border-radius:14px;border:2px solid #8bc7a0"><h3 style="color:#193e2d">'+esc(q.title)+'</h3>'+image+'<p style="color:#193e2d;font-size:1.08rem;line-height:1.55"><strong>'+esc(q.number)+'.</strong> '+esc(q.prompt.replace(/Name the four emergency services in the UK · ([1-4])\./,(_,n)=>'Name the four emergency services in the UK · '+n+'. '+emergencyServiceInitials[Number(n)-1]+'…'))+'</p></div>';if(m.stage==='question')content+='<p id="kid-gb-clock"></p>';if(reveal)content+='<p class="'+(review?.correct?'good':'error')+'">'+(review?.correct?'✅ Richtig':'❌ Falsch')+' · Deine Antwort: '+esc(answer?.text||'keine Antwort')+'</p><p><strong>Richtige Lösung:</strong> '+(q.category?'Any correct '+esc(q.category)+' is accepted.':esc((q.accepted||[]).join(' / ')))+'</p>';else if(review)content+='<p>'+(review.correct?'✅ Richtig gewertet':'❌ Falsch gewertet')+'</p>';else if(answer)content+='<p>'+(isVocabWork?'✅ Antwort abgegeben. Die Auswertung folgt nach Ablauf der Zeit.':'Antwort abgegeben. Warte auf die Bewertung.')+'</p>';else content+='<label>Deine Antwort<input data-kid-gbtext maxlength="500" autocomplete="off" value="'+esc(gbDraft)+'" style="background:#fff;color:#172033;border:2px solid #a9bad0;border-radius:12px;padding:14px;font-size:1.1rem;width:100%;box-sizing:border-box"></label><button data-action="kidGbSubmit">Antwort abgeben</button>';}else content='<p>Aufgabe wird geladen …</p>';app.innerHTML=card('<h2>📝 '+esc(title)+'</h2><p>Aufgabe '+Math.min(questions.length,Number(m.index||0)+1)+' von '+questions.length+'</p>'+content)+card(btn('Zur Startseite','home','alt'));if(gbTimer)clearInterval(gbTimer);if(m.stage==='question'){gbTimer=setInterval(gbClock,250);gbClock();}}
async function kidGbSubmit(){const m=gbRoom?.meta||{},text=document.querySelector('[data-kid-gbtext]')?.value.trim();if(!uid||m.stage!=='question'||gbRoom.submissions?.[m.index]?.[uid])return;if(!text){msg('Schreibe zuerst deine Antwort.',true);return;}if(Date.now()>=Number(m.deadline||0)){msg('Die Antwortzeit ist abgelaufen.',true);return;}try{await set(ref(db,`grammarRooms/${gbCode}/submissions/${m.index}/${uid}`),{text,at:Date.now()});}catch(e){msg('Antwort konnte nicht gespeichert werden: '+e.message,true);}}
function wbListen(){if(wbOff)wbOff();wbOff=onValue(ref(db,`grammarRooms/${wbCode}`),snap=>{const previous=wbRoom;wbRoom=snap.val();if(!wbRoom){msg('Writing-Raum nicht gefunden.',true);return;}const field=document.activeElement,oldMeta=previous?.meta||{},newMeta=wbRoom.meta||{},index=Number(newMeta.index||0),keepTyping=wbRole==='player'&&field?.matches?.('[data-kid-wbtext]')&&app.contains(field)&&oldMeta.stage==='question'&&newMeta.stage==='question'&&Number(oldMeta.index)===index&&!previous?.submissions?.[index]?.[uid]&&!wbRoom.submissions?.[index]?.[uid]&&!previous?.reviews?.[index]?.[uid]&&!wbRoom.reviews?.[index]?.[uid];if(!keepTyping)wbRender();},e=>msg('Writing-Battle: '+e.message,true));}
function wbRender(){const m=wbRoom?.meta||{},i=Number(m.index||0),draftKey=`writing:${gbCode}:${i}:${uid}`;if(draftKey!==wbDraftKey){wbDraftKey=draftKey;wbDraft='';}const activeDraft=document.querySelector('[data-kid-wbtext]');if(activeDraft)wbDraft=activeDraft.value;const q=WRITING_BATTLE[i],answer=wbRoom.submissions?.[i]?.[uid],review=wbRoom.reviews?.[i]?.[uid];let content=m.stage==='lobby'?'<h3>Warteraum</h3><p>Warte, bis der Schiedsrichter startet.</p>':m.stage==='finished'?'<h3>Writing-Battle beendet</h3><p>Dein Ergebnis steht in der Rangliste.</p>':q?`<h3>${esc(q.title)}</h3><p>${esc(q.prompt)}</p>${review?`<p>${review.correct?'✅ Richtig gewertet':'❌ Falsch gewertet'}</p>`:answer?'<p>Text abgegeben. Warte auf die Bewertung.</p>':`<label>Dein Text<textarea data-kid-wbtext rows="8" maxlength="1200">${esc(wbDraft)}</textarea></label><button data-action="kidWbSubmit">Text abgeben</button>`}`:'<p>Aufgabe wird geladen …</p>';app.innerHTML=card(`<h2>✍️ Writing-Battle · Unit 2</h2><p>Aufgabe ${Math.min(WRITING_BATTLE.length,i+1)} von ${WRITING_BATTLE.length}</p>${content}`)+card(btn('Zur Startseite','home','alt'));}
async function kidWbSubmit(){const m=wbRoom?.meta||{},i=Number(m.index||0),text=document.querySelector('[data-kid-wbtext]')?.value.trim();if(!uid||m.stage!=='question'||wbRoom.submissions?.[i]?.[uid])return;if(!text){msg('Schreibe zuerst deinen Text.',true);return;}if(Date.now()>Number(m.deadline||0)){msg('Die Schreibzeit ist abgelaufen.',true);return;}try{await set(ref(db,`grammarRooms/${wbCode}/submissions/${i}/${uid}`),{text,at:Date.now()});}catch(e){msg('Text konnte nicht gespeichert werden: '+e.message,true);}}
// Disable browser spelling aids for every student text entry, including dynamically rendered tasks.
function disableStudentTypingAids(field){
 if(!field?.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=hidden]),textarea'))return;
 field.setAttribute('autocomplete','off');field.setAttribute('autocorrect','off');field.setAttribute('autocapitalize','none');field.setAttribute('spellcheck','false');
 field.spellcheck=false;
}
document.addEventListener('focusin',event=>disableStudentTypingAids(event.target),true);
new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes){if(node.nodeType!==1)continue;disableStudentTypingAids(node);node.querySelectorAll?.('input,textarea').forEach(disableStudentTypingAids);}}).observe(document.body,{childList:true,subtree:true});
document.querySelectorAll('input,textarea').forEach(disableStudentTypingAids);
// Contextual learning help: never attach to timed multiplayer Battle screens.
let lastStudentHelpField=null;
app.addEventListener('focusin',event=>{if(event.target.matches?.('input,textarea,select'))lastStudentHelpField=event.target;});
function specificStudentHint(){
 const f=lastStudentHelpField;
 if(!f||!app.contains(f))return '';
 const box=f.closest('.solo-game,label,[data-question],.player')||f.parentElement;
 const prompt=(box?.textContent||'').replace(/\\s+/g,' ').trim().slice(0,260);
 if(!prompt)return '';
 const p=prompt.toLowerCase();let tip='Lies die Frage noch einmal und unterstreiche die entscheidenden Wörter.';
 if(/already|yet|ever|has |have /.test(p))tip='Prüfe, ob du das Present Perfect brauchst: have/has + dritte Verbform. Bei „yet“ wird oft die Verneinung gebraucht.';
 else if(/adverb|adjective|quick|slow|careful/.test(p))tip='Beschreibt das Wort ein Nomen? Dann Adjektiv. Beschreibt es ein Verb? Dann meist Adverb (oft mit -ly).';
 else if(/percent|prozent|%/.test(p))tip='Bestimme zuerst den Grundwert (100 %). Dann rechne den gesuchten Prozentanteil aus.';
 else if(/bruch|fraction|nenner|zähler/.test(p))tip='Beim Addieren und Subtrahieren erst auf denselben Nenner bringen. Beim Multiplizieren Zähler mal Zähler und Nenner mal Nenner.';
 else if(/proportional|dreisatz/.test(p))tip='Prüfe: Verdoppelt sich die eine Größe, verdoppelt sich die andere (proportional) oder halbiert sie sich (antiproportional)?';
 else if(/true|false|paragraph|cardiff/.test(p))tip='Finde die entsprechende Textstelle und vergleiche die Aussage Wort für Wort. Achte besonders auf Verneinungen.';
 else if(/accident|sprain|burn|hurt|bleed/.test(p))tip='Überlege, ob die Aufgabe nach einer Verletzung, einem Körperteil oder einer Handlung fragt.';
 return '<p><strong>Zuletzt ausgewählte Frage:</strong> '+esc(prompt)+'</p><p><strong>Tipp:</strong> '+esc(tip)+'</p>';
}
function studentHelpText(){
 const heading=(app.querySelector('h2,h3')?.textContent||'').toLowerCase();
 if(grammarStation!==null&&grammarTask!==null&&app.querySelector('[data-action="grammarReveal"]')){
  const task=GRAMMAR[grammarStation].tasks[grammarTask];
  return '<strong>Hilfe zu dieser Grammatikaufgabe</strong><p>Versuche zuerst selbst eine Antwort. Wenn du nicht weiterkommst, tippe auf „💡 Lösung anzeigen“: Alle passenden Musterlösungen erscheinen direkt unter den Aufgaben.</p><p>Du kannst deine Antworten anschließend verbessern.</p>';
 }
 if(/vokabel|vocabulary|word/.test(heading))return '<strong>Vokabelhilfe</strong><p>Lies den ganzen Satz. Überlege, welche Wortart gebraucht wird, und prüfe die Schreibweise. Schaue bei Bedarf auf die Vokabel-Lernseite.</p>';
 if(/reading|cardiff|lesen/.test(heading))return '<strong>Lesehilfe</strong><p>Suche die Schlüsselwörter aus der Frage im englischen Text. Lies den ganzen Absatz und vergleiche die Bedeutung, bevor du antwortest.</p>';
 if(/listening|hören/.test(heading))return '<strong>Hörhilfe</strong><p>Lies zuerst die Frage. Achte beim Hören auf Namen, Orte, Zeiten und Zahlen. Höre bei Bedarf noch einmal.</p>';
 if(/writing|schreiben/.test(heading))return '<strong>Schreibhilfe</strong><p>Schreibe zuerst kurze Sätze: Wer? Was? Wo? Wann? Verwende passende Zeitformen und verbinde Sätze mit and, but oder because.</p>';
 if(/mathe|bruch|rational|proportional|klassenarbeit/.test(heading))return '<strong>Mathehilfe</strong><p>Schreibe die gegebenen Zahlen auf, wähle die passende Rechenart und rechne Schritt für Schritt. Kontrolliere Vorzeichen und Einheiten.</p>';
 return '<strong>Lernhilfe</strong><p>Lies die Aufgabenstellung sorgfältig. Bearbeite einen Schritt nach dem anderen und überprüfe dein Ergebnis.</p>';
}
function attachStudentHelp(){return;}
function showContentRebuildNotice(subject='Englisch'){app.innerHTML=card('<h2>🧩 '+esc(subject)+' wird neu befüllt</h2><p>Die bisherigen Inhalte sind entfernt. Hier kommen neue Aufgaben und Battles hinein. Der Button bleibt bestehen.</p>')+card(btn('Zur Startseite','home','alt'));}
document.addEventListener('click',event=>{const target=event.target.closest('[data-triangle-answer]');if(target){void mathTriangleAnswer(Number(target.dataset.triangleAnswer));}});
document.addEventListener('click',e=>{if(e.eventPhase!==1)return;const action=e.target.closest('[data-action]')?.dataset.action||'';const englishActions=['join','joinGrammar','joinVocabWork','joinVocabWorkStation2'];const mathBattleActions=['joinMathFractions','joinMathRational','joinMathExam'];if(englishActions.includes(action)||mathBattleActions.includes(action)){e.preventDefault();e.stopImmediatePropagation();showContentRebuildNotice(mathBattleActions.includes(action)?'Mathe-Battles':'Englisch');}},true);
document.addEventListener('click',e=>{const action=e.target.closest('[data-action]')?.dataset.action||'';let match=action.match(/^soloName(\d)$/)||action.match(/^mathName(\d)$/);if(match)appUsageSetName(SOLO_NAMES[Number(match[1])]);else if((match=action.match(/^errorName(?:math|english)_(\d)$/)))appUsageSetName(SOLO_NAMES[Number(match[1])]);const frenchName=e.target.closest('[data-french-action=name][data-name]')?.dataset.name;if(frenchName)appUsageSetName(frenchName);if(!learningTimeIsOpen()){e.preventDefault();e.stopImmediatePropagation();return;}const similar=e.target.closest('[data-error-similar]');if(similar){errorPracticeSimilar();return;}const ea=e.target.closest('[data-error-answer]');if(ea){void errorPracticeAnswer(ea.dataset.errorAnswer);return;}const errorListenSubmit=e.target.closest('[data-error-listening-submit]');if(errorListenSubmit){const item=errorEvalQueue[0]?.item;if(item)void errorPracticeAnswer(listeningAnswerValue({...item,q:item.prompt},'error'));return;}const ma=e.target.closest('[data-mathanswer]');if(ma){mathAnswer(Number(ma.dataset.mathanswer));return;}const mathButton=e.target.closest('[data-action]');if(mathButton&&(errorEvaluationAction(mathButton.dataset.action)||mathAction(mathButton.dataset.action)))return;const fa=e.target.closest('[data-fractionanswer]');if(fa){fractionAnswer(Number(fa.dataset.fractionanswer));return;}const a=e.target.closest('[data-action]'),ans=e.target.closest('[data-answer]'),sa=e.target.closest('[data-soloanswer]'),la=e.target.closest('[data-listenanswer]');if(ans){answer(Number(ans.dataset.answer));return;}if(sa){soloAnswer(Number(sa.dataset.soloanswer));return;}if(la){listenAnswer(Number(la.dataset.listenanswer));return;}const listenSubmit=e.target.closest('[data-listening-submit]');if(listenSubmit){const q=room?.meta?.mode==='listening'?current():LISTENING_QUESTIONS[listeningRun?.index];const prefix=listenSubmit.dataset.listeningSubmit==='battle'?'battle':'solo';const value=listeningAnswerValue(q,prefix);if(prefix==='battle')void answer(value);else listenAnswer(value);return;}if(!a)return;const v=a.dataset.action;if(v==='kidGbSubmit'){void kidGbSubmit();return;}if(v==='kidWbSubmit'){void kidWbSubmit();return;}if(v==='home')home();else if(v==='host'||v==='createRoom'||v==='dashboard'||v==='start'||v==='reset')return;else if(v==='join')joinForm();else if(v==='joinGrammar')joinForm('Grammatik-Battle beitreten','grammar');else if(v==='joinVocabWork')joinForm('Vokabelarbeit-Battle · Station 1, Seiten 1 + 2 beitreten','vocab-work-1');else if(v==='joinVocabWorkStation2')joinForm('Vokabelarbeit-Battle · Station 2, Seiten 1 + 2 beitreten','vocab-work-2');else if(v==='joinMathFractions')joinForm('1 · Bruchrechnung-Battle beitreten','fractions');else if(v==='joinMathRational')joinForm('2 · Rationale-Zahlen-Battle beitreten','rational');else if(v==='joinMathExam')joinForm('3 · Proportional-/Antiproportional-Klassenarbeit beitreten','math-exam');else if(v==='enter')enter();else if(['start','reset'].includes(v))hostAction(v);else if(v==='solo')soloChooseName();else if(v==='englishUnit2')unit2VocabStart();else if(v==='u2Station1')unit2VocabStation(1);else if(v==='u2Station2')unit2VocabStation(2);else if(v==='u2GrammarStation1'){unit2GrammarMenu(1); }else if(v==='u2GrammarStation2'){unit2GrammarMenu(2); }else if(v==='u2MediationMenu')unit2MediationMenu();else if(v==='u2MediationRead')unit2MediationRead();else if(/^u2MediationTask[12]$/.test(v))unit2MediationOpenTask(Number(v.slice(-1)));else if(/^u2MediationSave[12]$/.test(v))unit2MediationSubmit(Number(v.slice(-1)));else if(v==='u2ListeningMenu')unit2ListeningMenu();else if(/^u2ListeningTask\d$/.test(v))unit2ListeningOpenTask(Number(v.match(/(\d)$/)[1]));else if(/^u2ListeningCheck\d$/.test(v))void unit2ListeningCheck(Number(v.match(/(\d)$/)[1]));else if(/^u2GrammarTask\d_\d$/.test(v)){const u2g=v.match(/^u2GrammarTask(\d)_(\d)$/);unit2GrammarOpenTask(Number(u2g[1]),Number(u2g[2]));}else if(/^u2GrammarCheck\d_\d$/.test(v)){const u2g=v.match(/^u2GrammarCheck(\d)_(\d)$/);void unit2GrammarCheck(Number(u2g[1]),Number(u2g[2]));}else if(/^u2Task\d_\d$/.test(v))unit2VocabOpenTask(Number(v.match(/^u2Task(\d)_/)[1]),Number(v.match(/_(\d)$/)[1]));else if(/^u2Check\d_\d$/.test(v)){const u2m=v.match(/^u2Check(\d)_(\d)$/);void unit2VocabCheck(Number(u2m[1]),Number(u2m[2]));}else if(v==='readingLearn')readingLearn();else if(v==='readingLearnHome')readingLearnHome();else if(v==='blackDinnerMenu')blackDinnerMenu();else if(v==='blackDinnerStory')blackDinnerStory();else if(/^blackDinnerTask[1-4]$/.test(v))blackDinnerOpenTask(Number(v.slice(-1)));else if(/^blackDinnerCheck[1-4]$/.test(v))void blackDinnerCheck(Number(v.slice(-1)));else if(v==='readingCheck')readingCheck();else if(v==='readingSamples')readingSamples();else if(v==='readingRoomEn'){readingBattleLanguage='en';render();}else if(v==='readingRoomDe'){readingBattleLanguage='de';render();}else if(v==='battleResultsMenu')battleResultsMenu();else if(v==='englishSeries'||v==='grammarSeries'||v==='battleSeriesEnglish')void showBattleSeries('english');else if(v==='battleSeriesMath')void showBattleSeries('math');else if(v==='dashboard')void showDashboard();else if(v==='soloChangeName')soloChooseName();else if(v==='soloHome')soloHome();else if(v==='englishVocabMenu')vocabSt2Menu();else if(v==='englishVocab1Menu')vocabSt1Menu();else if(v==='englishGrammar1Menu')grammarSt1Menu();else if(v==='englishGrammar2Menu')grammarSt2Menu();else if(v==='listeningDannyMenu')listeningDannyMenu();else if(/^listeningDannyTask[1-5]$/.test(v))listeningDannyOpenTask(Number(v.slice(-1)));else if(/^listeningDannyCheck[1-5]$/.test(v))void listeningDannyCheck(Number(v.slice(-1)));else if(/^grammarSt2Task[1-6]$/.test(v))grammarSt2OpenTask(Number(v.slice(-1)));else if(/^grammarSt2Check[1-6]$/.test(v))void grammarSt2Check(Number(v.slice(-1)));else if(/^grammarSt1Task[1-3]$/.test(v))grammarSt1OpenTask(Number(v.slice(-1)));else if(/^grammarSt1Check[1-3]$/.test(v))void grammarSt1Check(Number(v.slice(-1)));else if(/^vocabSt1Task[1-4]$/.test(v))vocabSt1OpenTask(Number(v.slice(-1)));else if(/^vocabSt1Check[1-4]$/.test(v))void vocabSt1Check(Number(v.slice(-1)));else if(v==='englishListeningMenu')englishListeningMenu();else if(v==='vocabSt2Task1')vocabSt2Task1();else if(v==='vocabSt2Task2')vocabSt2Task2();else if(v==='vocabSt2Check1')void vocabSt2Check(1);else if(v==='vocabSt2Check2')void vocabSt2Check(2);else if(v==='vocabWorkPage1')vocabWorkPage(1);else if(v==='vocabWorkPage2')vocabWorkPage(2);else if(v==='vocabWorkStation2Page1')vocabWorkStation2Page(1);else if(v==='vocabWorkStation2Page2')vocabWorkStation2Page(2);else if(v==='vocabWorkCheck')vocabWorkCheck();else if(v==='vocabWorkRetry')vocabWorkRetry();else if(v==='vocabWorkStation2Check')vocabWorkStation2Check();else if(v==='vocabWorkStation2Retry')vocabWorkStation2Retry();else if(v==='vocabWorkBack'){vocabWorkCollect();soloHome();}else if(v==='grammarMenu')grammarMenu();else if(v==='grammarStation0')grammarStationMenu(0);else if(v==='grammarStation1')grammarStationMenu(1);else if(/^grammarTask\d+$/.test(v)){const n=Number(v.slice(11));if(grammarStation!==null&&n<GRAMMAR[grammarStation].tasks.length){void recordLearningActivity(soloName,`english_grammar_${grammarStation+1}_task${n+1}`);grammarWrite(grammarStation,n,[]);grammarRender(grammarStation,n);}}else if(v==='grammarCheck')grammarCheck();else if(v==='grammarReveal')grammarReveal();else if(v==='grammarClear')grammarClear();else if(v==='grammarBack')grammarStationMenu(grammarStation);else if(v==='writingSt1Menu')writingSt1Menu();else if(/^writingSt1Task[12]$/.test(v))writingSt1Render(Number(v.slice(-1)));else if(/^writingSt1Complete[12]$/.test(v))writingSt1Toggle(Number(v.slice(-1)));else if(v==='writingMenu')writingMenu();else if(v==='writingModel'){writingModelVisible=!writingModelVisible;writingRender();}else if(v==='writingComplete')writingToggleComplete();else if(/^writingOpen[0-2]$/.test(v))writingOpen(Number(v.slice(-1)));else if(v==='listenStart')listenStart();else if(v==='listenResume')listenResume();else if(v==='listenNext')listenNext();else if(/^soloName[0-4]$/.test(v))soloSetName(Number(v.slice(-1)));else if(/^soloStart[012]$/.test(v))soloStart(Number(v.slice(-1)));else if(/^soloResume[012]$/.test(v))soloResume(Number(v.slice(-1)));else if(v==='soloNext')soloNext();});
document.addEventListener('input',e=>{const field=e.target.closest?.('[data-vocab-st1]');if(!field||!soloName||!learningTimeIsOpen())return;vocabSt1Collect(Number(field.dataset.vocabSt1));},true);
document.addEventListener('input',e=>{const field=e.target.closest?.('[data-u2-mediation-task]');if(!field||!soloName||!learningTimeIsOpen())return;unit2MediationCollect(Number(field.dataset.u2MediationTask));},true);
document.addEventListener('input',e=>{const field=e.target.closest?.('[data-u2-listening-task]');if(!field||field.type==='checkbox'||!soloName||!learningTimeIsOpen())return;unit2ListeningCollect(Number(field.dataset.u2ListeningTask));},true);
document.addEventListener('change',e=>{const field=e.target.closest?.('[data-u2-listening-task]');if(!field||field.type!=='checkbox'||!soloName||!learningTimeIsOpen())return;const task=Number(field.dataset.u2ListeningTask),index=Number(field.dataset.u2ListeningIndex);if(field.checked)app.querySelectorAll('input[type=checkbox][data-u2-listening-task="'+task+'"][data-u2-listening-index="'+index+'"]').forEach(other=>{if(other!==field)other.checked=false;});unit2ListeningCollect(task);},true);
document.addEventListener('input',e=>{const field=e.target.closest?.('[data-u2-grammar-station]');if(!field||!soloName||!learningTimeIsOpen())return;unit2GrammarCollect(Number(field.dataset.u2GrammarStation),Number(field.dataset.u2GrammarTask));},true);
document.addEventListener('input',e=>{const field=e.target.closest?.('[data-u2-vocab-station]');if(!field||!soloName||!learningTimeIsOpen())return;unit2VocabCollect(Number(field.dataset.u2VocabStation),Number(field.dataset.u2VocabTask));},true);
document.addEventListener('input',e=>{const field=e.target.closest?.('[data-vocab-st2]');if(!field||!soloName||!learningTimeIsOpen())return;const task=Number(field.dataset.vocabSt2),index=Number(field.dataset.vocabIndex),state=vocabSt2State(task);if(!Number.isInteger(index)||state.checked[index])return;state.answers[index]=field.value;vocabSt2Save(task,state);vocabSt2ScheduleLive(task);},true);
document.addEventListener('input',e=>{if(!learningTimeIsOpen())return;if(e.target.matches('[data-kid-gbtext]'))gbDraft=e.target.value;if(e.target.matches('[data-kid-wbtext]'))wbDraft=e.target.value;if(e.target.matches('[data-reading-match],[data-reading-truth],[data-reading-answer],[data-reading-guestbook],[data-reading-own4]')){readingInputSave();const label=document.querySelector('[data-reading-own4-label]');if(label&&e.target.matches('[data-reading-own4]'))label.textContent=`${e.target.value} / 4`;}if(e.target.matches('[data-vocabwork]'))vocabWorkCollect();if(e.target.matches('[data-vocabwork-s2]'))vocabWorkStation2Collect();if(e.target.matches('[data-grammar]'))grammarCollect();if(e.target.matches('[data-writingtext]'))writingSaveField('texts',e.target.value);if(e.target.matches('[data-writingplan]'))writingSaveField('plans',e.target.value);});
document.addEventListener('change',e=>{if(e.target.matches('#playername'))appUsageSetName(e.target.value);if(!learningTimeIsOpen())return;if(e.target.matches('[data-dreisatz-answer]'))void mathDreisatzCheck(e.target);if(e.target.matches('[data-reading-match],[data-reading-truth],[data-reading-own4]')){readingInputSave();if(e.target.matches('[data-reading-match],[data-reading-truth]'))void autoCheckReadingSelection(e.target);}if(e.target.matches('[data-vocabwork]'))void autoCheckVocabWorkInput(1,e.target);if(e.target.matches('[data-vocabwork-s2]'))void autoCheckVocabWorkInput(2,e.target);if(e.target.matches('[data-grammar]')){grammarCollect();void autoCheckGrammarInput(e.target);}if(e.target.matches('[data-writingcheck]'))writingSaveField('checks',{index:Number(e.target.dataset.writingcheck),checked:e.target.checked});});
document.addEventListener('focusout',e=>{if(!learningTimeIsOpen())return;if(e.target.matches('[data-grammar]'))grammarCollect();});
window.addEventListener('pagehide',()=>{if(learningTimeIsOpen())grammarCollect();});
for(const eventName of ['pointerdown','keydown','input','change'])document.addEventListener(eventName,appUsageMarkActive,true);document.addEventListener('visibilitychange',()=>appUsageTick(document.visibilityState==='hidden'));window.addEventListener('pagehide',()=>appUsageTick(true));setInterval(()=>appUsageTick(),15000);
let childLearningWindowState=learningTimeIsOpen();setInterval(()=>{const open=learningTimeIsOpen();if(open!==childLearningWindowState){childLearningWindowState=open;appUsageTick(true);home();}},10000);
appUsageSetName(soloName||mathName);home();
firebaseInitPromise=initializeFirebase();

async function ensureFirebaseAuth(){
 if(!auth){if(firebaseInitPromise)await firebaseInitPromise;}
 if(!auth||!db)throw new Error('Firebase ist noch nicht bereit. Bitte Seite neu laden.');
 if(auth.currentUser){uid=auth.currentUser.uid;return uid;}
 if(!authSignInPromise)authSignInPromise=signInAnonymously(auth).then(credential=>{uid=credential.user.uid;return uid;}).finally(()=>{authSignInPromise=null;});
 return await authSignInPromise;
}

async function initializeFirebase(){
 try{
  const [appModule,authModule,databaseModule]=await Promise.all([
   import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js'),
   import('https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js'),
   import('https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js')
  ]);
  initializeApp=appModule.initializeApp;
  ({getAuth,signInAnonymously,onAuthStateChanged}=authModule);
  ({getDatabase,ref,onValue,get,set,update,runTransaction,remove}=databaseModule);
  const fb=initializeApp(firebaseConfig);auth=getAuth(fb);db=getDatabase(fb);
  onAuthStateChanged(auth,u=>{if(u){uid=u.uid;watchResets();void syncSavedUnit2GrammarDrafts(soloName);}else{uid='';resetReady=false;if(resetUnsubscribe){resetUnsubscribe();resetUnsubscribe=null;}ensureFirebaseAuth().catch(e=>msg('Anmeldung fehlgeschlagen: '+e.message,true));}});
 }catch(e){
  resetReady=true;
  status.innerHTML='<p class="muted">Online-Funktionen sind derzeit nicht verfügbar. Der Lernbereich bleibt geöffnet.</p>';
 }
}








