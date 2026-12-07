// VOCAB BATTLE 3.0 - geprüfte Ersatzdatei (JavaScript-Syntax mit Node geprüft)
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js';
import {getAuth,signInAnonymously,onAuthStateChanged,signInWithEmailAndPassword,signOut,setPersistence,browserLocalPersistence} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
import {getDatabase,ref,onValue,get,set,update,runTransaction,remove} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js';
import {LISTENING_QUESTIONS,LISTENING_TOTAL_POINTS,listeningIsCorrect,listeningControls,listeningAnswerValue,listeningTaskImage} from './listening-data.js?v=listening-worksheet-20261016c';
import {firebaseConfig} from './firebase-config.js';
import {BATTLES} from './questions.js';
import {MATH_BATTLES,MATH_EXAM_BATTLE,MATH_RATIONAL_EXAM_BATTLE,MATH_PROPORTIONAL_EXAM_BATTLE,MATH_PROPORTIONAL_CLASSWORKS,MATH_PROPORTIONAL_PRACTICE_BLOCKS} from './math-questions.js?v=proportional-uebungsbloecke-20261015b';
const VOCAB_WORK_SPORT_POOLS={water:["swimming","open water swimming","marathon swimming","freestyle swimming","artistic swimming","synchronized swimming","synchronised swimming","water ballet","diving","springboard diving","platform diving","high diving","cliff diving","scuba diving","free diving","freediving","snorkeling","snorkelling","finswimming","underwater swimming","underwater hockey","underwater rugby","underwater football","underwater orienteering","underwater target shooting","water polo","waterball","water ball","canoeing","canoe sprint","canoe slalom","canoe cross","kayaking","whitewater kayaking","kayak cross","rafting","white water rafting","river rafting","canoe polo","kayak polo","rowing","coastal rowing","dragon boat racing","dragon boating","sailing","yachting","regatta","boat racing","powerboat racing","windsurfing","wind surfing","kitesurfing","kite surfing","kiteboarding","stand up paddleboarding","stand-up paddleboarding","paddleboarding","sup","surfing","river surfing","bodyboarding","boogie boarding","skimboarding","wakeboarding","water skiing","waterskiing","barefoot water skiing","kneeboarding","jet skiing","jetskiing","personal watercraft racing","parasailing","flyboarding","hydroflight","hydrofoil surfing","foil surfing","paddle surfing","tubing","water tubing","canyoning","canyoneering","coasteering","river trekking","sport fishing","fly fishing","spearfishing","aquathlon","water basketball","water volleyball","beach water polo","water aerobics","aqua aerobics","aquabiking","aqua zumba","ice swimming","lifesaving sport","surf lifesaving","water rescue sport","Schwimmen","Freiwasserschwimmen","Synchronschwimmen","Kunstschwimmen","Wasserspringen","Turmspringen","Wasserball","Wasserballspiel","Kanufahren","Kanusport","Kanurennsport","Kanuslalom","Kajakfahren","Wildwasserkajak","Rudern","Drachenboot","Drachenbootrennen","Segeln","Regattasegeln","Surfen","Wellenreiten","Windsurfen","Kitesurfen","Stand-up-Paddling","Stehpaddeln","Wasserski","Wakeboard","Wasserskifahren","Tauchen","Sporttauchen","Schnorcheln","Unterwasserrugby","Unterwasserhockey","Jetski","Wassermotorradrennen","Wasserrettungssport","Sportfischen","Fliegenfischen"],ball:["football","soccer","association football","american football","canadian football","australian rules football","gaelic football","rugby","rugby union","rugby league","rugby sevens","flag football","futsal","indoor soccer","beach soccer","basketball","3x3 basketball","wheelchair basketball","streetball","netball","fast5 netball","volleyball","beach volleyball","snow volleyball","sitting volleyball","water volleyball","water polo","waterball","water basketball","handball","team handball","field handball","beach handball","american handball","gaelic handball","hockey","field hockey","indoor hockey","floorball","roller hockey","street hockey","ice hockey","bandy","rink bandy","cricket","baseball","softball","baseball5","rounders","pesapallo","tee ball","kickball","wiffleball","tennis","table tennis","ping pong","badminton","squash","racquetball","padel","paddle tennis","pickleball","beach tennis","crossminton","speed badminton","golf","mini golf","golfcross","bowling","ten-pin bowling","nine-pin bowling","lawn bowls","bocce","bocce ball","boules","petanque","pétanque","billiards","pool","snooker","carom billiards","dodgeball","battle ball","tchoukball","korfball","lacrosse","field lacrosse","box lacrosse","hurling","camogie","fistball","fives","jai alai","basque pelota","frontenis","xare","valencian pilota","sepak takraw","sipa","footvolley","teqball","bossaball","roundnet","spikeball","four square","tetherball","kin-ball","kin ball","gaga ball","gaga","goalball","crossnet","cestoball","cycle ball","cycleball","bicycle polo","canoe polo","kayak polo","horseball","polo","polocrosse","pushball","ringball","ring tennis","ringtennis","ultimate frisbee","frisbee","disc golf","boccia","bocce volo","skittleball","klootschieten","shuffleboard","croquet","stickball","paintball","skee ball","slamball","flickerball","hooverball","newcomb ball","patball","downball","wallball","wireball","wiffle ball","whiffle ball","baseketball","basketball tennis","football tennis","table football","foosball","table soccer","carom","candlepin bowling","duckpin bowling","five-pin bowling","crown green bowls","lawn tennis","platform tennis","soft tennis","real tennis","paddleball","paddle ball","squash tennis","underwater rugby","underwater football","Fußball","Hallenfußball","Rollstuhlbasketball","Beachvolleyball","Schneevolleyball","Wasserball","Wasserballspiel","Wasserbasketball","Beachhandball","Feldhockey","Hallenhockey","Unihockey","Eishockey","Pesäpallo","Tischtennis","Pingpong","Minigolf","Kegeln","Boule","Billard","Poolbillard","Völkerball","Faustball","Pelota","Vier gewinnt Ballspiel","Kanu-Polo","Kajak-Polo","Pferdepolo","Klootschießen","Tischfußball","Schlagball","Brennball"],winter:["alpine skiing","skiing","skking","downhill skiing","freestyle skiing","mogul skiing","ski cross","ski jumping","ski flying","cross country skiing","cross-country skiing","nordic skiing","nordic combined","ski mountaineering","skimo","telemark skiing","speed skiing","extreme skiing","heli skiing","heliskiing","ski orienteering","ski ballet","firngleiten","fun carving","monoski","skibob","snowboarding","snowboard cross","snowboard slopestyle","snowboard halfpipe","snowboard big air","snowkiting","snowshoeing","snowmobiling","snowmobile racing","snow scooting","snowscooting","snow tubing","sledding","sleighing","tobogganing","luge","bobsleigh","bobsled","skeleton","ice hockey","sledge hockey","para ice hockey","figure skating","ice dancing","speed skating","short track speed skating","short track","curling","ice stock sport","ice stock","broomball","bandy","rinkball","ringette","ice climbing","ice cross downhill","ice sailing","ice yachting","ice biking","winter triathlon","winter pentathlon","dog sled racing","dog sledding","sled dog racing","skijoring","snow rugby","snow polo","snow cricket","snow volleyball","snow golf","snow kayaking","snowball fighting","yukigassen","winter swimming","cold water surfing","ice fishing","ice racing","ice speedway","barrel jumping","synchronized skating","synchronised skating","figure skating pairs","bobsleighing","ice skating","skating","ski racing","biathlon","biathlon relay","Ski","Skifahren","Ski alpin","Abfahrtslauf","Freestyle-Skiing","Buckelpiste","Skicross","Skispringen","Skifliegen","Skilanglauf","Langlauf","Nordische Kombination","Skibergsteigen","Skitourengehen","Telemark","Geschwindigkeitsskifahren","Extremskifahren","Ski-Orientierungslauf","Fun-Carving","Snowboard","Snowboardcross","Snowkiten","Schneeschuhwandern","Schneemobilrennen","Snowscoot","Snowtubing","Schlittenfahren","Rodeln","Rennrodeln","Bob","Bobsport","Eishockey","Para-Eishockey","Eiskunstlauf","Eistanz","Eisschnelllauf","Shorttrack","Eisstockschießen","Eisklettern","Eisrennen","Eissegeln","Eisbike","Wintertriathlon","Hundeschlittenrennen","Skijöring","Snowrugby","Snowpolo","Snowcricket","Schneeballwerfen","Winterbaden","Winterschwimmen","Eisschwimmen","Eisangeln","Eisspeedway"]};
const VOCAB_WORK_BATTLE_QUESTIONS=[
 {title:'Seite 1 · Aufgabe 1 · water sports',category:'water sports',prompt:'Name any water sport. Any sport that fits this category is accepted. Water sports · 1.',accepted:VOCAB_WORK_SPORT_POOLS.water},
 {title:'Seite 1 · Aufgabe 1 · water sports',category:'water sports',prompt:'Name any water sport. Any sport that fits this category is accepted. Water sports · 2.',accepted:VOCAB_WORK_SPORT_POOLS.water},
 {title:'Seite 1 · Aufgabe 1 · water sports',category:'water sports',prompt:'Name any water sport. Any sport that fits this category is accepted. Water sports · 3.',accepted:VOCAB_WORK_SPORT_POOLS.water},
 {title:'Seite 1 · Aufgabe 1 · ball sports',category:'ball sports',prompt:'Name any ball sport. Any sport that fits this category is accepted. Ball sports · 1.',accepted:VOCAB_WORK_SPORT_POOLS.ball},
 {title:'Seite 1 · Aufgabe 1 · ball sports',category:'ball sports',prompt:'Name any ball sport. Any sport that fits this category is accepted. Ball sports · 2.',accepted:VOCAB_WORK_SPORT_POOLS.ball},
 {title:'Seite 1 · Aufgabe 1 · ball sports',category:'ball sports',prompt:'Name any ball sport. Any sport that fits this category is accepted. Ball sports · 3.',accepted:VOCAB_WORK_SPORT_POOLS.ball},
 {title:'Seite 1 · Aufgabe 1 · winter sport',category:'winter sport',prompt:'Name any winter sport. Any sport that fits this category is accepted. Winter sport · 1.',accepted:VOCAB_WORK_SPORT_POOLS.winter},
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
 {title:"Seite 2 · Aufgabe 4 · Emergency services 1",prompt:"Name the four emergency services in the UK · 1. P…",accepted:["police"]},
 {title:"Seite 2 · Aufgabe 4 · Emergency services 2",prompt:"Name the four emergency services in the UK · 2. F…",accepted:["fire brigade"]},
 {title:"Seite 2 · Aufgabe 4 · Emergency services 3",prompt:"Name the four emergency services in the UK · 3. A…",accepted:["ambulance"]},
 {title:"Seite 2 · Aufgabe 4 · Emergency services 4",prompt:"Name the four emergency services in the UK · 4. C…",accepted:["coastguard", "coast guard"]}
];
const RATIONAL_MATH_TITLES=['Rationale Zahlen · Aufgabe 1','Rationale Zahlen · Aufgabe 2','Rationale Zahlen · Aufgabe 3','Rationale Zahlen · Aufgabe 4'];
import {FRACTION_MODULES} from './fractions-data.js?v=20261014-probetest';
import {GRAMMAR} from './grammar-data.js';
import {READING_TEXT_EN,READING_TEXT_DE,READING_ILLUSTRATION,READING_QUIZ,READING_TEXT_TASKS} from './reading-data.js';
import {WRITING_TASKS,WRITING_BATTLE} from './writing-data.js';

const app=document.querySelector('#app'),status=document.querySelector('#status');
const names=['Luca','Talea','Nele', 'Semir'];
const DAILY_COUNTER_OVERRIDES={'2026-11-03':{english:{Luca:{count:50,baselineAnswers:36},Talea:{count:6,baselineAnswers:4}}},'2026-11-05':{english:{Luca:{count:111,baselineAnswers:66}}},'2026-11-06':{english:{Luca:{count:26,baselineAnswers:26}}},'2026-11-15':{english:{Nele:{count:145,baselineAnswers:145}}}};
const DAILY_WIN_EXCLUDED_DAYS={'2026-11-02':'Lern- und Battle-Antworten sind an diesem Tag nicht verlässlich getrennt; der Tagessieg wurde manuell Luca gutgeschrieben.'};
const DAILY_WINNER_OVERRIDES={}; const DAILY_WINNER_DAY_OVERRIDES={'2026-11-02':['Luca'],'2026-11-03':['Luca'],'2026-11-04':['Luca'],'2026-11-05':['Luca'],'2026-11-06':['Luca'],'2026-11-07':['Talea'],'2026-11-09':['Talea'],'2026-11-10':['Luca'] ,'2026-11-13':['Luca'],'2026-12-01':['Luca']};
const VOCAB_QUESTION_MS=20000,OTHER_QUESTION_MS=15000,REVEAL_MS=3000;
let db,uid='',code='',role='',slot='',room=null,unsubscribe=null,solo=null;
let clock=null,busy=false,previousStageKey='',lastClockText='';
let readingRun=null,readingLanguage='en',readingBattleLanguage='en';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(t,fn,cl='')=>`<button type="button" ${cl?`class="${cl}"`:''} data-action="${fn}">${t}</button>`;
const card=s=>`<section class="card">${s}</section>`;
const msg=(s,bad=false)=>{status.innerHTML=`<p class="${bad?'error':'good'}">${esc(s)}</p>`;if(bad)requestAnimationFrame(()=>status.scrollIntoView({behavior:'smooth',block:'center'}));};
const key='vb2solo';
let resetState={};
const ADMIN_UID='M41x9WNoHAfqpSmyrztAgf2IZYC3';
let authClient=null,adminLoggedIn=false,authStateReady=false,manualAuthSubmit=false,pendingBattleStart='';let refereeRoomCreating=false;
async function refreshRefereeSession(){const user=authClient?.currentUser;if(!user||user.uid!==ADMIN_UID)throw Object.assign(new Error('Die gespeicherte Schiedsrichter-Anmeldung ist nicht verfügbar.'),{code:'AUTH_REQUIRED'});await user.getIdToken();uid=user.uid;adminLoggedIn=true;authStateReady=true;}
function loginForm(){app.innerHTML=card(`<h2>🔐 Schiedsrichter-Anmeldung</h2><p>Nur das berechtigte Schiedsrichterkonto kann Spiele starten und die Lernübersicht öffnen.</p><label>E-Mail<input id="admin-email" type="email" autocomplete="username" placeholder="E-Mail-Adresse"></label><label>Passwort<input id="admin-password" type="password" autocomplete="current-password" placeholder="Passwort"></label>${btn('Anmelden','adminLogin')}`)+card(btn('Zurück','home','alt'));}
function launchPendingBattleStart(action){if(action==='vocab-work'){void vocabWorkBattleCreate();return true;}if(action==='vocab-work-station2'){void vocabWorkStation2BattleCreate();return true;}if(action==='grammar-station-1'){void gbCreate(0);return true;}if(action==='grammar-station-2'){void gbCreate(1);return true;}return false;}
function waitForBattleAuth(action){pendingBattleStart=action;status.textContent='';app.innerHTML=card('<h2>⏳ Anmeldung wird geprüft …</h2><p>Der ausgewählte Warteraum öffnet sich automatisch.</p>');if(authClient?.currentUser){authClient.currentUser.getIdToken().then(()=>{if(pendingBattleStart!==action)return;authStateReady=true;uid=authClient.currentUser?.uid||'';adminLoggedIn=uid===ADMIN_UID;if(adminLoggedIn){pendingBattleStart='';launchPendingBattleStart(action);}else loginForm();}).catch(e=>{loginForm();msg('Anmeldung konnte nicht geprüft werden: '+e.message,true);});}}
async function adminLogin(){const email=document.querySelector('#admin-email')?.value.trim(),password=document.querySelector('#admin-password')?.value;if(!email||!password){msg('Bitte E-Mail und Passwort eingeben.',true);return;}manualAuthSubmit=true;try{await setPersistence(authClient,browserLocalPersistence);const cred=await signInWithEmailAndPassword(authClient,email,password);if(cred.user.uid!==ADMIN_UID){await signOut(authClient);adminLoggedIn=false;manualAuthSubmit=false;msg('Dieses Konto ist nicht als Schiedsrichter berechtigt.',true);return;}uid=cred.user.uid;adminLoggedIn=true;authStateReady=true;const pending=pendingBattleStart;pendingBattleStart='';if(!launchPendingBattleStart(pending)){home();msg('Schiedsrichter erfolgreich angemeldet.');}manualAuthSubmit=false;}catch(e){manualAuthSubmit=false;msg('Anmeldung fehlgeschlagen. Bitte E-Mail und Passwort prüfen. '+e.code,true);}}
async function adminLogout(){try{await signOut(authClient);adminLoggedIn=false;uid='';home();}catch(e){msg('Abmeldung fehlgeschlagen: '+e.message,true);}}

const SOLO_NAMES=['Luca','Talea','Nele', 'Semir'];
let activitySyncWarned=false;
function activityPeriodKeys(timestamp=Date.now()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(timestamp)).map(x=>[x.type,x.value]));
 const date=new Date(Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day))),isoDay=date.getUTCDay()||7;date.setUTCDate(date.getUTCDate()+4-isoDay);
 const isoYear=date.getUTCFullYear(),yearStart=new Date(Date.UTC(isoYear,0,1)),week=Math.ceil((((date-yearStart)/86400000)+1)/7);
 return {dayKey:`${parts.year}-${parts.month}-${parts.day}`,weekKey:`${isoYear}-W${String(week).padStart(2,'0')}`};
}
async function recordLearningActivity(name,exercise,increment=true){if(!db||!uid||!SOLO_NAMES.includes(name)||!exercise)return;const now=Date.now(),{dayKey,weekKey}=activityPeriodKeys(now);try{await runTransaction(ref(db,`learningActivity/${uid}/${name}/${exercise}`),current=>{const value=current&&typeof current==='object'?{...current}:{};if(value.dayKey!==dayKey){value.dayKey=dayKey;value.dayCount=0;}if(value.weekKey!==weekKey){value.weekKey=weekKey;value.weekCount=0;}if(increment){value.dayCount=(Number(value.dayCount)||0)+1;value.weekCount=(Number(value.weekCount)||0)+1;}value.lastAt=now;return value;});activitySyncWarned=false;}catch(e){if(!activitySyncWarned){activitySyncWarned=true;msg('Tages- und Wochenzählung wartet auf die Firebase-Regeln.',true);}}}
function touchLearningActivity(name,exercise){void recordLearningActivity(name,exercise,false);}
function mathActivityId(b){return b<3?`math_rational_battle${b+1}`:'';}
let soloName=localStorage.getItem('vb2solo_name')||'';
let dashboardUnsubscribe=null,soloHeartbeat=null;
let liveChildFilter=localStorage.getItem('vb_live_child_filter')||'all';
let liveDashboardSubject=localStorage.getItem('vb_live_dashboard_subject')==='math'?'math':'english';
let liveDashboardData={english:{},math:{},activity:{},series:{}};
const LIVE_CLEAR_KEY='vb_live_clear_per_child_v1';
function liveClearTimes(){try{return JSON.parse(localStorage.getItem(LIVE_CLEAR_KEY)||'{}')||{};}catch{return {};}}
function clearChildLiveView(name){if(!SOLO_NAMES.includes(name)||!adminLoggedIn||uid!==ADMIN_UID)return;const cutoffs=liveClearTimes();cutoffs[name]=Date.now();localStorage.setItem(LIVE_CLEAR_KEY,JSON.stringify(cutoffs));renderDashboard(liveDashboardData.english,liveDashboardData.math,liveDashboardData.activity,liveDashboardData.series);msg('Live-Anzeige von '+name+' zurückgesetzt. Gespeicherte Lern- und Battle-Ergebnisse bleiben erhalten.');}

let resetBusy=false;
let readingSyncWarned=false;
function stopSoloHeartbeat(){if(soloHeartbeat!==null){clearInterval(soloHeartbeat);soloHeartbeat=null;}}
function startSoloHeartbeat(){stopSoloHeartbeat();soloHeartbeat=setInterval(()=>{if(solo&&soloName)void syncSolo();},30000);}
function stopDashboard(){if(dashboardUnsubscribe){dashboardUnsubscribe();dashboardUnsubscribe=null;}}
function stopClock(){if(clock!==null){clearInterval(clock);clock=null;}lastClockText='';}
function home(){gbStop();wbStop();stopDashboard();stopSoloHeartbeat();if(unsubscribe){unsubscribe();unsubscribe=null;}stopClock();code='';role='';slot='';room=null;solo=null;busy=false;previousStageKey='';status.textContent='';const styles=`<style>
#app .home-layout{display:grid;gap:14px}
#app .home-block{padding:14px;background:linear-gradient(145deg,rgba(24,34,68,.98),rgba(13,18,43,.98));border:1px solid rgba(89,168,255,.65);border-radius:17px;box-shadow:0 0 16px rgba(57,116,255,.15)}
#app .home-block h3{margin:0 0 11px;font-size:18px;color:#fff;text-shadow:0 0 12px rgba(48,239,255,.25)}
#app .home-referee-block{border-color:rgba(48,239,255,.68);box-shadow:0 0 18px rgba(48,239,255,.14)}
#app .home-start-battles{border-color:rgba(255,66,208,.56);box-shadow:0 0 18px rgba(255,66,208,.13)}
#app .home-math-block{border-color:rgba(255,228,94,.58);box-shadow:0 0 18px rgba(255,155,69,.12)}
#app .home-battle-grid,#app .home-tools-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#app .home-layout button{width:100%;min-width:0;min-height:62px;padding:11px 9px;line-height:1.2;white-space:normal;overflow-wrap:anywhere;font-size:clamp(14px,3.8vw,17px);font-weight:800;border:1px solid rgba(255,255,255,.35);border-radius:14px}
#app .home-layout button:focus-visible{outline:3px solid #ff42d0;outline-offset:3px}
#app .home-referee-block [data-action="dashboard"]{background:linear-gradient(135deg,#fff078,#ffb94e);color:#201638;box-shadow:0 0 13px rgba(255,228,94,.24)}
#app .home-referee-block [data-action="englishSeries"]{background:linear-gradient(135deg,#9a4de8,#4f35b5);color:#fff;box-shadow:0 0 13px rgba(173,103,255,.27)}
#app .home-referee-block [data-action="grammarSeries"]{background:linear-gradient(135deg,#087f91,#124c83);color:#fff;border:1px solid #30efff;box-shadow:0 0 13px rgba(48,239,255,.27)}
#app .home-referee-block [data-action="frenchOverview"]{background:linear-gradient(135deg,#213d79,#873d58);color:#fff;border:1px solid rgba(255,255,255,.55)}
#app .home-referee-block [data-action="adminLogout"]{background:linear-gradient(135deg,#182955,#111b3b);color:#f8f7ff;border-color:#30efff;box-shadow:0 0 12px rgba(48,239,255,.18)}
#app .home-math-block>[data-action]{display:block;margin:11px 0;border-radius:14px}
#app .home-math-block>[data-action]:last-child{margin-bottom:2px}
#app .home-math-block>[data-action="fractionBattleChoose"]{background:linear-gradient(135deg,#fff078,#ff9b45);color:#201638}
#app .home-math-block>[data-action="mathHost"]{background:linear-gradient(135deg,#1e4dff,#202050);color:#fff;border-color:#30efff}
#app .home-math-block>[data-action="mathExamChoose"]{background:linear-gradient(135deg,#ff42cf,#6311aa);color:#fff;border-color:#ff9bea}
#app .home-battle-grid [data-action="host"]{background:linear-gradient(135deg,#1e4dff,#202050);color:#fff;border-color:#30efff}
#app .home-battle-grid [data-action="gbChoose"]{background:linear-gradient(135deg,#9a4de8,#4f35b5);color:#fff;border-color:#d5a8ff}
#app .home-battle-grid [data-action="listenBattleChoose"]{background:linear-gradient(135deg,#087f91,#124c83);color:#fff;border-color:#30efff}
#app .home-battle-grid [data-action="readingBattleChoose"]{background:linear-gradient(135deg,#08775c,#15513f);color:#fff;border-color:#55f0a8}
#app .home-battle-grid [data-action="writingBattleChoose"]{background:linear-gradient(135deg,#ff8a47,#d93473);color:#fff;border-color:#ffc07b}
#app .home-tools-grid [data-action="join"]{background:linear-gradient(135deg,#fff078,#ffb94e);color:#201638}
#app .home-tools-grid [data-action="solo"]{background:linear-gradient(135deg,#9a4de8,#4f35b5);color:#fff}
#app .home-tools-grid [data-action="mathChoose"]{background:linear-gradient(135deg,#087f91,#124c83);color:#fff;border-color:#30efff}
#app .home-tools-grid [data-action="join"]{grid-column:1/-1}
#app .home-battle-grid [data-action="readingBattleChoose"],#app .home-battle-grid [data-action="writingBattleChoose"]{grid-column:1/-1}
@media(max-width:380px){#app .home-layout{gap:11px}#app .home-block{padding:12px}#app .home-battle-grid,#app .home-tools-grid{gap:8px}#app .home-layout button{min-height:58px;padding:10px 7px;font-size:14px}}
#app .home-layout{gap:18px}
#app .home-block{position:relative;isolation:isolate;overflow:hidden;padding:clamp(16px,4vw,22px);background:radial-gradient(circle at 100% 0,rgba(89,168,255,.13),transparent 42%),linear-gradient(145deg,rgba(28,39,76,.99),rgba(13,18,43,.99));border:1px solid rgba(137,177,255,.48);border-radius:22px;box-shadow:0 14px 30px rgba(0,0,0,.24),0 0 18px rgba(57,116,255,.13)}
#app .home-block::before{content:"";position:absolute;z-index:-1;inset:0 0 auto;height:3px;background:linear-gradient(90deg,#30efff,#3974ff,#ad67ff,#ff42d0,#ffe45e)}
#app .home-referee-block{border-color:rgba(48,239,255,.62);box-shadow:0 14px 30px rgba(0,0,0,.22),0 0 20px rgba(48,239,255,.11)}
#app .home-referee-block::before{background:linear-gradient(90deg,#30efff,#3974ff,#ad67ff)}
#app .home-start-battles{border-color:rgba(255,66,208,.5);box-shadow:0 14px 30px rgba(0,0,0,.22),0 0 20px rgba(255,66,208,.1)}
#app .home-start-battles::before{background:linear-gradient(90deg,#ff42d0,#ad67ff,#ff9b45)}
#app .home-math-block{border-color:rgba(255,228,94,.48);box-shadow:0 14px 30px rgba(0,0,0,.22),0 0 20px rgba(255,228,94,.09)}
#app .home-math-block::before{background:linear-gradient(90deg,#ffe45e,#ff9b45,#ff42d0)}
#app .home-block h3{display:flex;align-items:center;gap:9px;margin:0 0 8px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.1);font-size:clamp(19px,5vw,23px);letter-spacing:.15px}
#app .home-subtitle{margin:0 0 14px;color:#c7d5f1;font-size:14px;line-height:1.45}
#app .home-layout button{min-height:66px;padding:13px 12px;border-radius:16px;font-size:clamp(15px,4vw,18px);letter-spacing:.1px;box-shadow:0 7px 16px rgba(3,7,25,.23),inset 0 1px 0 rgba(255,255,255,.28)}
#app .home-layout button:hover{transform:translateY(-2px);filter:brightness(1.06)}
#app .home-referee-block [data-action="englishSeries"]{background:linear-gradient(135deg,#a856ef,#633ac4);border-color:#d5a8ff;box-shadow:0 7px 18px rgba(115,62,199,.27)}
#app .home-referee-block [data-action="grammarSeries"]{background:linear-gradient(135deg,#12a9bc,#2855bb);border-color:#6ef4ff;box-shadow:0 7px 18px rgba(20,153,197,.25)}
#app .home-battle-grid [data-action="host"]{background:linear-gradient(135deg,#3264ff,#213a9c);box-shadow:0 7px 17px rgba(50,100,255,.25)}
#app .home-battle-grid [data-action="gbChoose"]{background:linear-gradient(135deg,#a856ef,#633ac4);box-shadow:0 7px 17px rgba(168,86,239,.23)}
.22)}
#app .home-battle-grid [data-action="listenBattleChoose"]{background:linear-gradient(135deg,#10b6c5,#17618f);box-shadow:0 7px 17px rgba(16,182,197,.2)}
#app .home-battle-grid [data-action="readingBattleChoose"]{background:linear-gradient(135deg,#20b881,#14664f);box-shadow:0 7px 17px rgba(32,184,129,.2)}
#app .home-battle-grid [data-action="writingBattleChoose"]{background:linear-gradient(135deg,#ff9947,#d94a72);box-shadow:0 7px 17px rgba(255,153,71,.2)}
@media(max-width:380px){#app .home-layout{gap:13px}#app .home-block{padding:14px}#app .home-layout button{min-height:60px;padding:11px 8px;font-size:14px}}

#app .home-layout{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:stretch}
#app .home-block{position:relative;isolation:auto;overflow:hidden;min-width:0;padding:clamp(18px,2vw,24px);background:#172235;border:1px solid #34445b;border-radius:18px;box-shadow:0 8px 22px rgba(0,0,0,.16)}
#app .home-block::before{height:3px;background:#6a879d}
#app .home-referee-block{grid-column:1/-1;border-color:#426775;box-shadow:0 8px 22px rgba(0,0,0,.16)}#app .home-referee-block::before{background:#67d8d0}
#app .home-start-battles::before{background:#8c9fb2}#app .home-math-block::before{background:#b9a7f5}#app .home-layout>.home-block:nth-child(4){grid-column:1/-1}
#app .home-block h3{display:flex;align-items:center;gap:9px;margin:0 0 10px;padding:0 0 12px;border-bottom:1px solid #34445b;font-size:clamp(19px,2.2vw,22px);letter-spacing:0;text-shadow:none}
#app .home-subtitle{margin:0 0 16px;color:#b8c4d5;font-size:15px;line-height:1.5}
#app .home-layout button{width:100%;min-width:0;min-height:56px;padding:12px 15px;border:1px solid #4b637b;border-radius:13px;background:#263750!important;color:#f5f7fb!important;box-shadow:none!important;font-size:15px;font-weight:750;letter-spacing:0;line-height:1.35;white-space:normal;overflow-wrap:anywhere;transform:none}
#app .home-layout button:hover:not(:disabled){background:#30445f!important;border-color:#83a0bc!important;filter:none;box-shadow:0 5px 14px rgba(0,0,0,.18)!important;transform:translateY(-1px)}
#app .home-referee-block [data-action="dashboard"],#app .home-referee-block [data-action="adminForm"]{background:#286f72!important;border-color:#68c9c1!important;color:#fff!important}
#app .home-referee-block [data-action="dashboard"]:hover,#app .home-referee-block [data-action="adminForm"]:hover{background:#318285!important}
#app .home-battle-grid,#app .home-tools-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
#app .home-math-block>[data-action]{display:block;margin:10px 0}#app .home-math-block>[data-action]:last-child{margin-bottom:0}
#app .home-tools-grid [data-action="join"]{grid-column:1/-1}
@media(max-width:700px){#app .home-layout{grid-template-columns:1fr;gap:13px}#app .home-referee-block,#app .home-layout>.home-block:nth-child(4){grid-column:auto}#app .home-block{padding:16px;border-radius:16px}#app .home-battle-grid,#app .home-tools-grid{gap:9px}#app .home-layout button{min-height:54px;padding:11px 10px;font-size:14px}}
</style>`;app.innerHTML=card(`${styles}<h2>Was möchtest du machen?</h2><div class="home-layout">${adminLoggedIn?`<section class="home-block home-referee-block"><h3>🎮 Schiedsrichter</h3><p class="home-subtitle">Live-Spiele im Blick behalten und Ergebnisse ansehen.</p>${btn('📊 Live-Übersicht öffnen','dashboard')}${btn('🏆 Tages- & Wochenwertung','refereeDailyWeekly')}${btn('🇬🇧 Englisch · Battle-Auswertung','battleSeriesEnglish')}${btn('🇫🇷 Französisch · Lernübersicht','frenchOverview')}${btn('🔢 Mathe · Battle-Auswertung','battleSeriesMath')}${btn('Abmelden','adminLogout','alt')}</section>`:`<section class="home-block home-referee-block"><h3>🎮 Schiedsrichter</h3><p class="home-subtitle">Live-Spiele im Blick behalten und Ergebnisse ansehen.</p>${btn('🔐 Schiedsrichter anmelden','adminForm')}</section>`}<section class="home-block home-start-battles"><h3>⚔️ Battle starten</h3><p class="home-subtitle">Wähle eine Spielart und starte einen neuen Raum.</p><div class="home-battle-grid">${btn('📝 Vokabelarbeit-Battle · Station 1 · Seiten 1 + 2','vocabWorkHomeStart')}${btn('🩹 Vokabelarbeit-Battle · Station 2 · Seiten 1 + 2','vocabWorkStation2HomeStart')}${btn('🏆 Grammatik-Battle · Station 1','gbHomeStation1')}${btn('🏆 Grammatik-Battle · Station 2','gbHomeStation2')}${btn('🎧 Listening-Battle','listenBattleChoose')}${btn('📖 Reading-Battle','readingBattleChoose')}${btn('✍️ Writing-Battle','writingBattleChoose')}</div></section><section class="home-block home-math-block"><h3>🔢 Mathe-Battle</h3><p class="muted">Mathe-Battle auswählen und einen Raum starten.</p>${btn('1️⃣ Bruchrechnung-Battle starten','fractionBattleChoose')}${btn('3️⃣ Proportional-/Antiproportional-Klassenarbeit starten','mathExamChoose')}</section>${!adminLoggedIn?`<section class="home-block"><h3>👥 Mitspielen und lernen</h3><p class="home-subtitle">Alleine üben oder einem laufenden Battle beitreten.</p><div class="home-tools-grid">${btn('Spiel beitreten','join')}${btn('🇬🇧 Englisch','solo')}</div></section>`:''}</div>`)+card(`<p class="muted">${adminLoggedIn?'Die Live-Übersicht ist hier beim Schiedsrichter.':'Wähle einen Lernbereich aus.'}</p>`);app.querySelector('.home-start-battles')?.remove();app.querySelector('.home-math-block')?.remove();app.querySelector('[data-action="battleSeriesEnglish"]')?.remove();app.querySelector('[data-action="battleSeriesMath"]')?.remove();app.querySelector('[data-action="join"]')?.remove();}
function listen(){if(unsubscribe)unsubscribe();stopClock();unsubscribe=onValue(ref(db,`rooms/${code}`),snap=>{room=snap.val();if(!room){msg('Raum nicht gefunden oder gelöscht.',true);return;}render();},e=>msg('Firebase-Zugriff verweigert: '+e.message,true));}
function current(){const m=room?.meta||{},b=Number(m.battle||1)-1,i=Number(m.index||0)%30;if(m.mode==='math-exam')return MATH_PROPORTIONAL_CLASSWORKS[0].questions[Number(m.index||0)%MATH_PROPORTIONAL_CLASSWORKS[0].questions.length];if(m.mode==='fractions'){const questions=FRACTION_MODULES[b]?.questions||[];return questions[Number(m.index||0)%Math.max(questions.length,1)];}if(m.mode==='reading')return READING_QUIZ[Number(m.index||0)];if(m.mode==='listening')return LISTENING_QUESTIONS[Number(m.index||0)];return (m.subject==='math'?MATH_BATTLES:BATTLES)[b]?.[i];}
async function awardRoomPointsOnce(roomPath,slotId,questionKey,points){const scoreRef=ref(db,`${roomPath}/slots/${slotId}`);const result=await runTransaction(scoreRef,current=>{if(!current||!current.uid)return;const awarded={...(current.awarded||{})},key=String(questionKey);if(awarded[key])return current;awarded[key]=true;return {...current,score:(Number(current.score)||0)+(Number(points)||0),awarded};});return result.committed;}
function roomQuestionCount(m=room?.meta||{}){return m.mode==='math-exam'?MATH_PROPORTIONAL_CLASSWORKS[0].questions.length:m.mode==='fractions'?(FRACTION_MODULES[Number(m.battle||1)-1]?.questions.length||0):m.mode==='reading'?READING_QUIZ.length:m.mode==='listening'?LISTENING_QUESTIONS.length:30;}
function roomTitle(m=room?.meta||{}){const n=Number(m.battle||1);return m.mode==='math-exam'?'Proportional / Antiproportional · Klassenarbeit 1':m.mode==='fractions'?FRACTION_MODULES[n-1]?.title||'Bruchrechnung':m.mode==='reading'?'Reading · A trip to Cardiff Castle':m.mode==='listening'?'Listening · Activity weekend in Cardiff':m.subject==='math'?RATIONAL_MATH_TITLES[n-1]||RATIONAL_MATH_TITLES[0]:`Englisch-Battle ${n}`;}
function questionDurationMs(m=room?.meta||{}){return m.mode==='listening'?60000:m.mode==='vocab'||(!m.mode&&m.subject!=='math')?VOCAB_QUESTION_MS:OTHER_QUESTION_MS;}
function questionDurationSeconds(m=room?.meta||{}){return Math.round(questionDurationMs(m)/1000);}
function battleOffset(m=room?.meta||{}){return m.mode==='math-exam'||m.mode==='fractions'||m.mode==='reading'||m.mode==='listening'?0:(Number(m.battle||1)-1)*30;}
function updateBattleChoices(){const subject=document.querySelector('#subject-choice')?.value||'english',select=document.querySelector('#battle-choice');if(!select)return;const opts=subject==='reading'?[['1','Reading · A trip to Cardiff Castle · 13 Fragen']]:subject==='listening'?[['1','Listening · Activity weekend in Cardiff · 21 Fragen']]:subject==='math'?[['1',`${RATIONAL_MATH_TITLES[0]} · 30 Fragen`],['2',`${RATIONAL_MATH_TITLES[1]} · 30 Fragen`],['3',`${RATIONAL_MATH_TITLES[2]} · 30 Fragen`]]:[];select.innerHTML=opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');}
function players(){return Object.entries(room?.slots||{}).map(([id,p])=>({id,...p})).filter(p=>SOLO_NAMES.includes(p.name)).sort((a,b)=>(Number(b.score)||0)-(Number(a.score)||0));}
function rankByScore(entries,scoreOf=row=>Number(row.score)||0){const sorted=[...entries].sort((a,b)=>scoreOf(b)-scoreOf(a)||String(a.name||'').localeCompare(String(b.name||''),'de'));let place=0,lastScore;return sorted.map((row,index)=>{const score=scoreOf(row);if(index===0||score!==lastScore)place=index+1;lastScore=score;const tied=(index>0&&scoreOf(sorted[index-1])===score)||(index+1<sorted.length&&scoreOf(sorted[index+1])===score);return {row,place,tied,points:pointsForRank(place,tied)};});}
function pointsForRank(place,tied=false){return battleBonusPoints(place);}
function isEnglishSeriesRoom(m=room?.meta||{}){return false;}
function battleBonusPoints(place){return [10,8,5,3][Number(place)-1]||0;}
function englishSeriesPoints(place,tied=false){return battleBonusPoints(place);}
function isoWeekDays(weekKey){const match=String(weekKey||'').match(/^(\d{4})-W(\d{2})$/);if(!match)return [];const year=Number(match[1]),week=Number(match[2]),jan4=new Date(Date.UTC(year,0,4)),weekday=jan4.getUTCDay()||7,monday=new Date(Date.UTC(year,0,4-(weekday-1)+(week-1)*7));return Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setUTCDate(d.getUTCDate()+i);return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')}`;});}
function previousIsoWeek(weekKey){const first=isoWeekDays(weekKey)[0];if(!first)return '';const d=new Date(`${first}T12:00:00Z`);d.setUTCDate(d.getUTCDate()-7);return activityDateKeys(d.getTime()).weekKey;}
function dailyAnswerItemKey(index,prompt){
 const clean=String(prompt||"").trim().toLowerCase().replace(/\s+/g," ");
 let hash=2166136261;
 for(let i=0;i<clean.length;i++){hash^=clean.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return String(index).replace(/[^A-Za-z0-9_-]/g,"_")+"_"+(hash>>>0).toString(36);
}
function isFalsePositiveResolvedLearningRecord(item){const wrongAt=Number(item?.lastWrongAt)||0,resolvedAt=Number(item?.resolvedAt)||0;return item?.resolved===true&&wrongAt>0&&resolvedAt===wrongAt+1;}
function isRemovedVocabBattleActivity(activity,key=''){const id=String(typeof activity==='string'?activity:activity?.originalActivity||activity?.id||activity?.activity||'');return /^english_vocab_battle[123]$/.test(id)||/^vocab_[123]$/.test(id)||/(?:^|_)vocab_[123](?:_|$)/.test(id)||/(?:^|_)english_vocab_battle[123](?:_|$)/.test(String(key||''));}
const DAILY_COUNT_WINDOW_START_DAY='2026-11-16';
function isWithinDailyCountWindow(timestamp,dayKey){
 if(!dayKey||dayKey<DAILY_COUNT_WINDOW_START_DAY)return true;
 if(!Number(timestamp))return false;
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(Number(timestamp))).map(x=>[x.type,x.value]));
 const seconds=(Number(parts.hour)||0)*3600+(Number(parts.minute)||0)*60+(Number(parts.second)||0);
 return seconds>=23400&&seconds<=75600;
}
function normalizeLearningAnswerForCount(value){return String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en');}
function uniqueLearningAnswerEvents(events){
 const unique=new Map();
 for(const [eventId,item] of Object.entries(events||{})){
  if(item?.attempted!==true||!normalizeLearningAnswerForCount(item?.submittedAnswer))continue;
  const answer=normalizeLearningAnswerForCount(item.submittedAnswer),runId=String(item.runId||'legacy:'+eventId),dayKey=String(item.dayKey||''),index=String(item.index??''),result=item.correct===true?'right':item.correct===false?'wrong':'unknown',signature=[dayKey,runId,index,answer,result].join('|'),at=Math.max(Number(item.checkedAt)||0,Number(item.eventAt)||0,Number(item.resolvedAt)||0),old=unique.get(signature);
  if(!old||at>=old.at)unique.set(signature,{eventId,item,at});
 }
 return Object.fromEntries([...unique.values()].map(({eventId,item})=>[eventId,item]));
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
   items[key]={count:1,mistakes:wrongAt>0&&activityPeriodKeys(wrongAt).dayKey===dayKey?1:0,answerIndex:String(index)};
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
  const vocabMatch=/^english_vocab_battle([1-3])$/.exec(exercise),liveAt=Number(entry?.live?.updatedAt)||Number(entry?.lastAt)||0;
  if(vocabMatch&&entry?.dayKey===dayKey&&liveAt>0&&activityPeriodKeys(liveAt).dayKey===dayKey){
   const battle=Number(vocabMatch[1])-1,questions=BATTLES[battle]||[],done=Math.max(0,Math.min(30,Number(entry?.live?.done)||0));exerciseUpdatedAt=Math.max(exerciseUpdatedAt,liveAt);
   for(let index=0;index<done;index++){
    const check=checks[String(index)],checkAt=Number(check?.checkedAt)||0,checkedToday=check?.attempted===true&&(check.dayKey===dayKey||(checkAt>0&&activityPeriodKeys(checkAt).dayKey===dayKey));
    if(eventsByIndex.has(String(index))||checkedToday)continue;
    const q=questions[index],error=entry?.errorItems?.[String(index)],prompt=check?.prompt||q?.prompt||q?.q||q?.word||`Vokabeln ${battle+1} · Aufgabe ${index+1}`,key="legacy_"+dailyAnswerItemKey(index,prompt);
    const wrongAt=Number(check?.lastWrongAt||error?.lastWrongAt)||0,wrongToday=wrongAt>0&&activityPeriodKeys(wrongAt).dayKey===dayKey&&!isFalsePositiveResolvedLearningRecord(error);
    const mistakes=check?.attempted===true?Number(wrongToday):Number(error?.attempted===true&&wrongToday);
    items[key]={count:1,mistakes,answerIndex:String(index),updatedAt:liveAt};
   }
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
async function repairDailyAnswerCounters(dayKey){
 if(!adminLoggedIn||uid!==ADMIN_UID)return;
 const [dailySnap,activitySnap,progressSnap,seriesSnap]=await Promise.all([get(ref(db,"learningDailyLeaderboard/"+dayKey)),get(ref(db,"learningActivity")),get(ref(db,"soloProgress")),get(ref(db,"englishSeriesResults"))]);
 const daily=dailySnap.val()||{},activity=activitySnap.val()||{},soloProgress=progressSnap.val()||{},englishSeries=seriesSnap.val()||{};
 for(const subject of ["english","math"])for(const name of names){
  const existing=daily?.[subject]?.[name]||{};
  const childActivity=Object.values(activity).reduce((merged,user)=>{
   const source=user?.[name]||{};
   for(const [exercise,entry] of Object.entries(source)){
    if(!(subject==='english'?exercise.startsWith('english_'):exercise.startsWith('math_')))continue;
    const prior=merged[exercise]||{},priorAt=Math.max(Number(prior?.live?.updatedAt)||0,Number(prior?.lastAt)||0),entryAt=Math.max(Number(entry?.live?.updatedAt)||0,Number(entry?.lastAt)||0),newest=entryAt>=priorAt?entry:prior;
    const errors={...(prior.errorItems||{})};
    for(const [index,item] of Object.entries(entry?.errorItems||{})){
     const old=errors[index],at=Number(item?.resolvedAt||item?.lastWrongAt||0),oldAt=Number(old?.resolvedAt||old?.lastWrongAt||0);
     if(!old||at>=oldAt)errors[index]=item;
    }
    const checks={...(prior.answerChecks||{})};
    for(const [index,item] of Object.entries(entry?.answerChecks||{})){const old=checks[index];if(!old||Number(item?.checkedAt||0)>=Number(old?.checkedAt||0))checks[index]=item;}
    const answerEvents={...(prior.answerEvents||{})};
    for(const [id,item] of Object.entries(entry?.answerEvents||{})){const old=answerEvents[id];if(!old||Number(item?.checkedAt||item?.eventAt||0)>=Number(old?.checkedAt||old?.eventAt||0))answerEvents[id]=item;}
    merged[exercise]={...prior,...newest,answerChecks:checks,errorItems:errors,answerEvents};
   }
   return merged;
  },{});
  if(subject==='english')for(const device of Object.values(englishSeries)){
   const saved=device?.[name]||{};
   for(let station=1;station<=2;station++){
    const series=saved['grammar'+station],tasks=Array.isArray(series?.tasks)?series.tasks:[];
    for(let taskIndex=0;taskIndex<tasks.length;taskIndex++){
     const task=tasks[taskIndex];if(!task)continue;
     const definition=GRAMMAR[station-1]?.tasks?.[taskIndex],answers=Array.isArray(task.draftAnswers)?task.draftAnswers:[],draftCount=answers.filter(value=>String(value||'').trim()).length,taskAt=Number(task.updatedAt)||Number(series.updatedAt)||0;
     if(!taskAt||activityPeriodKeys(taskAt).dayKey!==dayKey)continue;
     const exercise='english_grammar_'+station+'_task'+(taskIndex+1),prior=childActivity[exercise]||{},priorLive=prior.live||{},priorAt=Number(priorLive.updatedAt)||0;
     const priorAnswers=Array.isArray(priorLive.draftAnswers)?priorLive.draftAnswers:[],mergedAnswers=answers.map((value,index)=>String(value||'').trim()?value:(priorAnswers[index]||'')),mergedCount=mergedAnswers.filter(value=>String(value||'').trim()).length;
     const prompts=definition?.items?definition.items.map(item=>String(item[0])+' _____ '+String(item[1])):(definition?.prompts||[]);
     const updated=Array.isArray(task.draftUpdatedAt)?task.draftUpdatedAt:answers.map(()=>taskAt),priorUpdated=Array.isArray(priorLive.draftUpdatedAt)?priorLive.draftUpdatedAt:[];
     const timestamps=mergedAnswers.map((_,index)=>Math.max(Number(updated[index])||taskAt,Number(priorUpdated[index])||0));
     childActivity[exercise]={...prior,dayKey,lastAt:Math.max(Number(prior.lastAt)||0,taskAt,priorAt),live:{...priorLive,taskTitle:definition?.title||('Aufgabe '+(taskIndex+1)),done:mergedAnswers.filter(value=>String(value||'').trim()).length,total:definition?.items?.length||definition?.open?.length||mergedAnswers.length,status:task.finished?'Aufgabe geprüft':'In Bearbeitung',draftAnswers:mergedAnswers,draftUpdatedAt:timestamps,draftPrompts:prompts,draftCount:mergedCount,updatedAt:Math.max(priorAt,taskAt)}};
    }
   }
  }
  const progress=dailyProgressFromActivity(childActivity,dayKey);
  // Recover answers from today's saved solo battle when answer-check activity
  // was missing. Keep error-rate data sourced from timestamped answer checks.
  if(subject==='english')for(const device of Object.values(soloProgress)){
   const saved=device?.[name]||{};
   for(let battle=1;battle<=3;battle++){
    const exercise=`english_vocab_battle${battle}`,record=saved?.[`battle${battle}`],at=Number(record?.updatedAt)||Number(record?.timestamp)||0;
    if(dayKey>=DAILY_COUNT_WINDOW_START_DAY||!record||!at||activityPeriodKeys(at).dayKey!==dayKey)continue;
    const done=Math.max(0,Math.min(30,Number(record.done)||0));if(!done)continue;
    const activityEntry=childActivity[exercise]||{},questions=BATTLES[battle-1]||[],prior=progress[exercise]||{items:{}},items={...(prior.items||{})};
    for(let index=0;index<done;index++){
     const q=questions[index],check=activityEntry.answerChecks?.[String(index)],error=activityEntry.errorItems?.[String(index)],prompt=check?.prompt||q?.prompt||q?.q||q?.word||`Vokabeln ${battle} · Aufgabe ${index+1}`,key=dailyAnswerItemKey(index,prompt);
     const wrongAt=Number(check?.lastWrongAt||error?.lastWrongAt)||0,wrongToday=wrongAt>0&&activityPeriodKeys(wrongAt).dayKey===dayKey&&!isFalsePositiveResolvedLearningRecord(error);
     const inferred={count:1,mistakes:wrongToday?1:0},old=items[key];
     if(!old)items[key]=inferred;else if(inferred.mistakes>Number(old.mistakes||0))items[key]={...old,mistakes:1};
    }
    const values=Object.values(items);progress[exercise]={...prior,items,count:values.length,mistakes:values.reduce((sum,item)=>sum+(Number(item.mistakes)||0),0),updatedAt:Math.max(Number(prior.updatedAt)||0,at)};
   }
  }
  // Preserve auditable vocabulary answers recovered from this day's saved solo progress.
  for(const row of Object.values(existing))for(const [exercise,entry] of Object.entries(row?.progressByExercise||{})){
   if(entry?.backfilledFromSavedProgress!==true)continue;
   const prior=progress[exercise]||{items:{}},items={...(prior.items||{})},currentDay=dayKey===activityDateKeys().dayKey,eventIndexes=new Set(Object.values(childActivity[exercise]?.answerEvents||{}).filter(item=>item?.attempted===true&&(item.dayKey===dayKey||activityPeriodKeys(Number(item.checkedAt)||Number(item.eventAt)||0).dayKey===dayKey)).map(item=>String(item.index)));
   for(const [key,item] of Object.entries(entry.items||{})){
    const index=String(item?.answerIndex??(String(key).startsWith('legacy_')?String(key).split('_')[1]:String(key).split('_')[0])),old=items[key];
    if(currentDay&&eventIndexes.has(index))continue;
    if(!old)items[key]=item;else if(Number(item?.mistakes)>Number(old?.mistakes||0))items[key]={...old,mistakes:Number(item.mistakes)||0};
   }
   prior.items=items;prior.count=Object.keys(items).length;prior.mistakes=Object.values(items).reduce((sum,item)=>sum+(Number(item.mistakes)||0),0);prior.updatedAt=Math.max(Number(prior.updatedAt)||0,Number(entry.updatedAt)||Date.now());progress[exercise]=prior;
  }
  // If an older lesson saved wrong/repeated attempts in errorItems but missed answerChecks,
  // reconstruct today's answered question indices from the timestamped error history.
  for(const [exercise,entry] of Object.entries(childActivity)){
   if(exercise.includes('_battle')||exercise.includes('battle'))continue;
   const prior=progress[exercise]||{items:{}},items={...(prior.items||{})};let changed=false;
   for(const [index,error] of Object.entries(entry?.errorItems||{})){
    if(!String(error?.submittedAnswer||'').trim()||error?.source==='live_battle'||error?.source==='battle')continue;
    const wrongAt=Number(error?.lastWrongAt)||0,resolvedAt=Number(error?.resolvedAt)||0,wrongToday=wrongAt>0&&activityPeriodKeys(wrongAt).dayKey===dayKey&&!isFalsePositiveResolvedLearningRecord(error),attemptAt=wrongToday?wrongAt:(resolvedAt>0&&activityPeriodKeys(resolvedAt).dayKey===dayKey?resolvedAt:0);
    if(!attemptAt)continue;
    const answerIndex=String(index),existingItem=Object.entries(items).find(([key,item])=>String(item?.answerIndex??(key.includes('_')?key.slice(0,key.lastIndexOf('_')):key))===answerIndex);
    if(existingItem){const [key,item]=existingItem;items[key]={...item,count:1,answerIndex,mistakes:Math.max(Number(item?.mistakes)||0,wrongToday?1:0)};}
    else{const key=dailyAnswerItemKey(index,error?.prompt||error?.topic||exercise);items[key]={count:1,mistakes:wrongToday?1:0,answerIndex,updatedAt:attemptAt};}
    changed=true;
   }
   if(changed){prior.items=items;prior.count=Object.values(items).filter(item=>Number(item?.count)>0).length;prior.mistakes=Object.values(items).reduce((sum,item)=>sum+(Number(item?.mistakes)||0),0);prior.updatedAt=Math.max(Number(prior.updatedAt)||0,...Object.values(items).map(item=>Number(item?.updatedAt)||0));progress[exercise]=prior;}
  }
  const totals=dailyProgressCounts(progress),submittedByExercise={};
  for(const row of Object.values(existing))for(const [exercise,entry] of Object.entries(row?.submittedByExercise||{})){
   const merged=submittedByExercise[exercise]||{items:{}},items={...(merged.items||{})};
   for(const [key,item] of Object.entries(entry?.items||{}))if(!items[key]||Number(item?.updatedAt)>Number(items[key]?.updatedAt))items[key]=item;
   merged.items=items;merged.count=Object.keys(items).length;submittedByExercise[exercise]=merged;
  }
  // Restore today's typed drafts from saved live activity when a child device's daily write was delayed.
  for(const [exercise,entry] of Object.entries(childActivity)){
   const live=entry?.live||{},answers=Array.isArray(live.draftAnswers)?live.draftAnswers:[],updated=Array.isArray(live.draftUpdatedAt)?live.draftUpdatedAt:[],prompts=Array.isArray(live.draftPrompts)?live.draftPrompts:[],liveAt=Number(live.updatedAt)||Number(entry.lastAt)||0,liveIsToday=entry.dayKey===dayKey||Boolean(liveAt&&activityPeriodKeys(liveAt).dayKey===dayKey),draftCount=liveIsToday&&!exercise.toLowerCase().includes('battle')?answers.filter(value=>String(value||'').trim()).length:0;
   const drafts=answers.map((answer,index)=>({index,answer:String(answer||''),updatedAt:Number(updated[index])||(liveIsToday?liveAt:0)})).filter(item=>item.updatedAt>0&&activityPeriodKeys(item.updatedAt).dayKey===dayKey);
   const target=submittedByExercise[exercise]||{items:{}},items={...(target.items||{})};
   for(const draft of drafts){
    const index=String(draft.index),key=dailyAnswerItemKey(index,'draft'),prior=items[key];
    if(!prior||draft.updatedAt>=Number(prior.updatedAt||0))items[key]={count:draft.answer.trim()?1:0,answerIndex:index,answer:draft.answer,prompt:String(prompts[draft.index]||''),updatedAt:draft.updatedAt};
   }
   if(Object.keys(items).length){target.items=items;target.count=Object.values(items).filter(item=>Number(item?.count)>0).length;target.updatedAt=Date.now();submittedByExercise[exercise]=target;}
  }
  const submitted=dailySubmittedCount(submittedByExercise,progress),unverified=Math.max(0,...Object.values(existing).map(row=>{const stored=Number(row?.answerCounterVersion)===3?Number(row?.legacySubmittedAttempts)||0:(Number(row?.unverifiedLegacyDailyCount)||Number(row?.attempts)||0);return stored>=100?0:Math.max(0,stored);})),computedAttempts=totals.checked+submitted,legacySubmitted=Math.max(0,unverified-computedAttempts);
  daily[subject]=daily[subject]||{};
  daily[subject][name]={"learning-activity":{name,attempts:computedAttempts+legacySubmitted,checkedAttempts:totals.checked,mistakes:totals.mistakes,submittedAttempts:submitted,legacySubmittedAttempts:legacySubmitted,answerCounterVersion:3,dailyRepairVersion:14,progressByExercise:progress,submittedByExercise,unverifiedLegacyDailyCount:unverified}};
 }
 const manual=DAILY_COUNTER_OVERRIDES[dayKey]||{};
 for(const [subject,children] of Object.entries(manual))for(const [name,setting] of Object.entries(children)){
  const count=Number(typeof setting==='number'?setting:setting?.count)||0,baselineAnswers=Number(typeof setting==='number'?0:setting?.baselineAnswers)||0;
  const rows=daily?.[subject]?.[name]||{},actual=dailyRowTotals(rows['learning-activity']||{}).attempts,adjustment=Math.max(0,count-Math.min(actual,baselineAnswers));
  const priorRows=Object.values(rows),unverified=Math.max(0,...priorRows.map(row=>Number(row?.unverifiedLegacyDailyCount)||Number(row?.attempts)||0));
  daily[subject]=daily[subject]||{};daily[subject][name]={...rows,"manual-today":{name,attempts:adjustment,checkedAttempts:0,mistakes:0,submittedAttempts:0,legacySubmittedAttempts:adjustment,answerCounterVersion:3,dailyRepairVersion:8,manualDailyOverride:true,manualCount:count,baselineAnswers,unverifiedLegacyDailyCount:unverified,progressByExercise:{},submittedByExercise:{}}};
 }
 {
  const writes=[];
  for(const subject of ["english","math"])for(const name of names){
   const canonical=daily?.[subject]?.[name]?.["learning-activity"];
   if(canonical)writes.push(set(ref(db,`learningDailyLeaderboard/${dayKey}/${subject}/${name}/${ADMIN_UID}`),canonical).catch(error=>console.warn("Kanonischer Tageswert konnte nicht gespeichert werden:",name,subject,error)));
  }
  const writeResults=await Promise.all(writes.map(write=>write.then(()=>null,error=>{console.warn("Kanonischer Tageswert konnte nicht gespeichert werden:",error);return String(error?.code||error?.message||error);})));
  const writeErrors=writeResults.filter(Boolean);
  if(dayKey===activityDateKeys().dayKey)status.textContent=writeErrors.length?("Tageswerte nicht synchronisiert: "+writeErrors.join("; ")):"Tageswerte synchronisiert.";
 }
 return daily;
}
function dailyRowsForName(subjectData,name){
 const rows=subjectData?.[name]||{},canonical=rows[ADMIN_UID];
 return canonical&&Number(canonical.dailyRepairVersion)>=8?[canonical]:Object.values(rows);
}
function learningDailyBreakdown(days,weekKey=''){
 return (days||[]).map((data,index)=>{
  const dayKey=isoWeekDays(weekKey)[index]||'';
  const rows=names.map(name=>{
   let attempts=0,checkedAttempts=0,mistakes=0;
   for(const subject of ['english','math'])for(const row of dailyRowsForName(data?.[subject],name)){
    const totals=dailyRowTotals(row);attempts+=totals.attempts;checkedAttempts+=totals.checkedAttempts;mistakes+=totals.mistakes;
   }
   
   const setting=DAILY_COUNTER_OVERRIDES[dayKey]?.english?.[name];
   if(setting!==undefined){
    const count=Number(typeof setting==='number'?setting:setting?.count)||0;
    const baselineAnswers=Number(typeof setting==='number'?0:setting?.baselineAnswers)||0;
    attempts=count+Math.max(0,attempts-baselineAnswers);
   }
   return {name,attempts,checkedAttempts,mistakes,rate:checkedAttempts?mistakes/checkedAttempts:Infinity};
  }).filter(row=>row.attempts>0);
  return {dayKey,rows};
 }).filter(day=>day.rows.length);
}
function rankLearningDailyWins(days,weekKey=''){
 const wins=Object.fromEntries(names.map(name=>[name,0]));
 for(const day of learningDailyBreakdown(days,weekKey)){
  if(Object.hasOwn(DAILY_WINNER_DAY_OVERRIDES,day.dayKey)||DAILY_WIN_EXCLUDED_DAYS[day.dayKey])continue;
  day.rows.sort((a,b)=>b.attempts-a.attempts||a.rate-b.rate||names.indexOf(a.name)-names.indexOf(b.name));
  const leader=day.rows[0];
  for(const row of day.rows)if(row.attempts===leader.attempts&&row.rate===leader.rate)wins[row.name]++;
 }
 for(const [dayKey,awards] of Object.entries(DAILY_WINNER_OVERRIDES))if(isoWeekDays(weekKey).includes(dayKey)&&!Object.hasOwn(DAILY_WINNER_DAY_OVERRIDES,dayKey))for(const [name,count] of Object.entries(awards))if(Object.hasOwn(wins,name))wins[name]+=Math.max(0,Math.floor(Number(count)||0)); for(const dayKey of isoWeekDays(weekKey))for(const name of DAILY_WINNER_DAY_OVERRIDES[dayKey]||[])if(Object.hasOwn(wins,name))wins[name]++;
 const all=names.map(name=>({name,wins:wins[name]}));
 const positive=all.filter(row=>row.wins>0).sort((a,b)=>b.wins-a.wins||names.indexOf(a.name)-names.indexOf(b.name));
 let last=null,place=0;
 const ranked=positive.map((row,index)=>{if(index===0||row.wins!==last)place=index+1;last=row.wins;return {...row,place,tied:positive.filter(x=>x.wins===row.wins).length>1,points:[20,15,10][place-1]||0};});
 return [...ranked,...all.filter(row=>!row.wins).map(row=>({...row,place:0,tied:false,points:0}))];
}
async function loadWeekLearningRows(weekKey,repairDays=true){
 if(!db)return [];
 const days=isoWeekDays(weekKey);
 return Promise.all(days.map(async day=>{
  if(repairDays){const corrected=await repairDailyAnswerCounters(day);if(corrected)return corrected;}
  const snap=await get(ref(db,`learningDailyLeaderboard/${day}`));return snap.val()||{};
 }));
}
function isTuesdayBerlin(timestamp=Date.now()){
 return new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Berlin',weekday:'short'}).format(new Date(timestamp))==='Tue';
}
async function weeklyBonusAlreadyRecorded(weekKey,name){
 const [english,math]=await Promise.all([get(ref(db,'battleRankings/english')),get(ref(db,'battleRankings/math'))]);
 return [english.val()||{},math.val()||{}].some(data=>Object.entries(data).some(([key,byName])=>key.startsWith(`week_${weekKey}_`)&&!isRemovedVocabBattleActivity(byName?.[name],key)&&Number(byName?.[name]?.weeklyBonusPoints)>0&&isTuesdayBerlin(Number(byName?.[name]?.updatedAt)||0)));
}
async function weeklyPrizePlan(weekKey){
 const sourceWeek=previousIsoWeek(weekKey);if(!sourceWeek)return {sourceWeek:'',rows:[],points:{}};
 const [learningRows,english,math]=await Promise.all([loadWeekLearningRows(sourceWeek),get(ref(db,'battleRankings/english')),get(ref(db,'battleRankings/math'))]);
 const rows=rankLearningDailyWins(learningRows,sourceWeek),data=[english.val()||{},math.val()||{}],points={};
 for(const row of rows)points[row.name]=data.some(subject=>Object.entries(subject).some(([key,byName])=>key.startsWith(`week_${weekKey}_`)&&!isRemovedVocabBattleActivity(byName?.[row.name],key)&&Number(byName?.[row.name]?.weeklyBonusPoints)>0&&isTuesdayBerlin(Number(byName?.[row.name]?.updatedAt)||0)))?0:row.points;
 return {sourceWeek,rows,points};
}
let weeklyBonusAuditHtml='';
async function repairWeeklyBattleBonuses(){
 if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}
 const weekKey=activityDateKeys().weekKey,sourceWeek=previousIsoWeek(weekKey);
 try{
  const [learningRows,englishSnap,mathSnap]=await Promise.all([
   loadWeekLearningRows(sourceWeek),
   get(ref(db,'battleRankings/english')),
   get(ref(db,'battleRankings/math'))
  ]);
  const winners=rankLearningDailyWins(learningRows,sourceWeek).filter(row=>row.points>0);
  const allResults=[];
  for(const [subject,snap] of [['english',englishSnap],['math',mathSnap]]){
   const data=snap.val()||{};
   for(const [key,byName] of Object.entries(data)){
    if(!key.startsWith(`week_${weekKey}_`)||isRemovedVocabBattleActivity(byName,key))continue;
    for(const name of names){
     const result=byName?.[name];
     if(result?.finished)allResults.push({subject,key,name,result});
    }
   }
  }
  const report=[];
  for(const winner of winners){
   const records=allResults.filter(x=>x.name===winner.name).sort((a,b)=>(Number(a.result.updatedAt)||0)-(Number(b.result.updatedAt)||0));
   for(const misplaced of records.filter(x=>Number(x.result.weeklyBonusPoints)>0&&!isTuesdayBerlin(Number(x.result.updatedAt)||0))){
    const misplacedRef=ref(db,`battleRankings/${misplaced.subject}/${misplaced.key}/${winner.name}`);
    await runTransaction(misplacedRef,current=>current?.finished&&Number(current.weeklyBonusPoints)>0&&!isTuesdayBerlin(Number(current.updatedAt)||0)?{...current,weeklyBonusPoints:0,weeklyAwardWeek:''}:current);
   }
   const eligible=records.filter(x=>isTuesdayBerlin(Number(x.result.updatedAt)||0));
   if(!eligible.length){report.push(`${winner.name}: ${winner.points} Bonuspunkte vorgemerkt; Gutschrift beim ersten Live-Battle am Dienstag.`);continue;}
   const existing=eligible.find(x=>Number(x.result.weeklyBonusPoints)>0);
   if(existing){report.push(`${winner.name}: +${Number(existing.result.weeklyBonusPoints)} Wochenbonus ist bereits in ${existing.result.label||'einem Dienstags-Battle'} gutgeschrieben.`);continue;}
   const target=eligible[0],bonus=winner.points;
   const resultRef=ref(db,`battleRankings/${target.subject}/${target.key}/${winner.name}`);
   const tx=await runTransaction(resultRef,current=>{
    if(!current?.finished||Number(current.weeklyBonusPoints)>0)return current;
    return {...current,weeklyBonusPoints:bonus,weeklyAwardWeek:weekKey};
   });
   const saved=tx.snapshot.val();
   if(!saved?.finished||Number(saved.weeklyBonusPoints)<bonus){report.push(`${winner.name}: Battle-Ergebnis konnte nicht aktualisiert werden.`);continue;}
   report.push(`${winner.name}: +${Number(saved.weeklyBonusPoints)} Wochenbonus in ${saved.label||target.result.label||'Battle'} (${target.subject==='english'?'Englisch':'Mathe'}).`);
  }
  weeklyBonusAuditHtml='<details open><summary>Wochensieg-Bonus · KW '+esc(weekKey)+'</summary><p>'+esc(report.join(' '))+'</p></details>';
  await showBattleSeries('english');
 }catch(e){
  weeklyBonusAuditHtml='<details open><summary>Wochensieg-Bonus-Prüfung fehlgeschlagen</summary><p class="error">'+esc(e.message||e)+'</p></details>';
  await showBattleSeries('english');
 }
}

async function showRefereeDailyWeekly(){
 if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}
 stopDashboard();
 const {dayKey,weekKey}=activityDateKeys(),dateLabel=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',dateStyle:'full'}).format(new Date());
 app.innerHTML=card('<h2>🏆 Tages- und Wochenwertung</h2><p>Wertungen werden geladen …</p>')+card(btn('Zurück zum Schiedsrichter-Menü','home','alt'));
 try{
  const weekDates=isoWeekDays(weekKey),repairedWeekDays=await Promise.all(weekDates.map(day=>repairDailyAnswerCounters(day))),weekSnapshots=await Promise.all(weekDates.map(day=>get(ref(db,`learningDailyLeaderboard/${day}`)))),activitySnapshot=await get(ref(db,'learningActivity'));
  const activityData=activitySnapshot.val()||{},weekDays=weekSnapshots.map((snapshot,index)=>repairedWeekDays[index]||snapshot.val()||{}),today=weekDays[weekDates.indexOf(dayKey)]||{};
  const dailyHtml=subject=>{
   const data=today[subject]||{};
   const rows=names.map(name=>{let attempts=0,checkedAttempts=0,mistakes=0;const childRows=dailyRowsForName(data,name);for(const row of childRows){const totals=dailyRowTotals(row);attempts+=totals.attempts;checkedAttempts+=totals.checkedAttempts;mistakes+=totals.mistakes;}return {name,attempts,checkedAttempts,mistakes,manualDailyOverride:childRows.some(row=>row?.manualDailyOverride),rate:checkedAttempts?mistakes/checkedAttempts:null};}).sort((a,b)=>b.attempts-a.attempts||(a.rate??Infinity)-(b.rate??Infinity)||names.indexOf(a.name)-names.indexOf(b.name));
   const noteHtml='';
   const cards=rows.map((row,index)=>'<article class="daily-score-card"><div class="daily-score-head"><span class="daily-rank">'+(row.attempts?(index===0?'🥇':index===1?'🥈':index===2?'🥉':'•'):'•')+'</span><strong>'+esc(row.name)+'</strong><span class="daily-attempts">'+row.attempts+'<small>Antworten</small></span></div><div class="daily-score-metrics'+(dayKey>=DAILY_COUNT_WINDOW_START_DAY?' daily-four':'')+'"><div><strong>'+row.checkedAttempts+'</strong><span>geprüft</span></div>'+(dayKey>=DAILY_COUNT_WINDOW_START_DAY?'<div><strong>'+(row.checkedAttempts-row.mistakes)+'</strong><span>richtig</span></div>':'')+'<div class="daily-wrong"><strong>'+row.mistakes+'</strong><span>falsch</span></div><div><strong>'+(row.rate===null?'—':(row.rate*100).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' %')+'</strong><span>Fehlerquote</span></div></div>'+(row.checkedAttempts?'<div class="daily-score-bar"><span style="width:'+Math.min(100,Math.max(0,(1-row.rate)*100))+'%"></span></div>':'<p class="daily-no-checks">Noch keine geprüften Antworten</p>')+'</article>').join('');
   return '<style>.daily-overview{padding:16px!important}.daily-overview>h3{font-size:20px;margin:0 0 12px}.daily-note{display:grid;gap:3px;margin:0 0 12px;padding:10px 12px;border:1px solid #c9a95c;border-left:4px solid #f2c879;border-radius:11px;background:#382f20;color:#fff1ce;font-size:13px;line-height:1.4}.daily-note strong{font-size:13px}.daily-score-list{display:grid;gap:9px}.daily-score-card{padding:11px 12px;border:1px solid #39805d;border-left:4px solid #43d78b;border-radius:13px;background:linear-gradient(120deg,#15583b,#10452f)}.daily-score-head{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:8px}.daily-rank{font-size:20px}.daily-score-head>strong{font-size:18px}.daily-attempts{font-size:18px;font-weight:800;text-align:right;font-variant-numeric:tabular-nums}.daily-attempts small{display:block;font-size:10px;line-height:1.1;font-weight:600;color:#c4e3d1}.daily-score-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:9px}.daily-score-metrics.daily-four{grid-template-columns:repeat(4,minmax(0,1fr))}.daily-score-metrics>div{display:flex;align-items:baseline;gap:4px;flex-wrap:wrap;padding:6px 7px;border-radius:8px;background:#0d3a29}.daily-score-metrics strong{font-size:15px;font-variant-numeric:tabular-nums}.daily-score-metrics span{font-size:11px;color:#c4e3d1}.daily-score-metrics .daily-wrong strong{color:#ffd0c9}.daily-score-bar{height:4px;margin-top:8px;border-radius:9px;background:#7b403b;overflow:hidden}.daily-score-bar span{display:block;height:100%;border-radius:inherit;background:#75df9f}.daily-baseline,.daily-no-checks{margin:6px 0 0;font-size:12px;color:#c4e3d1}@media(max-width:420px){.daily-score-metrics{gap:4px}.daily-score-metrics.daily-four{grid-template-columns:repeat(2,minmax(0,1fr))}.daily-score-metrics>div{padding:5px 4px;gap:3px}.daily-score-metrics strong{font-size:14px}.daily-score-metrics span{font-size:10px}}</style><section class="solo-section daily-overview"><h3>'+(subject==='english'?'🇬🇧 Englisch':'🔢 Mathe')+' · Heute</h3>'+noteHtml+'<div class="daily-score-list">'+cards+'</div></section>';
  };
  const frenchRows=names.map(name=>'<div class="solo-game"><div class="row"><strong>'+esc(name)+'</strong><span>Heute '+frenchActivityAnswerCount(activityData,name,[dayKey])+' · Woche '+frenchActivityAnswerCount(activityData,name,weekDates)+' Eingaben</span></div></div>').join('');
  const frenchHtml='<section class="solo-section"><h3>🇫🇷 Französisch · Eingaben</h3><p>Gezählte Antworten heute und diese Woche. Französisch verändert die Tagessiege aus Englisch und Mathe nicht.</p>'+frenchRows+'</section>';
  const weekRows=rankLearningDailyWins(weekDays,weekKey),learningDays=learningDailyBreakdown(weekDays,weekKey);
  const dayAudit=learningDays.length?'<details><summary>Lernantworten je Tag anzeigen</summary><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th>Datum</th><th>Kind</th><th>Antworten</th><th>Geprüft</th><th>Richtig</th><th>Falsch</th><th>Fehlerquote</th></tr></thead><tbody>'+learningDays.flatMap(day=>day.rows.sort((a,b)=>b.attempts-a.attempts||a.rate-b.rate).map(row=>'<tr><td>'+esc(day.dayKey)+'</td><td>'+esc(row.name)+'</td><td>'+row.attempts+'</td><td>'+row.checkedAttempts+'</td><td>'+(row.checkedAttempts-row.mistakes)+'</td><td>'+row.mistakes+'</td><td>'+(row.checkedAttempts?(row.rate*100).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' %':'—')+'</td></tr>')).join('')+'</tbody></table></div></details>':'<p class="muted">Diese Woche noch keine Lernantworten erfasst.</p>';
  const excludedDayNote=learningDailyBreakdown(weekDays,weekKey).filter(day=>DAILY_WIN_EXCLUDED_DAYS[day.dayKey]).map(day=>'<p class="muted">'+esc(day.dayKey)+': nicht gewertet – '+esc(DAILY_WIN_EXCLUDED_DAYS[day.dayKey])+'</p>').join('');
  const weekHtml='<section class="solo-section"><h3>📅 Woche · '+esc(weekKey)+'</h3><p>Tagessiege zählen Lernantworten aus Englisch und Mathe, nicht Battles. Es zählen die Antworten je Tag; bei Gleichstand entscheidet die Fehlerquote. Bei exakt gleichem Ergebnis gewinnen beide Kinder. Die drei Wochenführenden erhalten in der Folgewoche einmalig 20, 15 oder 10 Battle-Punkte beim ersten Live-Battle am Dienstag, an dem sie teilnehmen.</p>'+excludedDayNote+dayAudit+weekRows.map(row=>'<div class="solo-game"><div class="row"><h3>'+(row.place===1?'🥇':row.place===2?'🥈':row.place===3?'🥉':'👤')+' '+esc(row.name)+'</h3><span class="small">'+row.wins+' '+(row.wins===1?'gewonnener Tag':'gewonnene Tage')+'</span></div></div>').join('')+'</section>';
  app.innerHTML=card('<h2>🏆 Tages- und Wochenwertung</h2><p>'+esc(dateLabel)+'</p>'+dailyHtml('english')+dailyHtml('math')+frenchHtml+weekHtml)+card(btn('↻ Aktualisieren','refereeDailyWeekly','alt'))+card(btn('Zurück zum Schiedsrichter-Menü','home','alt'));
 }catch(e){app.innerHTML=card('<h2>🏆 Tages- und Wochenwertung</h2><p class="error">Wertungen konnten nicht geladen werden: '+esc(e.message||e)+'</p>')+card(btn('Erneut laden','refereeDailyWeekly','alt'))+card(btn('Zurück zum Schiedsrichter-Menü','home','alt'));}
}
async function weeklyAwardStartFields(){const weekKey=activityDateKeys().weekKey;try{const plan=await weeklyPrizePlan(weekKey);return {weeklyAwardWeek:weekKey,weeklyAwards:plan.points};}catch(e){console.warn('Wochenbonus konnte nicht vorbereitet werden:',e);return {weeklyAwardWeek:weekKey,weeklyAwards:{}};}}
async function claimWeeklyAward(m,p,activity,roomCode,runId){if(!p?.name||!SOLO_NAMES.includes(p.name)||!m?.weeklyAwardWeek||!isTuesdayBerlin(Number(m.finishedAt)||Date.now()))return 0;const weekKey=String(m.weeklyAwardWeek),points=Number(m.weeklyAwards?.[p.name])||0;if(!points)return 0;try{return await weeklyBonusAlreadyRecorded(weekKey,p.name)?0:points;}catch(e){console.warn(`Wochenpunkte für ${p.name} konnten nicht geprüft werden:`,e);return 0;}}
function roster(){return rankByScore(players()).map(({row:p,place,tied})=>{const listening=room?.meta?.mode==='listening',points=Math.floor((Number(p.score)||0)/10),score=listening?`${points}/${LISTENING_TOTAL_POINTS} Punkte`:String(Number(p.score)||0),weekly=Number(room?.meta?.weeklyAwards?.[p.name])||0,award=room?.meta?.stage==='finished'?(listening?` · +${battleBonusPoints(place)} Battle-Punkte${tied?' (Gleichstand)':''}${weekly?` · +${weekly} Wochenbonus`:''}`:` · ${points} richtig · +${battleBonusPoints(place)} Battle-Punkte${tied?' (Gleichstand)':''}${weekly?` · +${weekly} Wochenbonus`:''}`):'';return `<div class="player row"><span>${place}. ${esc(p.name)}</span><span class="score">${score}${award}</span></div>`;}).join('')||'<p>Noch keine Spieler.</p>'; }
function roomQuestionAt(m,index){const b=Number(m.battle||1)-1;if(m.mode==='math-exam')return MATH_PROPORTIONAL_CLASSWORKS[0].questions[index];if(m.mode==='fractions')return FRACTION_MODULES[b]?.questions[index];if(m.mode==='reading')return READING_QUIZ[index];if(m.mode==='listening')return LISTENING_QUESTIONS[index];return (m.subject==='math'?MATH_BATTLES:BATTLES)[b]?.[index%30];}
function roomBattleResultTable(m){const total=roomQuestionCount(m),start=battleOffset(m),ranked=rankByScore(players());if(!ranked.length)return '';const rows=ranked.map(({row:p,place,tied})=>{let correct=0;for(let n=0;n<total;n++){const q=roomQuestionAt(m,start+n),answer=room?.answers?.[start+n]?.[p.uid];if(q&&answer&&(m.mode==='listening'?listeningIsCorrect(q,answer.choice):Number(answer.choice)===Number(q.correct)))correct++;}const errors=total-correct,weekly=Number(m.weeklyAwards?.[p.name])||0;return `<tr><td><strong>${place}.${tied?' · Gleichstand':''}</strong></td><td>${esc(p.name)}</td><td>${correct}/${total}</td><td>${errors}</td><td>${Number(p.score)||0}</td><td>+${battleBonusPoints(place)}</td><td>+${weekly}</td></tr>`;}).join('');return `<section class="card"><h3>🏆 Battle-Ergebnis</h3><div style="overflow-x:auto"><table style="width:100%;min-width:560px;border-collapse:collapse;text-align:left"><thead><tr><th>Platz</th><th>Kind</th><th>Richtig</th><th>Fehler</th><th>Punkte</th><th>Platzpunkte</th><th>Wochenbonus</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;}


function competitionActivity(m,kind='room'){
 if(m.subject==='english'&&(m.mode==='vocab'||!m.mode)&&Number(m.battle)>=1&&Number(m.battle)<=3)return null;
 if(kind==='writing'||m.kind==='writing')return {subject:'english',id:'writing',label:'Writing-Battle',max:WRITING_BATTLE.length};
 if(kind==='grammar'||(!m.kind&&m.station!==undefined)){const station=Number(m.station)||0;return {subject:'english',id:`grammar_station${station+1}`,label:`Grammatik · Station ${station+1}`,max:gbQuestions(station).length};}
 if(m.kind==='vocab-work'||m.kind==='vocab-work-station2')return m.kind==='vocab-work-station2'?{subject:'english',id:'vocab_work_station2',label:'Vokabelarbeit · Station 2',max:VOCAB_WORK_STATION2_BATTLE_QUESTIONS.length}:{subject:'english',id:'vocab_work_station1',label:'Vokabelarbeit · Station 1',max:VOCAB_WORK_BATTLE_QUESTIONS.length};
 if(m.subject==='math'){
  if(m.mode==='fractions'){const item=FRACTION_MODULES[Number(m.battle||1)-1];return item?{subject:'math',id:`fraction_${item.id}`,label:`Bruchrechnung · ${item.title}`,max:item.questions.length}:null;}
  if(m.mode==='math-exam')return {subject:'math',id:'proportional_exam',label:'Proportional-/Antiproportional-Klassenarbeit',max:roomQuestionCount(m)};
  const battle=Number(m.battle||1);return {subject:'math',id:`rational_${battle}`,label:RATIONAL_MATH_TITLES[battle-1]||`Rationale Zahlen · Battle ${battle}`,max:30};
 }
 if(m.mode==='listening')return {subject:'english',id:'listening',label:'Listening-Battle',max:LISTENING_TOTAL_POINTS};
 if(m.mode==='reading')return {subject:'english',id:'reading',label:'Reading-Battle',max:READING_QUIZ.length};
 const battle=Number(m.battle||1);return {subject:'english',id:`vocab_${battle}`,label:`Vokabel-Battle ${battle}`,max:30};
}
const savedCompetitionRuns=new Set();
async function saveCompetitionResults(m,playersList,activity,roomCode,runId){
 if(!adminLoggedIn||uid!==ADMIN_UID||!db||!activity||m.stage!=='finished')return;
 const runKey=`${roomCode}:${runId||m.createdAt||'run'}`;if(savedCompetitionRuns.has(runKey))return;savedCompetitionRuns.add(runKey);
 const ranked=rankByScore(playersList,p=>Number(p.score)||0),updatedAt=Number(m.finishedAt)||Date.now();
 const weekKey=activityDateKeys(updatedAt).weekKey;
 const safeRun=String(runId||m.createdAt||updatedAt).replace(/[^A-Za-z0-9_-]/g,'_').slice(0,80);
 const safeRoom=String(roomCode||'room').replace(/[^A-Za-z0-9_-]/g,'_').slice(0,30);
 const weekActivity=`week_${weekKey}_${activity.id}_${safeRoom}_${safeRun}`;
 try{
  for(const {row:p,place,tied} of ranked){
   if(!p.uid||!SOLO_NAMES.includes(p.name))continue;
   const weeklyBonusPoints=await claimWeeklyAward(m,p,activity,roomCode,runId);
   const publicResult={name:p.name,activity:weekActivity,originalActivity:activity.id,label:activity.label,correct:Math.min(activity.max,Math.max(0,Math.floor((Number(p.score)||0)/10))),maxCorrect:activity.max,bonusPoints:battleBonusPoints(place),weeklyBonusPoints,weeklyAwardWeek:String(m.weeklyAwardWeek||''),runId:String(runId||''),roomCode:String(roomCode||''),place,tied:!!tied,finished:true,updatedAt};
   // Store every completed run separately; legacy last-result records remain untouched.
   await runTransaction(ref(db,`battleRankings/${activity.subject}/${weekActivity}/${p.name}`),current=>current?.finished?current:publicResult);
  }
 }catch(e){savedCompetitionRuns.delete(runKey);msg('Battle-Ergebnis konnte nicht vollständig gespeichert werden: '+e.message,true);}
}
let savedEnglishSeriesRoom='';
async function saveEnglishSeriesResult(m=room?.meta||{}){
 const runId=String(m.runId||m.createdAt||code),runKey=`${code}:${runId}`;
 if(role!=='host'||uid!==ADMIN_UID||!db||!code||m.stage!=='finished'||!isEnglishSeriesRoom(m)||savedEnglishSeriesRoom===runKey)return;
 const roomCode=code,battle=Number(m.battle),ranked=rankByScore(players(),p=>Number(p.score)||0);
 savedEnglishSeriesRoom=runKey;
 try{
  for(const {row:p,place,tied} of ranked){
   if(!p.uid||!names.includes(p.name))continue;
   const progressRef=ref(db,`soloProgress/${p.uid}/${p.name}/battle${battle}`),now=Date.now();
   await runTransaction(progressRef,current=>{
    if(current?.seriesRoom===roomCode&&current?.seriesRunId===runId)return;
    const previous=current||{},correct=Math.min(30,Math.max(0,Math.floor((Number(p.score)||0)/10)));
    return {...previous,name:p.name,battle,seriesCorrect:correct,seriesTotal:30,seriesPoints:battleBonusPoints(place),seriesPlacement:place,seriesTied:tied,seriesRoom:roomCode,seriesRunId:runId,seriesUpdatedAt:now};
   });
  }
 }catch(e){savedEnglishSeriesRoom='';msg('Battle-Ergebnis gespeichert, aber Serienpunkte konnten nicht vollständig aktualisiert werden: '+e.message,true);}
}

function chooseBattle(defaultSubject='english'){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}const isMath=defaultSubject==='math';const subjectControl=isMath?'<input type="hidden" id="subject-choice" value="math">':`<label>Fach<select id="subject-choice"><option value="listening">Englisch · Listening</option><option value="reading">Englisch · Reading</option></select></label>`;app.innerHTML=card(`<h2>${isMath?'🔢 Mathe-Battle auswählen':'🎮 Battle auswählen'}</h2><p>${isMath?'Wähle eines der Mathe-Battles aus.':'Wähle Listening oder Reading und erstelle einen Raum.'}</p>${subjectControl}<label>${isMath?'Mathe-Battle':'Battle'}<select id="battle-choice"></select></label>${btn('Raum erstellen','createRoom')}`)+card(btn('Zurück','home','alt'));if(!isMath)document.querySelector('#subject-choice').value=defaultSubject==='english'?'listening':defaultSubject;updateBattleChoices();}
function vocabWorkBattleChoose(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}app.innerHTML=card(`<h2>📝 Vokabelarbeit-Battle</h2><p>Station 1 · Seite 1 + Seite 2 · ${VOCAB_WORK_BATTLE_QUESTIONS.length} Schreibaufgaben. Die Kinder tippen jede Lösung ein; du bewertest sie wie im Grammatik-Battle.</p><p class="muted">Zuerst wird ein Warteraum mit Raumcode erstellt. Die Kinder treten bei; anschließend startest du das Battle im Warteraum.</p>${btn('Warteraum & Raumcode erstellen','vocabWorkBattleCreate')}`)+card(btn('Zurück','home','alt'));}
function vocabWorkStation2BattleChoose(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}app.innerHTML=card(`<h2>🩹 Vokabelarbeit-Battle · Station 2</h2><p>Seiten 1 + 2 · ${VOCAB_WORK_STATION2_BATTLE_QUESTIONS.length} Aufgaben in Originalreihenfolge mit den sechs Bildern aus Aufgabe 1. Die Kinder schreiben alle Lösungen selbst.</p><p class="muted">Zuerst wird ein Warteraum mit Raumcode erstellt. Die Kinder treten bei; anschließend startest du das Battle im Warteraum.</p>${btn('Warteraum & Raumcode erstellen','vocabWorkStation2BattleCreate')}`)+card(btn('Zurück','home','alt'));}
function vocabWorkStartPending(title){status.textContent='';app.innerHTML=card(`<h2>⏳ ${esc(title)}</h2><p>Warteraum wird angelegt …</p>`);window.scrollTo({top:0,behavior:'smooth'});}
function vocabWorkStartError(error,chooseAction){const detail=String(error?.code||'')+' '+String(error?.message||error||'Unbekannter Fehler'),blocked=/PERMISSION_DENIED|permission.denied|permission denied/i.test(detail),message=blocked?'Firebase blockiert das Anlegen des Warteraums. Prüfe, ob die Realtime-Database-Regeln für grammarRooms veröffentlicht wurden und du als Schiedsrichter angemeldet bist.':`Der Warteraum konnte nicht erstellt werden: ${String(error?.message||error||'Unbekannter Fehler')}`;app.innerHTML=card(`<h2>⚠️ Warteraum konnte nicht erstellt werden</h2><p class="error">${esc(message)}</p><p class="muted">Technische Meldung: ${esc(detail)}</p>`)+card(btn('Zur Vokabelauswahl',chooseAction,'alt'));status.textContent='';window.scrollTo({top:0,behavior:'smooth'});}
async function vocabWorkCreateRoom(kind,title,chooseAction,station=0){
 const pendingKey=kind==='grammar'?(station===0?'grammar-station-1':'grammar-station-2'):kind;
 if(!authStateReady){pendingBattleStart=pendingKey;waitForBattleAuth(pendingKey);return;}
 if(!adminLoggedIn||uid!==ADMIN_UID){pendingBattleStart=pendingKey;loginForm();return;}
 if(refereeRoomCreating){msg('Warteraum wird bereits erstellt. Bitte kurz warten.');return;}
 refereeRoomCreating=true;
 vocabWorkStartPending(title);
 const roomCode=String(Math.floor(100000+Math.random()*900000));
 const meta={hostUid:uid,index:0,stage:'lobby',deadline:0,createdAt:Date.now(),...(kind==='grammar'?{station}:{kind})};
 try{
  if(!db)throw new Error('Firebase-Datenbank nicht verbunden');
  vocabWorkStartPending(title+' · Anmeldung wird bestätigt');
  await Promise.race([refreshRefereeSession(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Schiedsrichter-Anmeldung konnte innerhalb von 8 Sekunden nicht bestätigt werden.')),8000))]);
  vocabWorkStartPending(title+' · Firebase-Raum wird gespeichert');
  await Promise.race([set(ref(db,`grammarRooms/${roomCode}/meta`),meta),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Firebase antwortet seit 12 Sekunden nicht.')),12000))]);
  vocabWorkStartPending(title+' · Raum gespeichert, Anzeige wird geöffnet');
   // The successful Firebase write confirms creation; a second read may hang under restrictive rules.
  gbStop();gbCode=roomCode;gbRole='host';gbSlot='';gbChooseAction=chooseAction||pendingKey;
  gbRoom={meta,slots:{}};gbRoomReady=true;gbRoomListenError=false;
  status.textContent='';
  // Keep the confirmed room code visible even if the rich lobby renderer fails.
  app.innerHTML=card('<h2>✅ Warteraum erstellt</h2><p>Raumcode</p><div class="big">'+esc(gbCode)+'</div><p>Die Kinder können mit diesem Code beitreten.</p>')+card(btn('Zur Startseite','home','alt'));
  try{gbRender();}catch(renderError){console.error('Warteraum-Anzeige fehlgeschlagen',renderError);app.innerHTML=card('<h2>Warteraum</h2><p>Raumcode</p><div class="big">'+esc(gbCode)+'</div><p>Spieler: warten auf Beitritt</p>'+btn('▶️ Battle starten','gbStart'))+card(btn('Zur Startseite','home','alt'));status.innerHTML='<p class="error">Anzeigeproblem: '+esc(renderError?.message||String(renderError))+'</p>';}
  try{gbListen();}catch(listenError){console.error('Warteraum-Liveverbindung fehlgeschlagen',listenError);status.innerHTML='<p class="error">Liveverbindung: '+esc(listenError?.message||String(listenError))+'</p>';}

 }catch(e){console.error('Raumerstellung fehlgeschlagen',e);vocabWorkStartError(e,chooseAction||'home');}
 finally{refereeRoomCreating=false;}
}
function vocabWorkHomeStart(){if(!authStateReady){waitForBattleAuth('vocab-work');return;}if(!adminLoggedIn||uid!==ADMIN_UID){pendingBattleStart='vocab-work';loginForm();return;}pendingBattleStart='';void vocabWorkBattleCreate();}
function vocabWorkStation2HomeStart(){if(!authStateReady){waitForBattleAuth('vocab-work-station2');return;}if(!adminLoggedIn||uid!==ADMIN_UID){pendingBattleStart='vocab-work-station2';loginForm();return;}pendingBattleStart='';void vocabWorkStation2BattleCreate();}
function grammarBattleHomeStart(station){const action=station===0?'grammar-station-1':'grammar-station-2';if(!authStateReady){waitForBattleAuth(action);return;}if(!adminLoggedIn||uid!==ADMIN_UID){pendingBattleStart=action;loginForm();return;}pendingBattleStart='';void gbCreate(station);}
async function vocabWorkBattleCreate(){return vocabWorkCreateRoom('vocab-work','Vokabelarbeit · Station 1','vocabWorkBattleChoose');}
async function vocabWorkStation2BattleCreate(){return vocabWorkCreateRoom('vocab-work-station2','Vokabelarbeit · Station 2','vocabWorkStation2BattleChoose');}
function fractionBattleChoose(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}app.innerHTML=card('<h2>➗ Bruchrechnung-Battle</h2><p>Wähle das Thema für die gemeinsame Runde. Die Kinder treten anschließend mit dem Spielcode bei.</p><label>Thema<select id="fraction-battle-choice">'+FRACTION_MODULES.map((m,i)=>'<option value="'+(i+1)+'">'+esc(m.title)+' · '+m.questions.length+' Fragen</option>').join('')+'</select></label>'+btn('Raum erstellen','fractionBattleCreate'))+card(btn('Zurück','home','alt'));}
async function fractionBattleCreate(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}const battle=Number(document.querySelector('#fraction-battle-choice')?.value||1);if(!FRACTION_MODULES[battle-1]){msg('Bitte ein Thema auswählen.',true);return;}if(!uid){msg('Verbindung wird hergestellt. Bitte kurz warten.',true);return;}code=String(Math.floor(100000+Math.random()*900000));role='host';slot='';try{await set(ref(db,'rooms/'+code+'/meta'),{hostUid:uid,stage:'lobby',subject:'math',mode:'fractions',battle,index:0,createdAt:Date.now()});listen();}catch(e){msg('Bruchrechnung-Raum konnte nicht erstellt werden: '+e.message,true);}}
function mathExamChoose(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}app.innerHTML=card('<h2>📝 Proportional / Antiproportional · Klassenarbeit 1</h2><p>15 Aufgaben · 30 Punkte · Die Kinder treten mit dem Raumcode bei.</p>'+btn('Raum erstellen','mathExamCreate'))+card(btn('Zurück','home','alt'));}
async function mathExamCreate(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}if(!uid){msg('Verbindung wird hergestellt. Bitte kurz warten.',true);return;}code=String(Math.floor(100000+Math.random()*900000));role='host';slot='';try{await set(ref(db,'rooms/'+code+'/meta'),{hostUid:uid,stage:'lobby',subject:'math',mode:'math-exam',battle:1,index:0,createdAt:Date.now()});listen();}catch(e){msg('Mathe-Klassenarbeit-Raum konnte nicht erstellt werden: '+e.message,true);}}
function listeningBattleChoose(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}app.innerHTML=card(`<h2>🎧 Listening-Battle</h2><p>Activity weekend in Cardiff · ${LISTENING_QUESTIONS.length} Fragen. Die Kinder hören die Aufnahme und beantworten die Fragen gleichzeitig. Der Schiedsrichter startet das Battle.</p>${btn('Raum erstellen','listeningBattleCreate')}`)+card(btn('Zurück','home','alt'));}
async function listeningBattleCreate(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}if(!uid){msg('Verbindung wird hergestellt. Bitte kurz warten.',true);return;}code=String(Math.floor(100000+Math.random()*900000));role='host';slot='';try{await set(ref(db,`rooms/${code}/meta`),{hostUid:uid,stage:'lobby',subject:'english',mode:'listening',battle:1,index:0,createdAt:Date.now()});listen();}catch(e){msg('Listening-Raum konnte nicht erstellt werden: '+e.message,true);}}
function readingBattleChoose(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}app.innerHTML=card(`<h2>📖 Reading-Battle · A trip to Cardiff Castle</h2><p>${READING_QUIZ.length} Fragen · Überschriften zuordnen sowie „Right, wrong or not in the text?“ Die Spieler sehen den Lesetext und die Bilder während des Battles. Der Schiedsrichter startet den gemeinsamen Raum.</p>${btn('Reading-Raum erstellen','readingBattleCreate')}`)+card(btn('Zurück','home','alt'));}
async function readingBattleCreate(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}if(!uid){msg('Verbindung wird hergestellt. Bitte kurz warten.',true);return;}code=String(Math.floor(100000+Math.random()*900000));role='host';slot='';readingBattleLanguage='en';try{await set(ref(db,`rooms/${code}/meta`),{hostUid:uid,stage:'lobby',subject:'english',mode:'reading',battle:1,index:0,createdAt:Date.now()});listen();}catch(e){msg('Reading-Raum konnte nicht erstellt werden: '+e.message,true);}}
function readingParagraphs(text){return String(text||'').split(/\n\s*\n/).filter(Boolean).map(paragraph=>`<p style="white-space:pre-line">${esc(paragraph)}</p>`).join('');}
function readingIntroCard(){const text=readingBattleLanguage==='de'?READING_TEXT_DE:READING_TEXT_EN;return `<h3>📖 A trip to Cardiff Castle · Lesetext</h3><div class="buttons">${btn('🇬🇧 English','readingBattleEn',readingBattleLanguage==='en'?'':'alt')}${btn('🇩🇪 Deutsch','readingBattleDe',readingBattleLanguage==='de'?'':'alt')}</div>${READING_ILLUSTRATION}<div style="line-height:1.7">${readingParagraphs(text)}</div>`;}
function readingTasksHtml(){return `<section class="player"><h3>✍️ Schreibaufgaben zum Text</h3><p class="muted">Diese Aufgaben dienen der Vertiefung und zählen nicht zu den Battle-Punkten.</p>${READING_TEXT_TASKS.map((task,index)=>`<details><summary>${index+1}. ${esc(task.q)}</summary><p style="white-space:pre-wrap"><strong>Musterlösung:</strong> ${esc(task.sample)}</p></details>`).join('')}</section>`;}
function countdown(){const m=room?.meta||{};if(m.stage!=='question'&&m.stage!=='reveal')return '';const remaining=Math.max(0,Math.ceil((Number(m.deadline||0)-Date.now())/1000));return m.stage==='question'?`⏱️ Noch ${remaining} Sekunden`:`⏳ Weiter in ${remaining} Sekunden`;}
function render(){if(!room)return;const oldAudio=document.querySelector('#listening-room-audio'),oldAudioTime=oldAudio?.currentTime||0,wasPlaying=!!oldAudio&&!oldAudio.paused;const m=room.meta||{},q=current(),stage=m.stage||'lobby',questionNumber=m.mode==='reading'?Number(m.index||0)+1:Number(m.index||0)%30+1;const stageKey=`${m.battle}:${m.index}:${stage}`;if(stage==='finished'){void saveEnglishSeriesResult(m);void saveCompetitionResults(m,players(),competitionActivity(m),code,m.runId);}let s=card(`<p class="muted">Raumcode</p><div class="big">${esc(code)}</div><p>${esc(roomTitle(m))} · ${stage==='lobby'?'Warteraum':stage==='question'?`Frage ${questionNumber} von ${roomQuestionCount(m)}`:stage==='reveal'?'Auswertung':'Battle beendet'}</p>${roster()}`);if(stage==='finished')s+=roomBattleResultTable(m);if(m.mode==='reading'&&(stage==='lobby'||stage==='question'))s+=card(readingIntroCard());if(m.mode==='listening')s+=card(`<h3>🎧 Listening-Audio</h3><audio id="listening-room-audio" controls preload="none" style="width:100%"><source src="./rl3_track3.mp3" type="audio/mpeg">Audio kann in diesem Browser nicht abgespielt werden.</audio><p class="muted">Hört euch die Aufnahme an. Danach startet der Schiedsrichter das Battle.</p>`);
if(role==='host'){
 if(stage==='lobby')s+=card(`<h2>Schiedsrichter</h2><p>${esc(roomTitle(m))} starten – ${roomQuestionCount(m)} Fragen mit je ${questionDurationSeconds(m)} Sekunden. Danach erscheint die Rangliste.</p>${btn('▶️ Battle starten','start')}`);
 if(stage==='question'){const a=room.answers?.[m.index]||{};s+=card(`<h2>${m.mode==='listening'?`🎧 Listening · Aufgabe ${q.task}`:`Frage ${questionNumber} von ${roomQuestionCount(m)}`}</h2>${m.mode==='listening'?'<audio controls preload="none" style="width:100%"><source src="./rl3_track3.mp3" type="audio/mpeg"></audio>':''}${m.mode==='reading'?`<p class="muted">${q?.type==='heading'?'Exercise 1 · Match the headings':'Exercise 2 · Right, wrong or not in the text?'}</p>`:''}${m.mode==='listening'?listeningTaskImage(q.task):''}<p>${m.mode==='listening'?esc(q?.instruction||''):""}</p><p>${esc(q?.q||'')}</p>${m.mode==='listening'?listeningControls(q,'host',true):''}<h2 id="countdown">${countdown()}</h2><p>Antworten: ${Object.keys(a).length} von ${players().length}</p><p class="muted">Automatische Auswertung nach ${questionDurationSeconds(m)} Sekunden</p>`);}
 if(stage==='reveal')s+=card(`<h2>Richtige Antwort</h2><p class="good">${m.mode==='listening'?esc(q?.answerText||''):esc(q?.options[q.correct]??'')}</p><h2 id="countdown">${countdown()}</h2>`);
 if(stage==='finished')s+=card(`<h2>🏆 ${esc(roomTitle(m))} beendet!</h2><p>Rangliste nach ${roomQuestionCount(m)} Fragen:</p>${roster()}${m.mode==='reading'?readingTasksHtml():''}${btn('🔄 Neues Spiel','reset')}`);
 s+=card(btn('Zur Startseite','home','alt'));
}else{
 const myAnswer=room.answers?.[m.index]?.[uid];
 if(stage==='lobby')s+=card('<h2>Warteraum</h2><p>Warte, bis der Schiedsrichter das Battle startet.</p>');
 if(stage==='question'&&q){const answered=myAnswer!==undefined;s+=card(m.mode==='listening'?`<h2>🎧 Listening · Aufgabe ${q.task}</h2>${listeningTaskImage(q.task)}<p class="muted">${esc(q.instruction||'')}</p><p>${esc(q.q)}</p>${listeningControls(q,'battle',answered||Date.now()>=Number(m.deadline||0))}${answered?'<p>Antwort abgegeben. Warte auf die Auswertung.</p>':'<button data-listening-submit="battle">Antwort abgeben</button>'}<h2 id="countdown">${countdown()}</h2>`:`${m.mode==='reading'?`<p class="muted">${q.type==='heading'?'Exercise 1 · Match the headings':'Exercise 2 · Right, wrong or not in the text?'}</p>`:''}<h2>${esc(q.q)}</h2><h2 id="countdown">${countdown()}</h2><div class="answers">${q.options.map((o,i)=>`<button ${answered||Date.now()>=Number(m.deadline||0)?'disabled':''} data-answer="${i}" class="${answered&&Number(myAnswer.choice)===i?'picked':''}">${esc(o)}</button>`).join('')}</div><p class="muted">${answered?'Antwort abgegeben. Warte auf die Auswertung.':'Wähle eine Antwort innerhalb von '+questionDurationSeconds(m)+' Sekunden.'}</p>`);}
 if(stage==='reveal')s+=card(`<h2>Auflösung</h2><p>Richtig: <strong class="good">${m.mode==='listening'?esc(q?.answerText||''):esc(q?.options[q.correct]??'')}</strong></p><h2 id="countdown">${countdown()}</h2>`);
 if(stage==='finished')s+=card(`<h2>🏆 ${esc(roomTitle(m))} geschafft!</h2><p>Die Rangliste steht oben.</p>${m.mode==='reading'?readingTasksHtml():''}`);
 s+=card(btn('Zur Startseite','home','alt'));
}
app.innerHTML=s;if(m.mode==='listening'&&oldAudio){const nextAudio=document.querySelector('#listening-room-audio');if(nextAudio){nextAudio.currentTime=oldAudioTime;if(wasPlaying)nextAudio.play().catch(()=>{});}}
if(stageKey!==previousStageKey){previousStageKey=stageKey;lastClockText='';}
if(stage==='question'||stage==='reveal'){if(clock===null)clock=setInterval(tick,250);tick();}else stopClock();}
function tick(){if(!room)return;const m=room.meta||{},stage=m.stage;if(stage!=='question'&&stage!=='reveal'){stopClock();return;}const text=countdown();if(text!==lastClockText){const el=document.querySelector('#countdown');if(el)el.textContent=text;lastClockText=text;}if(stage==='question'&&Date.now()>=Number(m.deadline||0)){document.querySelectorAll('[data-answer]').forEach(el=>el.disabled=true);}if(role!=='host'||busy||!m.deadline||Date.now()<Number(m.deadline))return;if(stage==='question')void automaticReveal();else if(stage==='reveal')void automaticNext();}
async function makeRoom(){if(!adminLoggedIn||uid!==ADMIN_UID){msg('Bitte als Schiedsrichter anmelden.',true);return;}const choice=document.querySelector('#subject-choice')?.value||'english';const subject=choice==='math'?'math':'english',mode=choice==='reading'?'reading':choice==='listening'?'listening':'vocab';const battle=Number(document.querySelector('#battle-choice')?.value||1);if(!uid){msg('Verbindung wird hergestellt. Bitte kurz warten.',true);return;}code=String(Math.floor(100000+Math.random()*900000));role='host';slot='';try{await set(ref(db,`rooms/${code}/meta`),{hostUid:uid,stage:'lobby',subject,mode,battle,index:battleOffset({mode,battle}),createdAt:Date.now()});listen();}catch(e){msg('Raum konnte nicht erstellt werden: '+e.message,true);}}
function joinForm(){app.innerHTML=card(`<h2>Spiel beitreten</h2><label>Raumcode<input id="roomcode" inputmode="numeric" maxlength="6" placeholder="6-stelliger Code"></label><label>Dein Name<select id="playername">${names.map(n=>`<option>${n}</option>`).join('')}</select></label>${btn('Beitreten','enter')}`)+card(btn('Zurück','home','alt'));}
async function enter(){const c=document.querySelector('#roomcode').value.trim(),name=document.querySelector('#playername').value;if(!uid){msg('Anmeldung läuft. Bitte kurz warten.',true);return;}if(!/^\d{6}$/.test(c)){msg('Bitte sechsstelligen Code eingeben.',true);return;}try{let snap=await get(ref(db,`rooms/${c}`));if(snap.exists()){const r=snap.val();let s=Object.keys(r.slots||{}).find(k=>r.slots[k]?.name===name&&r.slots[k]?.uid===uid);if(!s){if(r.meta?.stage!=='lobby'){msg('Das Battle läuft bereits. Bitte einen neuen Raum im Warteraum öffnen.',true);return;}s=String(names.indexOf(name)+1);if(r.slots?.[s]){msg('Dieser Name ist schon vergeben. Bitte anderen Namen wählen.',true);return;}await set(ref(db,`rooms/${c}/slots/${s}`),{name,uid,score:0});}code=c;role='player';slot=s;listen();return;}snap=await get(ref(db,`grammarRooms/${c}`));if(snap.exists()){const r=snap.val(),meta=r.meta||{};let s=Object.keys(r.slots||{}).find(k=>r.slots[k]?.name===name&&r.slots[k]?.uid===uid);if(!s){if(meta.stage!=='lobby'){msg('Das Battle läuft bereits. Bitte den nächsten Raum abwarten.',true);return;}s=String(names.indexOf(name)+1);if(r.slots?.[s]){msg('Dieser Name ist schon vergeben. Bitte anderen Namen wählen.',true);return;}await set(ref(db,`grammarRooms/${c}/slots/${s}`),{name,uid,score:0});}if(meta.kind==='writing'){wbCode=c;wbRole='player';wbSlot=s;wbListen();return;}if(meta.kind==='vocab-work'||meta.kind==='vocab-work-station2'||Number.isInteger(Number(meta.station))){gbCode=c;gbRole='player';gbSlot=s;gbListen();return;}}msg('Raumcode nicht gefunden. Prüfe die sechs Ziffern.',true);}catch(e){msg('Beitritt fehlgeschlagen: '+e.message,true);}}
async function saveListeningBattleProgress(player,index,correct,runId){if(!player?.uid||!player?.name)return;const progressRef=ref(db,`soloProgress/${player.uid}/${player.name}/listeningUnit2`);try{await runTransaction(progressRef,current=>{const next=current?.runId===runId?{...current}:{runId,done:0,score:0,mistakes:{},processed:{}};next.processed=next.processed||{};const key=String(index);if(next.processed[key])return next;next.processed[key]=true;const mistakes={...(next.mistakes||{})};if(!correct)mistakes[index]=(Number(mistakes[index])||0)+1;next.done=Math.min(LISTENING_QUESTIONS.length,Object.keys(next.processed).length);next.score=(Number(next.score)||0)+(correct?10*(LISTENING_QUESTIONS[index]?.points||1):0);next.total=LISTENING_TOTAL_POINTS;next.totalQuestions=LISTENING_QUESTIONS.length;next.finished=next.done>=LISTENING_QUESTIONS.length;next.mistakes=mistakes;next.updatedAt=Date.now();next.timestamp=next.updatedAt;return next;});}catch(e){if(!listeningSyncWarned){listeningSyncWarned=true;msg('Battle läuft weiter; Listening konnte nicht in der Live-Übersicht gespeichert werden: '+e.message,true);}}}
async function automaticReveal(){if(busy||role!=='host'||!room||room.meta?.hostUid!==uid||room.meta.stage!=='question')return;busy=true;const battle=room.meta.battle,index=Number(room.meta.index),mode=room.meta.mode;try{const q=current();if(!q)throw new Error('Frage nicht gefunden');const ans=room.answers?.[index]||{},roomPath=`rooms/${code}`;for(const p of players()){const correct=mode==='listening'?listeningIsCorrect(q,ans[p.uid]?.choice):Number(ans[p.uid]?.choice)===q.correct;const points=mode==='listening'?q.points*10:10;await awardRoomPointsOnce(roomPath,p.id,index,correct?points:0);if(mode==='listening')await saveListeningBattleProgress(p,index,correct,room.meta.runId||`${code}-${room.meta.createdAt||0}`);}if(room?.meta?.battle===battle&&room?.meta?.index===index&&room?.meta?.stage==='question')await update(ref(db,`rooms/${code}/meta`),{stage:'reveal',deadline:Date.now()+REVEAL_MS});}catch(e){msg('Automatische Auswertung fehlgeschlagen: '+e.message,true);}finally{busy=false;}}
async function automaticNext(){if(busy||role!=='host'||!room||room.meta?.hostUid!==uid||room.meta.stage!=='reveal')return;busy=true;const m={...room.meta};try{if(Number(m.index)%30>=roomQuestionCount(m)-1)await update(ref(db,`rooms/${code}/meta`),{stage:'finished',deadline:0});else {const nextIndex=Number(m.index)+1;await update(ref(db,`rooms/${code}/meta`),{stage:'question',index:nextIndex,battle:Number(m.battle),deadline:Date.now()+questionDurationMs(m)});}}catch(e){msg('Nächste Frage konnte nicht gestartet werden: '+e.message,true);}finally{busy=false;}}
async function hostAction(a){if(!adminLoggedIn||uid!==ADMIN_UID){msg('Nur der angemeldete Schiedsrichter darf das.',true);return;}if(role!=='host'||!room||room.meta?.hostUid!==uid){msg('Nur der Schiedsrichter darf das.',true);return;}const m=room.meta;try{if(a==='start'){if(players().length<1){msg('Mindestens ein Spieler muss beitreten.',true);return;}const runId=`battle-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,weeklyFields=await weeklyAwardStartFields();await update(ref(db,`rooms/${code}/meta`),{...weeklyFields,stage:'question',index:battleOffset(m),deadline:Date.now()+questionDurationMs(m),runId});}if(a==='reset'){await remove(ref(db,`rooms/${code}/answers`));for(const p of players())await update(ref(db,`rooms/${code}/slots/${p.id}`),{score:0,awarded:{}});await update(ref(db,`rooms/${code}/meta`),{stage:'lobby',battle:Number(m.battle),index:battleOffset(m),deadline:0,weeklyAwardWeek:null,weeklyAwards:null});}}catch(e){msg('Aktion fehlgeschlagen: '+e.message,true);}}
async function answer(i){if(role!=='player'||room?.meta?.stage!=='question'||!uid)return;const n=room.meta.index;if(Date.now()>=Number(room.meta.deadline||0)){msg('Die Antwortzeit ist abgelaufen.',true);return;}if(room.answers?.[n]?.[uid]!==undefined)return;try{await set(ref(db,`rooms/${code}/answers/${n}/${uid}`),{choice:i,at:Date.now()});}catch(e){msg('Antwort konnte nicht gespeichert werden: '+e.message,true);}}

// Solo: 30 reguläre Fragen, danach falsch beantwortete Wörter wiederholen.
// Wiederholungen geben keine zusätzlichen Punkte; alle Zustände bleiben lokal gespeichert.
function cleanMistakes(v){const out={};if(!v||typeof v!=='object')return out;for(const [k,n] of Object.entries(v)){const i=Number(k);if(Number.isInteger(i)&&i>=0&&i<30&&Number.isFinite(Number(n))&&Number(n)>0)out[i]=Math.min(9999,Math.floor(Number(n)));}return out;}
function mistakeRows(b,m){return Object.entries(cleanMistakes(m)).map(([idx,count])=>{const q=BATTLES[b]?.[Number(idx)];if(!q)return null;return {word:q.word||q.q,translation:q.options[q.correct],count,idx:Number(idx)};}).filter(Boolean).sort((a,b)=>b.count-a.count||a.word.localeCompare(b.word,'de'));}
function soloKey(b){return `${key}_${soloName}_battle_${b+1}`;}
function soloSave(){if(!solo)return;localStorage.setItem(soloKey(solo.battle),JSON.stringify(solo));touchLearningActivity(soloName,`english_vocab_battle${solo.battle+1}`);void syncSolo();}
function soloSaved(b){try{const s=JSON.parse(localStorage.getItem(soloKey(b))||'null');if(!s||s.battle!==b||!Number.isInteger(s.index)||s.index<0||s.index>30||!Number.isFinite(s.score))return null;
 // Alte Speicherstände vor Einführung des Wiederholungsmodus bleiben kompatibel.
 s.wrong=Array.isArray(s.wrong)?s.wrong.filter(n=>Number.isInteger(n)&&n>=0&&n<30):[];
 s.mistakes=cleanMistakes(s.mistakes);s.review=!!s.review;s.reviewPos=Number.isInteger(s.reviewPos)&&s.reviewPos>=0?s.reviewPos:0;
 if(s.reviewPos>=s.wrong.length)s.reviewPos=0;
 return s;
}catch{return null;}}
async function syncSolo(){if(!uid||!db||!solo||!soloName)return;try{await update(ref(db,`soloProgress/${uid}/${soloName}/battle${solo.battle+1}`),{name:soloName,battle:solo.battle+1,done:solo.index,correct:Math.floor(solo.score/10),score:solo.score,finished:!!solo.finished,mistakes:cleanMistakes(solo.mistakes),updatedAt:Date.now()});}catch(e){msg('Online-Speicherung noch nicht möglich: '+e.message,true);}}
function soloChooseName(){stopSoloHeartbeat();app.innerHTML=card(`<h2>📚 Wer lernt gerade?</h2><p>Wähle deinen Namen, damit der Schiedsrichter deinen Lernfortschritt sehen kann.</p><div class="buttons">${SOLO_NAMES.map((n,i)=>btn(esc(n),`soloName${i}`)).join('')}</div>`)+card(btn('Zurück','home','alt'));}
function soloSetName(i){soloName=SOLO_NAMES[i];localStorage.setItem('vb2solo_name',soloName);soloHome();}
function soloHome(){stopSoloHeartbeat();if(!soloName){soloChooseName();return;}solo=null;const listening=listenLoad(),listenDone=listening?.index||0;app.innerHTML=card(`<h2>📚 ${esc(soloName)} · Englisch lernen</h2><p>Falsche Antworten werden wiederholt. Dein Lernstand wird online und auf diesem Handy gespeichert.</p><h3>🎧 Listening</h3><div class="player"><strong>Activity weekend in Cardiff</strong><p>${listenDone} von ${LISTENING_QUESTIONS.length} Aufgaben · ${((Number(listening?.score)||0)/10)}/${LISTENING_TOTAL_POINTS} Punkte${listening?.finished?' · abgeschlossen':''}</p><div class="buttons">${btn(listening?'Neu beginnen':'Starten','listenStart')}${listening&&!listening.finished?btn('Fortsetzen','listenResume','alt'):''}</div></div><h3>📖 Reading</h3><div class="player"><strong>A trip to Cardiff Castle</strong><p>${readingLoad()?.complete?'abgeschlossen':'Text lesen, verstehen und Aufgaben bearbeiten'}</p>${btn('Reading lernen','readingMenu')}</div><h3>✍️ Writing</h3><div class="player"><strong>Unit 2 · Sports, e-mail und article</strong><p>${WRITING_TASKS.filter(t=>writingLoad().complete?.[t.id]).length} von ${WRITING_TASKS.length} Aufgaben selbst geprüft</p>${btn('Writing lernen','writingMenu')}</div>${btn('Anderen Namen wählen','soloChangeName','alt')}`)+card(btn('Zurück','home','alt'));}
function soloStart(b){const previous=soloSaved(b);solo={battle:b,index:0,score:0,finished:false,wrong:[],review:false,reviewPos:0,mistakes:cleanMistakes(previous?.mistakes)};void recordLearningActivity(soloName,`english_vocab_battle${b+1}`);soloSave();soloQuestion();}
function soloResume(b){solo=soloSaved(b);if(!solo){soloStart(b);return;}void recordLearningActivity(soloName,`english_vocab_battle${b+1}`);void syncSolo();if(solo.finished)soloFinished();else soloQuestion();}
function soloQuestion(){if(!solo)return;startSoloHeartbeat();const b=solo.battle;
 if(!solo.review&&solo.index>=30){if(solo.wrong.length){solo.review=true;solo.reviewPos=0;soloSave();}else{soloFinished();return;}}
 if(solo.review&&!solo.wrong.length){soloFinished();return;}
 const i=solo.review?solo.wrong[solo.reviewPos]:solo.index,q=BATTLES[b]?.[i];
 if(!q){msg('Frage konnte nicht geladen werden.',true);return;}
 const title=solo.review?`🔁 Wiederholung · ${solo.wrong.length} Wörter offen`:`Frage ${solo.index+1}/30`;
 app.innerHTML=card(`<h2>${esc(soloName)} · Vokabeln ${b+1}</h2><p>${title} · ${solo.score} Punkte</p><div class="bar"><div class="fill" style="width:${solo.index/30*100}%"></div></div><h2>${esc(q.q)}</h2><div class="answers">${q.options.map((o,j)=>`<button data-soloanswer="${j}">${esc(o)}</button>`).join('')}</div>`)+card(btn('Zur Vokabelauswahl','solo','alt'));
}
function soloAnswer(i){if(!solo||solo.finished)return;const reviewing=solo.review;const questionIndex=reviewing?solo.wrong[solo.reviewPos]:solo.index;
 const q=BATTLES[solo.battle]?.[questionIndex];if(!q||!Number.isInteger(i)||i<0||i>=q.options.length)return;
 // Sofort deaktivieren, damit Doppeltippen keine Fragen überspringt.
 document.querySelectorAll('[data-soloanswer]').forEach(el=>el.disabled=true);
 const ok=i===q.correct;
 if(!ok){solo.mistakes=cleanMistakes(solo.mistakes);solo.mistakes[questionIndex]=(solo.mistakes[questionIndex]||0)+1;}
 if(reviewing){if(ok){solo.wrong.splice(solo.reviewPos,1);if(solo.reviewPos>=solo.wrong.length)solo.reviewPos=0;}
 else if(solo.wrong.length>1)solo.reviewPos=(solo.reviewPos+1)%solo.wrong.length;
 }else{if(ok)solo.score+=10;else if(!solo.wrong.includes(questionIndex))solo.wrong.push(questionIndex);solo.index++;}
 soloSave();
 const remaining=solo.wrong.length;
 app.innerHTML=card(`<h2>${ok?'✅ Richtig!':'❌ Leider falsch'}</h2><p>Richtige Antwort: <strong>${esc(q.answerText)}</strong></p><p>Deine Punkte: ${solo.score} von 300</p>${reviewing?`<p>🔁 Noch ${remaining} ${remaining===1?'Wort':'Wörter'} zum Üben.</p>`:''}${btn('Weiter ➜','soloNext')}`);
}
function soloNext(){if(!solo)return;soloQuestion();}
function soloFinished(){if(!solo)return;stopSoloHeartbeat();solo.finished=true;solo.index=30;solo.wrong=[];solo.review=false;solo.reviewPos=0;soloSave();app.innerHTML=card(`<h2>🏆 Vokabeln ${solo.battle+1} abgeschlossen!</h2><p>Alle Wörter wurden richtig geübt.</p><p class="score">${solo.score} von 300 Punkten</p>${btn('Vokabeln erneut lernen',`soloStart${solo.battle}`)}`)+card(btn('Andere Vokabeln auswählen','solo','alt'));}

let listeningRun=null,listeningSyncWarned=false;
const readingKey=()=>`vb2reading_${soloName}_cardiff`;
function readingLoad(){try{return JSON.parse(localStorage.getItem(readingKey())||'null');}catch{return null;}}
function readingSave(){if(readingRun){localStorage.setItem(readingKey(),JSON.stringify(readingRun));void syncReadingProgress();}}
async function syncReadingProgress(){if(!db||!uid||!soloName||!readingRun)return;const now=Date.now();try{await set(ref(db,`soloProgress/${uid}/${soloName}/readingCardiff`),{done:Math.min(READING_QUIZ.length,Number(readingRun.index)||0),total:READING_QUIZ.length,score:Number(readingRun.score)||0,writingDone:Math.min(READING_TEXT_TASKS.length,Number(readingRun.textIndex)||0),writingTotal:READING_TEXT_TASKS.length,finished:!!readingRun.complete,updatedAt:now,timestamp:now});readingSyncWarned=false;}catch(e){if(!readingSyncWarned){readingSyncWarned=true;msg('Reading bleibt auf diesem Gerät gespeichert; die Live-Übersicht konnte nicht aktualisiert werden: '+e.message,true);}}}
function readingMenu(){if(!soloName){soloChooseName();return;}readingRun=null;const saved=readingLoad();app.innerHTML=card(`<h2>📖 Reading · A trip to Cardiff Castle</h2><p>Lies den Text auf Englisch und Deutsch. Danach kommen dieselben Aufgaben wie auf dem Arbeitsblatt: Überschriften zuordnen, Aussagen ankreuzen und zum Schluss schreiben.</p><p>${saved?.complete?'Zuletzt abgeschlossen · ':''}${saved?`${saved.score||0} von ${READING_QUIZ.length*10} Punkten`:'Noch nicht begonnen'}</p>${btn('Lesen und üben','readingIntro')}`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));}
function readingIntro(){readingLanguage='en';readingIntroRender();}
function readingIntroRender(){const text=readingLanguage==='de'?READING_TEXT_DE:READING_TEXT_EN;app.innerHTML=card(`<h2>📖 A trip to Cardiff Castle</h2><p>Lies den Text einmal auf Englisch und einmal auf Deutsch.</p><div class="buttons">${btn('🇬🇧 English','readingLangEn',readingLanguage==='en'?'':'alt')}${btn('🇩🇪 Deutsch','readingLangDe',readingLanguage==='de'?'':'alt')}</div>${READING_ILLUSTRATION}<div style="line-height:1.7">${readingParagraphs(text)}</div>${btn('Weiter zu den Aufgaben','readingStart')}`)+card(btn('Zur Reading-Auswahl','readingMenu','alt'));}
function readingStart(){readingRun={index:0,score:0,textIndex:0,textAnswers:[],complete:false,checked:false};void recordLearningActivity(soloName,'english_reading');readingSave();readingQuestion();}
function readingQuestion(){if(!readingRun)return;if(readingRun.index>=READING_QUIZ.length){readingTextTask();return;}const q=READING_QUIZ[readingRun.index],heading=q.type==='heading',num=readingRun.index+1,taskLabel=heading?'Aufgabe 1 · Match the headings':'Aufgabe 2 · Right, wrong or not in the text?';app.innerHTML=card(`<h2>📖 ${esc(soloName)} · Reading</h2><p>${taskLabel} · ${num} von ${READING_QUIZ.length} · ${readingRun.score} Punkte</p><h3>${esc(q.q)}</h3><p class="muted">${heading?'Ordne die Überschrift dem passenden Absatz zu. Ein Vorschlag bleibt übrig.':'Kreuze an: right, wrong oder not in the text.'}</p><div class="answers">${q.options.map((o,i)=>`<button data-readinganswer="${i}">${esc(o)}</button>`).join('')}</div>`)+card(btn('Zur Reading-Auswahl','readingMenu','alt'));}
function readingAnswer(i){if(!readingRun||readingRun.complete)return;const q=READING_QUIZ[readingRun.index];if(!q||!Number.isInteger(i)||i<0||i>=q.options.length)return;document.querySelectorAll('[data-readinganswer]').forEach(el=>el.disabled=true);const ok=i===q.correct;if(ok)readingRun.score+=10;readingRun.index++;readingRun.checked=false;readingSave();app.innerHTML=card(`<h2>${ok?'✅ Richtig!':'❌ Nicht ganz'}</h2><p>Richtige Antwort: <strong>${esc(q.answerText)}</strong></p><p>${readingRun.score} Punkte</p>${btn('Weiter ➜','readingNext')}`);}
function readingTextTask(){if(!readingRun)return;const i=readingRun.textIndex;if(i>=READING_TEXT_TASKS.length){readingFinish();return;}const task=READING_TEXT_TASKS[i],saved=String(readingRun.textAnswers[i]||'');app.innerHTML=card(`<h2>✍️ Reading · Schreibaufgabe ${i+1} von ${READING_TEXT_TASKS.length}</h2><p>${esc(task.q)}</p><textarea data-readingtext rows="5" maxlength="1200" placeholder="Schreibe deine Antwort hier …" style="width:100%;padding:12px;border-radius:10px;font:inherit">${esc(saved)}</textarea>${readingRun.checked?`<div class="player"><strong>Musterlösung</strong><p style="white-space:pre-wrap">${esc(task.sample)}</p><p class="muted">Vergleiche deine Antwort mit den wichtigen Informationen.</p></div>${btn(i+1<READING_TEXT_TASKS.length?'Nächste Textaufgabe':'Reading beenden','readingTextNext')}`:btn('Antwort speichern und Musterlösung ansehen','readingTextCheck')}`)+card(btn('Zur Reading-Auswahl','readingMenu','alt'));}
function readingTextCheck(){const field=document.querySelector('[data-readingtext]');if(!readingRun||!field)return;readingRun.textAnswers[readingRun.textIndex]=field.value.trim();readingRun.checked=true;readingSave();readingTextTask();}
function readingTextNext(){if(!readingRun)return;readingRun.textIndex++;readingRun.checked=false;readingSave();readingTextTask();}

// Writing: three source-aligned tasks with explanations, sentence frames and self-check.
let writingIndex=0,writingModelVisible=false,writingSyncTimer=null;
const writingKey=()=>`vb2writing_${soloName}_unit2`;
function writingLoad(){try{return JSON.parse(localStorage.getItem(writingKey())||'null')||{texts:{},complete:{}};}catch{return {texts:{},complete:{}};}}
async function syncWritingProgress(s=writingLoad()){if(!uid||!soloName||!db)return;const done=WRITING_TASKS.filter(t=>s.complete?.[t.id]).length,started=WRITING_TASKS.filter(t=>String(s.texts?.[t.id]||'').trim()||String(s.plans?.[t.id]||'').trim()||(s.checks?.[t.id]||[]).some(Boolean)).length,now=Date.now(),drafts=Object.fromEntries(WRITING_TASKS.map(t=>[t.id,{text:s.texts?.[t.id]||'',plan:s.plans?.[t.id]||'',checks:s.checks?.[t.id]||[],started:!!(String(s.texts?.[t.id]||'').trim()||String(s.plans?.[t.id]||'').trim()||(s.checks?.[t.id]||[]).some(Boolean))}]));try{await set(ref(db,`soloProgress/${uid}/${soloName}/writingUnit2`),{done,started,total:WRITING_TASKS.length,completed:s.complete||{},drafts,currentTask:WRITING_TASKS[writingIndex]?.title||'',active:true,updatedAt:now,timestamp:now});}catch(e){msg('Writing bleibt auf diesem Gerät gespeichert; die Live-Übersicht konnte nicht aktualisiert werden: '+e.message,true);}}
function writingMenu(){if(!soloName){soloChooseName();return;}const s=writingLoad(),done=WRITING_TASKS.filter(t=>s.complete?.[t.id]).length;app.innerHTML=card(`<h2>✍️ Writing · Unit 2</h2><p>Du lernst drei Schreibaufgaben Schritt für Schritt: planen, schreiben, mit einem Beispiel vergleichen und selbst prüfen.</p><div class="player"><h3>💡 Adjektiv oder Adverb?</h3><p><strong>Adjektive</strong> beschreiben Dinge oder Personen: <em>a fast sport</em> (ein schneller Sport).</p><p><strong>Adverbien</strong> beschreiben, wie jemand etwas tut: <em>run quickly</em> (schnell laufen).</p><p>Oft kommt <strong>-ly</strong> dazu: careful → carefully, slow → slowly, easy → easily. Merke: fast → fast, hard → hard, good → well.</p><p><strong>Simple Present</strong> nutzt du für allgemeine Fakten und Artikel. <strong>Simple Past</strong> nutzt du für Marks vergangenen Ausflug: went, was, had, helped.</p></div><p>${done} von ${WRITING_TASKS.length} Aufgaben selbst geprüft</p>${WRITING_TASKS.map((t,i)=>`<div class="player"><h3>${esc(t.title)} ${s.complete?.[t.id]?'✅':''}</h3><p>${esc(t.goal)}</p><p class="muted">${esc(t.focus)}</p>${btn(s.complete?.[t.id]?'Weiter üben':'Aufgabe öffnen',`writingOpen${i}`)}</div>`).join('')}`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));}
function writingOpen(i){writingIndex=i;writingModelVisible=false;void recordLearningActivity(soloName,`english_writing_task${i+1}`);writingRender();void syncWritingProgress();}
function writingRender(){const t=WRITING_TASKS[writingIndex],s=writingLoad(),text=String(s.texts?.[t.id]||''),plan=String(s.plans?.[t.id]||''),checks=s.checks?.[t.id]||[];app.innerHTML=card(`<h2>✍️ ${esc(t.title)}</h2><p><strong>Deine Aufgabe:</strong> ${esc(t.goal)}</p><p class="muted">${esc(t.focus)}</p><div class="player"><h3>So gehst du vor</h3><ol>${t.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><h3>Satzanfänge als Hilfe</h3>${t.frames.map(x=>`<p><code>${esc(x)}</code></p>`).join('')}</div>${t.id==='article'?`<label>Meine Mindmap / Stichpunkte<textarea data-writingplan rows="4" maxlength="1500" placeholder="Sportart · was ist daran toll? · was tut man? · was braucht man? · wie sollte man sein?" style="width:100%;padding:12px;border-radius:10px;font:inherit">${esc(plan)}</textarea></label>`:''}<label>Dein Text<textarea data-writingtext rows="10" maxlength="5000" placeholder="Schreibe deinen eigenen Text hier …" style="width:100%;padding:12px;border-radius:10px;font:inherit">${esc(text)}</textarea></label><p class="muted">Dein Text wird auf diesem Gerät automatisch gespeichert.</p>${btn(writingModelVisible?'Musterlösung ausblenden':'Musterlösung ansehen','writingModel','alt')}${writingModelVisible?`<div class="player"><h3>Musterlösung</h3><p style="white-space:pre-wrap;line-height:1.6">${esc(t.model)}</p><p class="muted">Vergleiche die Ideen. Schreibe deine eigene Version.</p></div>`:''}<div class="player"><h3>Meine Checkliste</h3>${t.checklist.map((x,i)=>`<label style="display:flex;gap:10px;align-items:flex-start;margin:10px 0"><input type="checkbox" data-writingcheck="${i}" ${checks[i]?'checked':''} style="width:auto;margin-top:4px"> <span>${esc(x)}</span></label>`).join('')}</div>${btn(s.complete?.[t.id]?'Als noch offen markieren':'Ich habe geprüft – Aufgabe abschließen','writingComplete')}${writingIndex>0?btn('← Vorige Aufgabe',`writingOpen${writingIndex-1}`,'alt'):''}${writingIndex<WRITING_TASKS.length-1?btn('Nächste Aufgabe →',`writingOpen${writingIndex+1}`,'alt'):''}`)+card(btn('Zur Writing-Übersicht','writingMenu','alt'));}
function writingToggleComplete(){const t=WRITING_TASKS[writingIndex],s=writingLoad();s.complete=s.complete||{};if(s.complete[t.id])delete s.complete[t.id];else{if(!String(s.texts?.[t.id]||'').trim()){msg('Schreibe erst deinen Text und vergleiche ihn mit der Musterlösung.',true);return;}if((s.checks?.[t.id]||[]).filter(Boolean).length<t.checklist.length){msg('Prüfe alle Punkte in der Checkliste, bevor du die Aufgabe abschließt.',true);return;}s.complete[t.id]=true;}localStorage.setItem(writingKey(),JSON.stringify(s));void syncWritingProgress(s);writingRender();}
function readingNext(){if(!readingRun)return;readingQuestion();}
function readingFinish(){if(!readingRun)return;readingRun.complete=true;readingSave();app.innerHTML=card(`<h2>🏆 Reading geschafft!</h2><p>A trip to Cardiff Castle</p><p class="score">${readingRun.score} von ${READING_QUIZ.length*10} Punkten</p><p>Alle Ankreuzaufgaben und Schreibaufgaben sind bearbeitet.</p>${btn('Reading wiederholen','readingIntro')}`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));}

function listeningKey(){return `vb2listen_${soloName}_unit2`;}
function listenLoad(){try{const s=JSON.parse(localStorage.getItem(listeningKey())||'null');if(!s||!Number.isInteger(s.index)||s.index<0||s.index>LISTENING_QUESTIONS.length)return null;s.mistakes=cleanMistakes(s.mistakes);return s;}catch{return null;}}
function listenSave(){if(!listeningRun||!soloName)return;localStorage.setItem(listeningKey(),JSON.stringify(listeningRun));touchLearningActivity(soloName,'english_listening');void syncListeningProgress();}
async function syncListeningProgress(){if(!db||!uid||!soloName||!listeningRun)return;const now=Date.now();try{await set(ref(db,`soloProgress/${uid}/${soloName}/listeningUnit2`),{done:listeningRun.index,total:LISTENING_TOTAL_POINTS,totalQuestions:LISTENING_QUESTIONS.length,score:listeningRun.score||0,finished:!!listeningRun.finished,mistakes:cleanMistakes(listeningRun.mistakes),runId:listeningRun.runId,updatedAt:now,timestamp:now});listeningSyncWarned=false;}catch(e){if(!listeningSyncWarned){listeningSyncWarned=true;msg('Listening bleibt auf diesem Gerät gespeichert; die Live-Übersicht konnte nicht aktualisiert werden: '+e.message,true);}}}
function listenStart(){const old=listenLoad();listeningRun={index:0,score:0,finished:false,mistakes:cleanMistakes(old?.mistakes),runId:`solo-${Date.now()}`};void recordLearningActivity(soloName,'english_listening');listenSave();listenQuestion();}
function listenResume(){listeningRun=listenLoad();if(!listeningRun){listenStart();return;}void recordLearningActivity(soloName,'english_listening');if(listeningRun.finished){listenFinish();return;}listenQuestion();}
function listenQuestion(){if(!listeningRun)return;if(listeningRun.index>=LISTENING_QUESTIONS.length){listenFinish();return;}const q=LISTENING_QUESTIONS[listeningRun.index];app.innerHTML=card(`<h2>🎧 ${esc(soloName)} · Listening · Aufgabe ${q.task}</h2><p>Activity weekend in Cardiff · Teil ${listeningRun.index+1} von ${LISTENING_QUESTIONS.length} · ${(listeningRun.score||0)/10} von ${LISTENING_TOTAL_POINTS} Punkten</p><audio controls preload="none" style="width:100%"><source src="./rl3_track3.mp3" type="audio/mpeg">Dein Browser unterstützt die Audiowiedergabe nicht.</audio><p class="muted">Höre dir den Beitrag an. Du kannst die Aufnahme erneut starten.</p><p class="muted">${esc(q.instruction||'')}</p>${listeningTaskImage(q.task)}<h3>${esc(q.q)}</h3>${listeningControls(q,'solo',false)}<button data-listening-submit="solo">Antwort prüfen</button>`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));}
function listenAnswer(value){if(!listeningRun||listeningRun.finished)return;const q=LISTENING_QUESTIONS[listeningRun.index];if(!q)return;const ok=listeningIsCorrect(q,value);if(ok)listeningRun.score+=10*q.points;else listeningRun.mistakes[listeningRun.index]=(listeningRun.mistakes[listeningRun.index]||0)+1;listeningRun.index++;listenSave();app.innerHTML=card(`<h2>${ok?'✅ Richtig!':'❌ Leider falsch'}</h2><p>Richtige Antwort: <strong>${esc(q.answerText)}</strong></p><p>${listeningRun.score/10} von ${LISTENING_TOTAL_POINTS} Punkten</p>${btn('Weiter ➜','listenNext')}`);}
function listenFinish(){if(!listeningRun)return;listeningRun.finished=true;listeningRun.index=LISTENING_QUESTIONS.length;listenSave();app.innerHTML=card(`<h2>🏆 Listening geschafft!</h2><p>Activity weekend in Cardiff</p><p class="score">${listeningRun.score/10} von ${LISTENING_TOTAL_POINTS} Punkten</p>${btn('Listening wiederholen','listenStart')}`)+card(btn('Zur Englisch-Auswahl','soloHome','alt'));}
function listenNext(){listenQuestion();}
function latestNamedProgress(entries,name,key){let latest=null;for(const perDevice of Object.values(entries||{})){const record=perDevice?.[name]?.[key];if(record&&typeof record==='object'&&Number(record.updatedAt||record.timestamp||0)>Number(latest?.updatedAt||latest?.timestamp||0))latest=record;}return latest;}
function latestNamedBattleResult(entries,name,battle){let competitive=null,solo=null;for(const perDevice of Object.values(entries||{})){const profile=perDevice?.[name];if(!profile)continue;const saved=profile.battleResults?.[`vocab_${battle}`];if(saved?.finished&&(!competitive||Number(saved.updatedAt||0)>=Number(competitive.updatedAt||0)))competitive={correct:Number(saved.correct)||0,maxCorrect:Number(saved.maxCorrect)||30,place:Number(saved.place)||0,bonusPoints:Number(saved.bonusPoints)||0,finished:true,updatedAt:Number(saved.updatedAt)||0};const legacy=profile[`battle${battle}`];if(legacy?.seriesRoom&&Number(legacy.seriesBattle)===battle){const candidate={correct:Number(legacy.seriesCorrect)||0,maxCorrect:Number(legacy.seriesTotal)||30,place:Number(legacy.seriesPlacement)||0,bonusPoints:Number(legacy.seriesPoints)||0,finished:true,updatedAt:Number(legacy.seriesUpdatedAt)||0};if(!competitive||candidate.updatedAt>=Number(competitive.updatedAt||0))competitive=candidate;}if(legacy&&(legacy.finished||Number(legacy.done)>=30)){const candidate={correct:Number.isFinite(Number(legacy.correct))?Number(legacy.correct):Math.floor((Number(legacy.score)||0)/10),maxCorrect:30,place:0,bonusPoints:0,finished:true,updatedAt:Number(legacy.updatedAt)||0};if(!solo||candidate.updatedAt>=Number(solo.updatedAt||0))solo=candidate;}}return competitive||solo;}
function activitySnapshot(activityData,name,id,dayKey,weekKey){let today=0,week=0,lastAt=0;for(const device of Object.values(activityData||{})){const item=device?.[name]?.[id];if(!item)continue;if(item.dayKey===dayKey)today+=Number(item.dayCount)||0;if(item.weekKey===weekKey)week+=Number(item.weekCount)||0;lastAt=Math.max(lastAt,Number(item.lastAt)||0);}return {today,week,lastAt};}
function activityDateKeys(timestamp=Date.now()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(timestamp)).map(x=>[x.type,x.value]));const date=new Date(Date.UTC(Number(p.year),Number(p.month)-1,Number(p.day))),day=date.getUTCDay()||7;date.setUTCDate(date.getUTCDate()+4-day);const isoYear=date.getUTCFullYear(),yearStart=new Date(Date.UTC(isoYear,0,1)),week=Math.ceil((((date-yearStart)/86400000)+1)/7);return {dayKey:`${p.year}-${p.month}-${p.day}`,weekKey:`${isoYear}-W${String(week).padStart(2,'0')}`};}
function frenchActivityAnswerTimes(activityData,name){
 const times=[];
 for(const device of Object.values(activityData||{})){
  const entry=device?.[name]?.french_vocab_unit1;if(!entry)continue;
  const sessions=Array.isArray(entry.sessions)?entry.sessions:[];
  let foundSessionTimes=false;
  for(const session of sessions){
   const sessionTimes=session?.live?.draftUpdatedAt;
   if(!Array.isArray(sessionTimes))continue;
   foundSessionTimes=true;
   for(const at of sessionTimes)if(Number(at)>0)times.push(Number(at));
  }
  if(foundSessionTimes)continue;
  const checks=Object.values(entry.answerChecks||{}).filter(item=>item?.attempted===true&&String(item?.submittedAnswer||'').trim());
  if(checks.length){for(const item of checks)if(Number(item.updatedAt)>0)times.push(Number(item.updatedAt));continue;}
  for(const at of entry.live?.draftUpdatedAt||[])if(Number(at)>0)times.push(Number(at));
 }
 return times;
}
function frenchActivityAnswerCount(activityData,name,days){
 const allowed=new Set(days);
 return frenchActivityAnswerTimes(activityData,name).filter(at=>{const dayKey=activityDateKeys(at).dayKey;return allowed.has(dayKey)&&isWithinDailyCountWindow(at,dayKey);}).length;
}
function activityCounts(activityData,name,ids){const {dayKey,weekKey}=activityDateKeys();let today=0,week=0;for(const id of ids){const c=activitySnapshot(activityData,name,id,dayKey,weekKey);today+=c.today;week+=c.week;}return `<small class="activity-inline">Heute ${today}× · Woche ${week}×</small>`;}
function activityBreakdown(activityData,name,items){const {dayKey,weekKey}=activityDateKeys();return `<small class="activity-inline">${items.map(({id,title})=>{const c=activitySnapshot(activityData,name,id,dayKey,weekKey);return `${esc(title)}: heute ${c.today}× · Woche ${c.week}×`;}).join('<br>')}</small>`;}
function learningActivityTitle(id){
 if(id==='french_vocab_unit1')return 'Französisch · Unité 1';
  if(id==='french_map')return 'Französisch · Karte Frankreich';
 if(/^english_vocab_battle[1-3]$/.test(id))return 'Vokabeln '+id.slice(-1);
 if(/^english_vocab_work_page[12]$/.test(id))return 'Vokabelarbeit Station 1 · Seite '+id.slice(-1);
 if(/^english_vocab_work_station2_page[12]$/.test(id))return 'Vokabelarbeit Station 2 · Seite '+id.slice(-1);
 const grammar=id.match(/^english_grammar_([12])_task([0-9]+)$/);
 if(grammar)return 'Grammatik Station '+grammar[1]+' · '+(GRAMMAR[Number(grammar[1])-1]?.tasks[Number(grammar[2])-1]?.title||'Aufgabe '+grammar[2]);
 if(id==='english_listening')return 'Listening · Activity weekend in Cardiff';
 if(id==='english_reading')return 'Reading · A trip to Cardiff Castle';
 const writing=id.match(/^english_writing_task([0-9]+)$/);
 if(writing)return 'Writing · '+(WRITING_TASKS[Number(writing[1])-1]?.title||'Aufgabe '+writing[1]);
 const rational=id.match(/^math_rational_battle([1-4])$/);
 if(rational)return rational[1]==='4'?'Rationale Zahlen · Lernkarten':'Rationale Zahlen · Aufgabe '+rational[1];
 if(id==='math_exam')return 'Klassenarbeit Brüche & Rationale Zahlen';
 if(id==='math_rational_exam')return 'Klassenarbeit Rationale Zahlen';
 if(id==='math_proportional_practice')return 'Proportional / Antiproportional · Übung';
 if(/^math_proportional_exam[1-3]$/.test(id))return 'Proportional / Antiproportional · Klassenarbeit '+id.slice(-1);
 if(id==='math_proportional_worksheet')return 'Proportional · Arbeitsblatt';
 if(id==='math_proportional_dreisatz')return 'Proportional · Dreisatz-Aufgaben';
 if(id==='math_proportional_flashcards')return 'Proportional · Lernkarten';
 if(id==='math_proportional_diagrams')return 'Zuordnungen und Diagramme';
 const block=id.match(/^math_proportional_practice_(.+)$/);
 if(block){const found=MATH_PROPORTIONAL_PRACTICE_BLOCKS.find(x=>x.id===block[1]);if(found)return 'Proportional · '+found.title;}
 if(id.startsWith('math_fraction_')){const found=FRACTION_MODULES.find(x=>x.id===id.slice('math_fraction_'.length));return 'Bruchrechnung · '+(found?.title||id.slice('math_fraction_'.length));}
 return id.replaceAll('_',' ');
}
function refereeDraftAutoStatus(exercise,index,answer){
 const id=String(exercise||''),supported=/^english_vocab_work(?:_station2)?_page[12]$/.test(id)||/^english_grammar_[12]_task\d+$/.test(id);
 if(!supported)return '';
 const expected=refereeExpectedAnswers(id,index);
 if(!Array.isArray(expected)||!expected.length)return '';
 const normalize=value=>String(value??'').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
 return expected.some(value=>normalize(value)===normalize(answer))?'✅ Richtig':'❌ Falsch – noch nicht korrigiert';
}
function refereeExpectedAnswers(exercise,index){
 const i=Number(index);if(!Number.isInteger(i)||i<0)return null;
 let question=null;
 const grammar=String(exercise).match(/^english_grammar_([12])_task(\d+)$/);
 if(grammar){const task=GRAMMAR[Number(grammar[1])-1]?.tasks[Number(grammar[2])-1];if(Array.isArray(task?.items?.[i]))return task.items[i][2]||null;if(task?.open?.[i])return ['Beispiel: '+task.open[i]];}
 const vocab=String(exercise).match(/^english_vocab_work(_station2)?_page([12])$/);
 if(vocab){const bank=vocab[1]?VOCAB_WORK_STATION2_BATTLE_QUESTIONS:VOCAB_WORK_BATTLE_QUESTIONS;question=bank.filter(item=>item.title.startsWith('Seite '+vocab[2]+' ·'))[i];}
 if(exercise==='english_listening')question=LISTENING_QUESTIONS[i];
 if(exercise==='english_reading')question=READING_QUIZ[i];
 let match=String(exercise).match(/^math_rational_battle([1-3])$/);if(match)question=MATH_BATTLES[Number(match[1])-1]?.[i];
 if(exercise==='math_exam')question=MATH_EXAM_BATTLE[i];
 if(exercise==='math_rational_exam')question=MATH_RATIONAL_EXAM_BATTLE[i];
 match=String(exercise).match(/^math_proportional_exam([1-3])$/);if(match)question=MATH_PROPORTIONAL_CLASSWORKS[Number(match[1])-1]?.questions?.[i];
 match=String(exercise).match(/^math_fraction_(.+)$/);if(match)question=FRACTION_MODULES.find(item=>item.id===match[1])?.questions?.[i];
 if(Array.isArray(question))return question[2]||question[1]||null;
 if(Array.isArray(question?.accepted))return question.accepted;
 if(Array.isArray(question?.options)&&Number.isInteger(question.correct)&&question.options[question.correct]!==undefined)return [String(question.options[question.correct])];
 if(question?.answerText)return [String(question.answerText)];
 if(question?.answer!==undefined)return Array.isArray(question.answer)?question.answer.map(String):[String(question.answer)];
 if(question?.correctAnswer!==undefined)return Array.isArray(question.correctAnswer)?question.correctAnswer.map(String):[String(question.correctAnswer)];
 return null;
}
function isLegacyEnglishGapActivity(id){return /^english_gap_?[12]$/i.test(String(id||''));}
let legacyEnglishGapCleanupStarted=false;
async function removeLegacyEnglishGapActivities(activityData){
 if(!adminLoggedIn||uid!==ADMIN_UID||legacyEnglishGapCleanupStarted)return;
 legacyEnglishGapCleanupStarted=true;
 const paths=[];
 for(const [device,profiles] of Object.entries(activityData||{}))for(const [name,activities] of Object.entries(profiles||{}))for(const id of Object.keys(activities||{}))if(isLegacyEnglishGapActivity(id))paths.push(`learningActivity/${device}/${name}/${id}`);
 try{await Promise.all(paths.map(path=>remove(ref(db,path))));if(paths.length)msg('Die alten English-gap-Einträge wurden gelöscht.');}
 catch(e){legacyEnglishGapCleanupStarted=false;msg('Alte English-gap-Einträge konnten nicht vollständig gelöscht werden: '+e.message,true);}
}
function evaluationDate(timestamp){
 const at=Number(timestamp)||0;if(!at)return 'Zeitpunkt nicht gespeichert';
 return new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(at));
}
function errorDetailsForActivity(entry){
 const rows=Object.entries(entry?.errorItems||{}).filter(([index,item])=>{const wrongAt=Number(item?.lastWrongAt)||0,resolvedAt=Number(item?.resolvedAt)||0,check=entry?.answerChecks?.[index],correctFirst=check?.attempted===true&&check?.correct===true&&!(Number(check?.lastWrongAt)||0);return item?.source!=='live_battle'&&item?.source!=='battle'&&!correctFirst&&!(item?.resolved===true&&wrongAt>0&&resolvedAt===wrongAt+1);}).sort((a,b)=>Number(a[1]?.lastWrongAt||0)-Number(b[1]?.lastWrongAt||0));
 if(!rows.length)return '';
 const open=rows.filter(([,item])=>!item?.resolved).length,done=rows.length-open;
 const details=rows.map(([index,item])=>{
  const right=item?.answer||(item?.options?.[item?.correctIndex]??(item?.accepted||[]).join(' / '));
  const status=item?.resolved?`✅ Richtig wiederholt · ${evaluationDate(item.resolvedAt)}`:`❌ Noch offen`;
  return `<div class="live-error-item"><strong>${esc(item?.prompt||`Aufgabe ${Number(index)+1}`)}</strong>${item?.instruction?`<p class="muted small">${esc(item.instruction)}</p>`:''}<p><strong>Lösung:</strong> ${esc(right||'Keine Lösung gespeichert')}</p><p class="small ${item?.resolved?'good':'error'}">${status} · ${Number(item?.count)||1}× falsch · zuletzt falsch: ${evaluationDate(item?.lastWrongAt)}</p></div>`;
 }).join('');
 return `<details class="live-error-details"><summary>Fehler: ${rows.length} · ${open} offen · ${done} richtig wiederholt</summary>${details}</details>`;
}
function activityWithSharedLearningReview(activityData){return activityData||{};}
function livePanel(title,content,key,accent,open=false){return `<details class="card live-panel fraction-topic" ${open?'open':''} data-live-key="${key}" style="--live-accent:${accent};--fraction-accent:${accent}"><summary><span class="fraction-title">${title}</span></summary><div class="live-panel-content fraction-children">${content}</div></details>`;}
function errorEvaluationPanel(subject,period,activityData,names){const {dayKey,weekKey}=activityDateKeys(),label=period==='day'?'Heute':'Diese Woche';const content=names.map(name=>{const found=new Map();for(const device of Object.values(activityData||{}))for(const [exercise,entry] of Object.entries(device?.[name]||{}))for(const [index,item] of Object.entries(entry?.errorItems||{})){if(item?.subject!==subject||isRemovedVocabBattleActivity(exercise))continue;if((exercise==='english_vocab_work_battle1'||exercise==='english_vocab_work_battle2')||(subject==='english'&&isLegacyEnglishGapActivity(exercise)))continue;const matches=period==='day'?item.dayKey===dayKey:item.weekKey===weekKey;if(!matches&&!item.resolved){}else if(!matches)continue;const key=`${exercise}:${index}`,old=found.get(key);if(!old||Number(item.lastWrongAt||0)>Number(old.item.lastWrongAt||0))found.set(key,{exercise,index,item});}const topics=new Map();for(const row of found.values()){const title=String(row.item.topic||row.exercise);if(!topics.has(title))topics.set(title,[]);topics.get(title).push(row);}if(!topics.size)return `<div class="player"><strong>${esc(name)}</strong><p class="muted">${label}: noch keine Fehler erfasst. Neue Fehler erscheinen hier automatisch.</p></div>`;return `<div class="player"><h3>${esc(name)}</h3>${[...topics.entries()].map(([title,rows])=>{const open=rows.filter(x=>!x.item.resolved).length,done=rows.length-open;return `<details class="fraction-errors"><summary>${esc(title)} · ${open} offen · ${done} richtig bearbeitet</summary>${rows.map(({item})=>`<div class="fraction-error-item"><strong>${esc(item.prompt||'Aufgabe')}</strong><p>${item.answer?`Musterlösung: ${esc(item.answer)}`:item.options?`Richtige Antwort: ${esc(item.options[item.correctIndex]??'')}`:`Richtige Lösung: ${esc((item.accepted||[]).join(' / '))}`}</p>${subject==='math'&&item.explanation?`<p class="muted" style="white-space:pre-line">Rechenweg: ${esc(item.explanation)}</p>`:''}<p class="${item.resolved?'good':'error'}">${item.resolved?'✅ Richtig bearbeitet':'❌ Noch offen'} · ${Number(item.count)||1}× falsch</p></div>`).join('')}</details>`;}).join('')}</div>`;}).join('');return livePanel(`📊 ${subject==='math'?'Mathe':'Englisch'} · ${period==='day'?'Tägliche':'Wöchentliche'} Fehlerauswertung`,content,`live-errors-${subject}-${period}`,period==='day'?'#ffd166':'#c4b5fd');}
const LEARNING_RESET_MODULES={
 english:[
  ['vocabSt2Task1','Vokabeln · Station 2 · Aufgabe 1',['english_vocab_station2_task1']],['vocabSt2Task2','Vokabeln · Station 2 · Aufgabe 2',['english_vocab_station2_task2']],
  ['vocabWork1','Vokabelarbeit · Station 1 · Seite 1',['vocabWork1']],['vocabWork2','Vokabelarbeit · Station 1 · Seite 2',['vocabWork2']],
  ['vocabWorkStation2Page1','Vokabelarbeit · Station 2 · Seite 1',['vocabWorkStation2Page1']],['vocabWorkStation2Page2','Vokabelarbeit · Station 2 · Seite 2',['vocabWorkStation2Page2']],
  ['grammar1','Grammatik · Station 1',['grammarStation1']],['grammar2','Grammatik · Station 2',['grammarStation2']],
  ['listening','Listening',['listeningUnit2']],['reading','Reading',['readingCardiff']],['writing','Writing',['writingUnit2','writingBattleUnit2']]
 ],
 math:[['battle1',RATIONAL_MATH_TITLES[0],['battle1']],['battle2',RATIONAL_MATH_TITLES[1],['battle2']],['battle3',RATIONAL_MATH_TITLES[2],['battle3']],['battle4',RATIONAL_MATH_TITLES[3],['battle4']],['battle5','Klassenarbeit Brüche & Rationale Zahlen',['battle5']],['battle6','Mathe Klassenarbeit Rationale Zahlen',['battle6']],['proportional','Proportional / Antiproportional · Übungsbattle',['battle7']],['proportional_exam1',MATH_PROPORTIONAL_CLASSWORKS[0].title,['battle8']],['proportional_exam2',MATH_PROPORTIONAL_CLASSWORKS[1].title,['battle9']],['proportional_exam3',MATH_PROPORTIONAL_CLASSWORKS[2].title,['battle10']],...MATH_PROPORTIONAL_PRACTICE_BLOCKS.map((block,index)=>[`proportional_practice_${block.id}`,block.title,[`battle${11+index}`]]),['fraction_basics','Brüche verstehen · echt/unecht',['fraction_basics']],['fraction_add','Brüche · Addition',['fraction_add']],['fraction_sub','Brüche · Subtraktion',['fraction_sub']],['fraction_mul','Brüche · Multiplikation',['fraction_mul']],['fraction_div','Brüche · Division',['fraction_div']],['fraction_mixed','Brüche · Klammern & gemischt',['fraction_mixed']],['fraction_probetest','Brüche · Probeklassenarbeit',['fraction_probetest']],['proportional_diagrams','Zuordnungen und Diagramme',[]]]
};
function resetControls(subject){
 const label=subject==='math'?'Mathe':'Englisch',modules=LEARNING_RESET_MODULES[subject]||[];
 const options=`<option value="all">Alle ${label}-Lernkästchen</option>`+modules.map(([id,title])=>`
<option value="${id}">${esc(title)}</option>`).join('');
 return `<details class="card live-reset" data-live-key="live-reset-${subject}"><summary><strong>🗑️ ${label}-Lernstände verwalten</strong><span>Zurücksetzen</span></summary><div class="live-reset-content"><p>Setze ein einzelnes Lernkästchen oder alle Lernkästchen dieses Fachs für ein Kind zurück.</p><label>Lernkästchen<select id="reset-box-${subject}">${options}</select></label><label>Kind<select id="reset-target-${subject}"><option value="Luca">Luca</option><option value="Talea">Talea</option><option value="Nele">Nele</option><option value="all">Alle drei Kinder</option></select></label><button data-action="resetLearning" data-reset-subject="${subject}">🗑️ Auswahl zurücksetzen</button></div></details>`;
}
function latestEnglishSeriesResult(seriesData,name,activity){let latest=null;for(const device of Object.values(seriesData||{})){const candidate=device?.[name]?.[activity];if(candidate&&(!latest||Number(candidate.updatedAt||0)>=Number(latest.updatedAt||0)))latest=candidate;}return latest;}
function mergeLearningActivityEntries(first,second){
 if(!first)return second;
 if(!second)return first;
 const firstAt=Number(first.lastAt||0),secondAt=Number(second.lastAt||0),base=secondAt>=firstAt?second:first,errors={...(first.errorItems||{})};
 for(const [key,item] of Object.entries(second.errorItems||{})){const old=errors[key],at=Number(item?.resolvedAt||item?.lastWrongAt||0),oldAt=Number(old?.resolvedAt||old?.lastWrongAt||0);if(!old||at>=oldAt)errors[key]=item;}
 const firstLive=first.live||{},secondLive=second.live||{},live=Number(secondLive.updatedAt||0)>=Number(firstLive.updatedAt||0)?{...secondLive}:{...firstLive};
 const answerSource=Array.isArray(live.draftAnswers)?live:(Array.isArray(firstLive.draftAnswers)?firstLive:Array.isArray(secondLive.draftAnswers)?secondLive:null);
 if(answerSource){live.draftAnswers=[...answerSource.draftAnswers];live.draftUpdatedAt=Array.isArray(answerSource.draftUpdatedAt)?[...answerSource.draftUpdatedAt]:[];}
 const promptSource=Array.isArray(live.draftPrompts)?live:(Array.isArray(firstLive.draftPrompts)?firstLive:Array.isArray(secondLive.draftPrompts)?secondLive:null);
 if(promptSource)live.draftPrompts=[...promptSource.draftPrompts];
 const checks={...(first.answerChecks||{})};
 for(const [index,item] of Object.entries(second.answerChecks||{})){const old=checks[index];if(!old||Number(item?.checkedAt||0)>=Number(old?.checkedAt||0))checks[index]=item;}
 const answerEvents={...(first.answerEvents||{})};
 for(const [id,item] of Object.entries(second.answerEvents||{})){const old=answerEvents[id];if(!old||Number(item?.checkedAt||item?.eventAt||0)>=Number(old?.checkedAt||old?.eventAt||0))answerEvents[id]=item;}
 const sessionMap=new Map();
 for(const session of [...(Array.isArray(first.sessions)?first.sessions:[]),...(Array.isArray(second.sessions)?second.sessions:[])]){
  const key=String(session?.startedAt||session?.lastAt||'');if(!key)continue;const old=sessionMap.get(key);if(!old||Number(session.lastAt||0)>=Number(old.lastAt||0))sessionMap.set(key,session);
 }
 const sessions=[...sessionMap.values()].sort((a,b)=>Number(a.startedAt||0)-Number(b.startedAt||0)).slice(-100);
 return {...base,errorItems:errors,answerChecks:checks,answerEvents,live,sessions};
}
function latestLearningActivity(activityData,name,exercise){let latest=null;for(const device of Object.values(activityData||{})){const candidate=device?.[name]?.[exercise];if(candidate)latest=mergeLearningActivityEntries(latest,candidate);}return latest;}
function learningActivityPanel(activityData,names,subject,seriesData={}){
 const title=subject==='math'?'Mathe':'Englisch';
 const content=names.map(name=>{
  const byExercise={};
  for(const profile of Object.values(activityData||{}))for(const [id,entry] of Object.entries(profile?.[name]||{}))if(subject==='math'?id.startsWith('math_'):id.startsWith('english_'))byExercise[id]=mergeLearningActivityEntries(byExercise[id],entry);
  if(subject==='english'){
   for(let station=1;station<=2;station++){
    const saved=latestEnglishSeriesResult(seriesData,name,'grammar'+station),savedTasks=Array.isArray(saved?.tasks)?saved.tasks:[];
    for(let taskIndex=0;taskIndex<GRAMMAR[station-1].tasks.length;taskIndex++){
     const task=GRAMMAR[station-1].tasks[taskIndex],result=savedTasks[taskIndex];if(!result)continue;
     const answers=Array.isArray(result.draftAnswers)?result.draftAnswers:[],done=answers.filter(value=>String(value||'').trim()).length,total=task.items?.length||task.open?.length||answers.length,updatedAt=Number(result.updatedAt)||Number(saved.updatedAt)||0;
     if(!done&&!result.finished)continue;
     const exercise='english_grammar_'+station+'_task'+(taskIndex+1),live={taskTitle:task.title,done,total,status:result.finished?'Aufgabe geprüft · online gespeichert':done?'Eingaben live · online gespeichert':'Noch keine Online-Daten',draftAnswers:answers,updatedAt};
     const candidate={lastAt:updatedAt,live,sessions:updatedAt?[{startedAt:updatedAt,lastAt:updatedAt,live}]:[]};
     byExercise[exercise]=mergeLearningActivityEntries(byExercise[exercise],candidate);
    }
   }
   if(name==='Luca'){
    const screenshotAt=Date.parse('2026-11-05T18:37:00+01:00'),completed={1:[0,1,2,3],2:[0,1,3,4,5]};
    for(const [stationText,taskIndexes] of Object.entries(completed)){const station=Number(stationText);for(const taskIndex of taskIndexes){
     const task=GRAMMAR[station-1].tasks[taskIndex],exercise='english_grammar_'+station+'_task'+(taskIndex+1),total=task.items?.length||task.open?.length||0,live={taskTitle:task.title,done:total,total,status:'Aufgabe geprüft · aus Screenshot nachgetragen',draftAnswers:[],updatedAt:screenshotAt},candidate={lastAt:screenshotAt,live,sessions:[{startedAt:screenshotAt,lastAt:screenshotAt,live}],screenshotBackfill:true};
     if(!byExercise[exercise]||Number(byExercise[exercise].lastAt||0)<=screenshotAt)byExercise[exercise]=mergeLearningActivityEntries(byExercise[exercise],candidate);
    }}
   }
  }
  const cutoff=Number(liveClearTimes()[name])||0,rows=Object.entries(byExercise).filter(([,entry])=>(Number(entry?.lastAt)||0)>cutoff||(Array.isArray(entry?.sessions)&&entry.sessions.some(session=>Number(session.lastAt||session.startedAt||0)>cutoff))).sort((a,b)=>Number(b[1]?.lastAt||0)-Number(a[1]?.lastAt||0));
  if(!rows.length)return '<div class="player"><strong>'+esc(name)+'</strong><p class="muted">Noch keine '+title+'-Lernaktivitäten gespeichert.</p></div>';
  const cards=rows.map(([id,entry])=>{
   const live=entry.live||{},counts=entry.screenshotBackfill?'<small class="activity-inline">Screenshot-Nachtrag · Aufgabenstand aus dem Bild</small>':activityCounts(activityData,name,[id]),done=Number(live.done)||0,total=Number(live.total)||0,status=String(live.status||''),task=String(live.taskTitle||learningActivityTitle(id)),sessions=(Array.isArray(entry.sessions)?entry.sessions:[]).filter(session=>Number(session.lastAt||session.startedAt||0)>cutoff).sort((a,b)=>Number(b.startedAt||b.lastAt||0)-Number(a.startedAt||a.lastAt||0));
   const answerHtml=answers=>Array.isArray(answers)&&answers.some(x=>String(x||'').trim())?'<details open><summary>Antworten ansehen</summary>'+answers.map((answer,index)=>String(answer||'').trim()?'<p>'+(index+1)+'. '+esc(answer)+'</p>':'').join('')+'</details>':'';
   const history=sessions.length?'<details><summary>Sitzungen und frühere Antworten · '+sessions.length+'</summary>'+sessions.map(session=>{const state=session.live||{},progress=Number(state.done)||0,amount=Number(state.total)||0;return '<div class="live-error-item"><strong>'+evaluationDate(session.startedAt||session.lastAt)+'</strong><p>'+esc(String(state.taskTitle||state.status||task))+(amount?' · '+progress+'/'+amount+' Aufgaben':'')+'</p>'+answerHtml(state.draftAnswers)+'</div>';}).join('')+'</details>':'';
   return '<div class="player"><div class="row"><strong>'+esc(learningActivityTitle(id))+'</strong><span>'+evaluationDate(entry.lastAt)+'</span></div><p>'+esc(task)+(total?' · '+done+'/'+total+' Aufgaben':'')+(status?' · '+esc(status):'')+'</p>'+counts+answerHtml(live.draftAnswers)+errorDetailsForActivity(entry)+history+'</div>';
  }).join('');
  return '<section class="live-topic-group"><h3>'+esc(name)+'</h3>'+cards+'</section>';
 }).join('');
 return livePanel('📚 '+title+' · Bearbeitungen und Fehler',content,'live-learning-activity-'+subject,subject==='math'?'#ffd166':'#62e2c2',true);
}function learningActivityOverview(activityData,names,seriesData={},soloProgress={}){
 const rows=[],currentDayKey=activityDateKeys().dayKey,isTodayAt=timestamp=>Number(timestamp)>0&&activityDateKeys(Number(timestamp)).dayKey===currentDayKey;
 for(const name of names){
  const byExercise={};
  for(const device of Object.values(activityData||{}))for(const [id,entry] of Object.entries(device?.[name]||{}))if((id.startsWith('english_')||id.startsWith('math_')||id.startsWith('french_'))&&!isRemovedVocabBattleActivity(id))byExercise[id]=mergeLearningActivityEntries(byExercise[id],entry);
  for(let station=1;station<=2;station++){
   const saved=latestEnglishSeriesResult(seriesData,name,'grammar'+station),savedTasks=Array.isArray(saved?.tasks)?saved.tasks:[];
   for(let taskIndex=0;taskIndex<GRAMMAR[station-1].tasks.length;taskIndex++){
    const task=GRAMMAR[station-1].tasks[taskIndex],result=savedTasks[taskIndex];if(!result)continue;
    const answers=Array.isArray(result.draftAnswers)?result.draftAnswers:[],done=answers.filter(value=>String(value||'').trim()).length,total=task.items?.length||task.open?.length||answers.length,updatedAt=Number(result.updatedAt)||Number(saved.updatedAt)||0;
    if(!done&&!result.finished)continue;
    const prompts=task.items?task.items.map(item=>String(item[0])+' _____ '+String(item[1])):(task.prompts||[]),id='english_grammar_'+station+'_task'+(taskIndex+1),live={taskTitle:task.title,done,total,status:result.finished?'Aufgabe geprüft':'In Bearbeitung',draftAnswers:answers,draftUpdatedAt:result.draftUpdatedAt||[],draftPrompts:prompts,updatedAt},candidate={lastAt:updatedAt,live};
    byExercise[id]=mergeLearningActivityEntries(byExercise[id],candidate);
   }
  }
  const cutoff=Number(liveClearTimes()[name])||0;
  for(const [id,entry] of Object.entries(byExercise)){
   const live=entry.live||{},when=Number(entry.lastAt||live.updatedAt||0);if(when<=cutoff)continue;
   const submittedForIndex=index=>{const key=String(index),item=entry.errorItems?.[key],check=entry.answerChecks?.[key],events=Object.values(uniqueLearningAnswerEvents(entry.answerEvents||{})).filter(event=>String(event?.index)===key&&String(event?.submittedAnswer||'').trim()).sort((a,b)=>(Number(b.checkedAt)||Number(b.eventAt)||0)-(Number(a.checkedAt)||Number(a.eventAt)||0));return String(events[0]?.submittedAnswer||item?.submittedAnswer||check?.submittedAnswer||'').trim();};
   const enteredIndexes=new Set([...Object.keys(entry.errorItems||{}),...Object.keys(entry.answerChecks||{}),...Object.values(entry.answerEvents||{}).map(event=>String(event?.index??''))].filter(index=>submittedForIndex(index)));
   const errors=Object.entries(entry.errorItems||{}).filter(([index,item])=>{const wrongAt=Number(item?.lastWrongAt)||0,resolvedAt=Number(item?.resolvedAt)||0,check=entry.answerChecks?.[index],correctFirst=check?.attempted===true&&check?.correct===true&&!wrongAt;return enteredIndexes.has(String(index))&&item?.source!=='live_battle'&&item?.source!=='battle'&&!correctFirst&&!(item?.resolved===true&&wrongAt>0&&resolvedAt===wrongAt+1);});
   const unresolved=errors.filter(([,item])=>!item?.resolved).length,improved=errors.length-unresolved;
   const errorText=errors.length?errors.length+' Aufgaben mit Fehlern · '+unresolved+' noch offen':'Keine Fehler';
   const improvedText=errors.length?improved+' von '+errors.length+' danach richtig wiederholt':'Nicht nötig – fehlerfrei';
   const what=id.startsWith('english_grammar_')?learningActivityTitle(id):String(live.taskTitle||learningActivityTitle(id));
   const checks=entry.answerChecks||{},events=Object.entries(uniqueLearningAnswerEvents(entry.answerEvents||{})).filter(([,item])=>item?.attempted===true),answers=Array.isArray(live.draftAnswers)?live.draftAnswers:[],prompts=Array.isArray(live.draftPrompts)?live.draftPrompts:[],draftTimes=Array.isArray(live.draftUpdatedAt)?live.draftUpdatedAt:[],answerRows=[],seenAttempts=new Set(),latestCheckAtByIndex={};
   for(const [,event] of events){const index=String(event.index??''),at=Number(event.checkedAt)||Number(event.eventAt)||0;latestCheckAtByIndex[index]=Math.max(latestCheckAtByIndex[index]||0,at);}
   for(const [index,check] of Object.entries(checks)){const at=Number(check?.checkedAt)||0;latestCheckAtByIndex[index]=Math.max(latestCheckAtByIndex[index]||0,at);}
   const expectedText=value=>Array.isArray(value)&&value.length?value.map(String).join(' / '):String(value||'—');
   const answerCard=(at,index,prompt,answer,expected,status)=>'<article class="live-answer-card"><div class="live-answer-card-head"><strong>Aufgabe '+(Number(index)+1)+'. '+esc(prompt||'Lernaufgabe')+'</strong><time>'+esc(at?evaluationDate(at):'Zeit unbekannt')+'</time></div><p><b>Eingegeben:</b> '+esc(answer)+'</p><p><b>Richtig wäre:</b> '+esc(expectedText(expected))+'</p><p><b>Status:</b> '+esc(status)+'</p></article>';
   const seenEvents=new Set();
   events.sort((a,b)=>(Number(b[1].checkedAt)||Number(b[1].eventAt)||0)-(Number(a[1].checkedAt)||Number(a[1].eventAt)||0)).forEach(([eventId,event])=>{
    const index=String(event.index??''),check=checks[index]||{},at=Number(event.checkedAt)||Number(event.eventAt)||0;
    const priorError=entry.errorItems?.[index],fallbackAnswer=Number(check.checkedAt)===at?check.submittedAnswer:(Number(priorError?.lastWrongAt)===at?priorError?.submittedAnswer:''),answer=String(event.submittedAnswer??fallbackAnswer??'').trim();
    if(!answer)return;
    const error=entry.errorItems?.[index],resolved=event.resolved===true||(event.correct===false&&error?.resolved===true&&Number(error.resolvedAt)>at);
    const status=event.correct===true?'✅ Richtig':resolved?'🔁 Falsch – später korrigiert':'❌ Falsch – noch nicht korrigiert';
    const expected=event.accepted||(Number(check.checkedAt)===at?check.accepted:null)||refereeExpectedAnswers(id,index);
    answerRows.push({at,html:answerCard(at,index,event.prompt||check.prompt||prompts[Number(index)]||'',answer,expected,status)});seenAttempts.add(index+'_'+at);
    seenEvents.add(String(eventId));
   });
   for(const [index,item] of Object.entries(entry.errorItems||{})){
    const at=Number(item?.lastWrongAt)||0,answer=String(item?.submittedAnswer||'').trim();
    if(!at||!answer||seenAttempts.has(String(index)+'_'+at))continue;
    const check=checks[String(index)]||{},expected=item?.answer||check.accepted||refereeExpectedAnswers(id,index),status=item?.resolved?'🔁 Falsch – später korrigiert':'❌ Falsch – noch nicht korrigiert';
    answerRows.push({at,html:answerCard(at,index,item?.prompt||check.prompt||prompts[Number(index)]||'',answer,expected,status)});seenAttempts.add(String(index)+'_'+at);
   }
   for(const [index,check] of Object.entries(checks)){
    if(!check?.attempted||!String(check.submittedAnswer||'').trim()||(check.eventId&&seenEvents.has(String(check.eventId))))continue;
    const at=Number(check.checkedAt)||0,status=check.correct===true?'✅ Richtig':check.correct===false?'❌ Falsch – noch nicht korrigiert':'Geprüft';
    answerRows.push({at,html:answerCard(at,index,check.prompt||prompts[Number(index)]||'',String(check.submittedAnswer).trim(),check.accepted||refereeExpectedAnswers(id,index),status)});
   }
   for(let index=0;index<answers.length;index++){
    const answer=String(answers[index]||'').trim(),at=Number(draftTimes[index])||Number(live.updatedAt)||0;
    if(!answer||at<=(latestCheckAtByIndex[String(index)]||0))continue;
    const latestEntry=events.filter(([,event])=>String(event.index)===String(index)).sort((a,b)=>(Number(b[1].checkedAt)||Number(b[1].eventAt)||0)-(Number(a[1].checkedAt)||Number(a[1].eventAt)||0))[0],latest=latestEntry?.[1],check=checks[String(index)]||{};
    const expected=latest?.accepted||check.accepted||refereeExpectedAnswers(id,index),status=refereeDraftAutoStatus(id,index,answer)||'✍️ Noch nicht geprüft';answerRows.push({at,html:answerCard(at,index,prompts[index]||latest?.prompt||check.prompt||'',answer,expected,status)});
   }
   answerRows.sort((a,b)=>b.at-a.at);
   const isFrenchExercise=id.startsWith('french_');
   const frenchErrorRows=isFrenchExercise?errors.map(([index,item])=>{
    const matchingCheck=Object.values(checks).find(check=>String(check?.prompt||'')===String(item?.prompt||'')&&Number(check?.updatedAt||0)===Number(item?.lastWrongAt||0));
    const submitted=submittedForIndex(index),expected=String(item?.answer||matchingCheck?.accepted?.join(' / ')||'Keine Lösung gespeichert');
    if(!submitted)return '';
    return '<div class="live-error-item"><strong>'+esc(item?.prompt||'Aufgabe')+'</strong><p><strong>Antwort von '+esc(name)+':</strong> '+esc(submitted)+'</p><p><strong>Richtige Antwort:</strong> '+esc(expected)+'</p><p class="'+(item?.resolved?'good':'error')+'">'+(item?.resolved?'✅ Später richtig wiederholt':'❌ Noch offen')+'</p></div>';
   }).join(''):'';
   const errorReview=isFrenchExercise&&frenchErrorRows?'<details class="live-answer-details french-error-review"><summary>Fehler ansehen · '+errors.length+'</summary>'+frenchErrorRows+'</details>':'';
   const answerList=answerRows.length?'<details class="live-answer-details" data-live-key="answers-'+esc(name)+'-'+esc(id)+'"><summary>Eingaben ansehen · '+answerRows.length+'</summary><div class="live-answer-card-list">'+answerRows.map(row=>row.html).join('')+'</div></details>':'';
   const answerDetails=(isFrenchExercise?errorReview:'')+answerList;
   if((id.startsWith('english_')||id.startsWith('math_'))&&activityDateKeys(when).dayKey===currentDayKey){
    const draftWorkedToday=answers.some((answer,index)=>String(answer||'').trim()&&isTodayAt(draftTimes[index]));
    const checkedToday=Object.values(checks).some(check=>check?.attempted===true&&String(check?.submittedAnswer||'').trim()&&isTodayAt(check.checkedAt));
    const eventWorkedToday=events.some(([,event])=>String(event?.submittedAnswer||'').trim()&&isTodayAt(Number(event.checkedAt)||Number(event.eventAt)||0));
    const wrongToday=Object.values(entry.errorItems||{}).some(item=>String(item?.submittedAnswer||'').trim()&&isTodayAt(item.lastWrongAt));
    const enteredAnswerToday=answerRows.some(row=>isTodayAt(row.at));
    const liveWorkedToday=(Number(live.done)||0)>0&&isTodayAt(live.updatedAt||when);
    if(!draftWorkedToday&&!enteredAnswerToday&&!checkedToday&&!eventWorkedToday&&!wrongToday&&!liveWorkedToday)continue;
   }
   rows.push({name,id,what,when,errorText,improvedText,answerDetails,errorReview:!!errorReview});
  }
 }
 rows.sort((a,b)=>b.when-a.when);
 if(!rows.length)return '<p class="muted">Noch keine gespeicherten Lernaktivitäten.</p>';
 return '<div class="live-simple-list"><div class="live-simple-head"><span>Was</span><span>Wann</span><span>Fehler</span><span>Verbessert?</span></div>'+rows.map(row=>'<div class="live-simple-row"><span class="live-simple-what" data-label="Was">'+esc(row.what)+'</span><span data-label="Wann">'+evaluationDate(row.when)+'</span><span data-label="Fehler">'+esc(row.errorText)+(row.errorReview?row.answerDetails:'')+'</span><span data-label="Verbessert?">'+esc(row.improvedText)+'</span></div>'+(row.errorReview?'':row.answerDetails?'<div class="live-simple-answer-row">'+row.answerDetails+'</div>':'')).join('')+'</div>';
}

function renderDashboard(englishEntries,mathEntries,activityData={},seriesData={}){
 const visibleNames=liveChildFilter==='all'?SOLO_NAMES:SOLO_NAMES.includes(liveChildFilter)?[liveChildFilter]:SOLO_NAMES;
 const liveScrollTop=window.scrollY||0;
 const liveOpenDetails=new Set([...app.querySelectorAll('details[open]')].map(el=>el.dataset.liveKey||el.id).filter(Boolean));
 const newest=(entries,includeFourth=false)=>{const latest={};for(const perDevice of Object.values(entries||{}))for(const [name,perBattle] of Object.entries(perDevice||{}))if(SOLO_NAMES.includes(name))for(const [battle,v] of Object.entries(perBattle||{})){if(!/^battle[123]$/.test(battle)&&!(includeFourth&&['battle4','battle5','battle6'].includes(battle)))continue;if(!v||typeof v!=='object')continue;const k=name+':'+battle;if(!latest[k]||Number(v.updatedAt)>Number(latest[k].updatedAt))latest[k]=v;}return latest;};
 const english=newest(englishEntries),math=newest(mathEntries,true),now=Date.now();
 const evaluationTable=(headers,rows,minWidth=540)=>{const labeledRows=rows.replace(/<tr>(.*?)<\/tr>/gs,(_,row)=>{let cell=0;return '<tr>'+row.replace(/<td(?=[\s>])/g,()=>'<td data-label=\"'+esc(headers[++cell]||'Details')+'\"')+'</tr>';});return '<div class=\"live-evaluation-wrap\" style=\"overflow-x:auto\"><table class=\"live-evaluation-table\" style=\"width:100%;min-width:'+minWidth+'px;text-align:left\"><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+labeledRows+'</tbody></table></div>';};
 const sections=[['Rationale Zahlen',math,true]].map(([heading,latest,isMath])=>{
  if(isMath){
   const colors=['#7dd3fc','#62e2c2','#ffd166','#fda4af'];
   const topics=[1,2,3,4].map(b=>{
    const total=b===4?20:30;
    const people=visibleNames.map(name=>{
     const p=latest[name+':battle'+b],done=p?Math.min(total,Number(p.done)||0):0,errors=Object.entries(p?.mistakes||{}).filter(([,count])=>Number(count)>0),errorCount=errors.reduce((sum,[,count])=>sum+Number(count||0),0),percent=total?Math.round(done/total*100):0;
     const errorDetails=errors.length?'<details class="fraction-errors" data-live-key="rational-errors-'+b+'-'+name+'"><summary>Fehler ansehen · '+errorCount+'</summary>'+errors.map(([index,count])=>{if(b===4)return '<div class="fraction-error-item"><strong>Karte '+(Number(index)+1)+'</strong><p>'+Number(count)+'× zum Wiederholen markiert</p></div>';const q=MATH_BATTLES[b-1]?.[Number(index)];return q?'<div class="fraction-error-item"><strong>'+esc(q.q)+'</strong><p><strong>Richtige Lösung:</strong> '+esc(q.options[q.correct])+'</p><p class="muted">'+Number(count)+'× falsch</p></div>':'';}).join('')+'</details>':'<p class="muted small" style="margin:7px 0 0">Keine Fehler online erfasst.</p>';
     return {name,p,done,percent,errorCount,errorDetails};
    });
    const compact=people.map(({name,p,done,errorCount})=>'<span class="fraction-kpi">'+esc(name)+' '+(p?done+'/'+total:'–')+(errorCount?' · ❌'+errorCount:'')+'</span>').join('');
    const children=people.map(({name,p,done,percent,errorDetails})=>'<div class="player fraction-child"><div class="row"><strong>'+esc(name)+' '+(p&&Date.now()-Number(p.updatedAt||0)<90000?'🟢':'⚪')+'</strong><span>'+(p?done+'/'+total+' · '+(Number(p.score)||0)+' Punkte'+(p.finished?' · fertig':''):'Noch keine Online-Daten')+'</span></div>'+(p?'<div class="bar"><div class="fill" style="width:'+percent+'%"></div></div>':'')+activityCounts(activityData,name,[b===4?'math_rational_cards':`math_rational_battle${b}`])+errorDetails+'</div>').join('');
    return '<details class="fraction-topic math-topic" style="--fraction-accent:'+colors[b-1]+'" data-live-key="rational-topic-'+b+'"><summary><span class="fraction-title">'+RATIONAL_MATH_TITLES[b-1]+'</span><div class="fraction-kpis">'+compact+'</div></summary><div class="fraction-children">'+children+'</div></details>';
   }).join('');
   return '<div class="live-topic-group rational-topic-group"><h3>🔢 Rationale Zahlen</h3><p class="muted small">Klasse 7 · NRW</p>'+topics+'</div>';
  }
  const battleNumbers=isMath?[1,2,3,4]:[1,2,3],totalFor=b=>isMath&&b===4?20:30,totalPossible=battleNumbers.reduce((n,b)=>n+totalFor(b),0);
  const rows=visibleNames.map(name=>{const records=battleNumbers.map(b=>latest[name+':battle'+b]);const recent=records.some(v=>v&&now-Number(v.updatedAt||0)<90000);const cells=records.map((v,i)=>{const battle=battleNumbers[i],total=totalFor(battle),activityId=isMath?(battle===4?'math_rational_cards':`math_rational_battle${battle}`):`english_vocab_battle${battle}`,progress=v?`${Math.min(total,Number(v.done)||0)}/${total} · ${Number(v.score)||0} P`:'–';return `${progress}${activityCounts(activityData,name,[activityId])}`;});const done=records.reduce((n,v,i)=>n+Math.min(totalFor(battleNumbers[i]),Number(v?.done)||0),0),points=records.reduce((n,v)=>n+(Number(v?.score)||0),0);return `<tr><th style="padding:10px 6px">${esc(name)} ${recent?'🟢':'⚪'}</th>${cells.map(x=>`<td>${x}</td>`).join('')}<td><strong>${done}/${totalPossible}</strong><br>${points} P</td></tr>`;}).join('');
  const battleHeadings=battleNumbers.map(b=>`<th>${isMath&&b===4?'Battle 4 · Übung 4':`Battle ${b}`}</th>`).join('');
  const table=`<div style="overflow-x:auto"><table style="width:100%;min-width:${isMath?590:490}px;text-align:left"><thead><tr><th>Kind</th>${battleHeadings}<th>Gesamt</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  const details=visibleNames.map(name=>{const records=battleNumbers.map(b=>latest[name+':battle'+b]);const content=records.map((v,index)=>{const battle=battleNumbers[index],total=totalFor(battle),label=isMath&&battle===4?'Battle 4 · Übung 4':'Battle '+battle;const summary=`<p><strong>${label}:</strong> ${v?`${Math.min(total,Number(v.done)||0)}/${total} · ${Number(v.score)||0} Punkte`:'Noch keine Online-Daten'}</p>`;let mistakes='';if(isMath&&battle===4){mistakes=Object.entries(v?.mistakes||{}).map(([i,count])=>`<div class="player">Karte ${Number(i)+1} · ${Number(count)||0}× zum Wiederholen markiert</div>`).join('');}else if(isMath){mistakes=Object.entries(v?.mistakes||{}).map(([i,count])=>{const q=MATH_BATTLES[battle-1]?.[Number(i)];return q?`<div class="player">${esc(q.q)} → <strong>${esc(q.answerText)}</strong> · ${Number(count)||0}× falsch</div>`:'';}).join('');}else{mistakes=mistakeRows(battle-1,v?.mistakes).map(x=>`<div class="player">${esc(x.word)} – ${esc(x.translation)} · ${x.count}× falsch</div>`).join('');}return `<p><strong>${label} · Fehlerliste</strong></p>`+(mistakes||'<p class="muted">Keine Fehler online erfasst.</p>');}).join('');return `<details class="player" data-live-key="progress-${isMath?'math':'english'}-${name}"><summary><strong>${esc(name)}</strong> · Ergebnisse und Fehlerliste</summary>${content}</details>`;}).join('');
  const panelBody=`<p class="muted">Erledigte Aufgaben / 30 · Punkte</p>${table}<h3>Fehlerlisten und Einzelheiten</h3>${details}`;
  return livePanel(heading,panelBody,isMath?'live-math-rational':'live-english-battles',isMath?'#c4b5fd':'#7dd3fc');
 });
 const fractionProgress=`<style>
.dashboard-subject{padding:0;margin:16px 0;border-radius:20px;overflow:hidden;border:1px solid #536986}
.dashboard-subject.english-main{border-left:8px solid #67d8e8;background:linear-gradient(145deg,#223b53,#1b2b42)}
.dashboard-subject.math-main{border-left:8px solid #a88cf2;background:linear-gradient(145deg,#302f55,#1d2b43)}
.dashboard-subject>summary{display:grid;grid-template-columns:48px minmax(0,1fr) 28px;align-items:center;gap:12px;padding:19px 18px;cursor:pointer;list-style:none;font-size:25px;font-weight:850}
.dashboard-subject>summary::-webkit-details-marker{display:none}
.dashboard-subject>summary:after{content:'＋';font-size:28px;color:#67d8e8;justify-self:end}
.dashboard-subject.math-main>summary:after{color:#c4a5ff}
.dashboard-subject[open]>summary:after{content:'−'}
.dashboard-subject-icon{display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:#173248;font-size:27px}
.math-main .dashboard-subject-icon{background:#292546}
.dashboard-subject.english-main>summary strong{color:#8cebd8}
.dashboard-subject.math-main>summary strong{color:#d0b8ff}
.dashboard-subject-hint{grid-column:2;display:block;margin-top:-8px;color:#c8d5e5;font-size:15px;font-weight:500;line-height:1.35}
.dashboard-subject-content{padding:0 12px 12px}.dashboard-subject-content>details{display:block;width:100%;margin:0 0 10px}.live-classworks>details{display:block;width:100%;margin:10px 0}.live-topic-group{margin:16px 0 22px}.live-topic-group>h3{font-size:20px;margin:0 4px 8px;color:#d8e6f7}.live-topic-group>p{margin:0 4px 10px}
.dashboard-child-buttons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:15px 0 4px}.dashboard-child-buttons button{min-height:54px;font-size:18px;background:#24344a;color:#f2f5fa;border:1px solid #52647c}.dashboard-child-buttons button[aria-pressed="true"]{background:linear-gradient(135deg,#218e91,#25628e);border-color:#75e6dc;box-shadow:0 0 14px rgba(48,239,255,.2)}.dashboard-tab-buttons{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.dashboard-tab-buttons button{min-height:58px;font-size:18px;background:#26384d;color:#eef4fb;border:2px solid #40546c}.dashboard-tab-buttons button[aria-pressed="true"]{background:linear-gradient(135deg,#19a7a6,#167b9f);border-color:#72e5dc;color:#fff;box-shadow:0 0 16px rgba(48,239,255,.22)}.dashboard-tab-buttons button[data-dashboard-subject="math"][aria-pressed="true"]{background:linear-gradient(135deg,#7657c8,#48419c);border-color:#c5adff}.dashboard-tab-panel[hidden]{display:none!important}.dashboard-subject-heading{margin:0 0 12px;padding:12px 14px;border-radius:13px;background:#233248;color:#f2f5fa;font-size:21px}
.live-activity-card{padding:14px;border-left:4px solid #58c5bb!important;background:#19283b!important}.live-activity-card>h3{margin:0 0 8px;color:#f2f5fa;font-size:18px}.live-child-activity{padding:10px 0;border-top:1px solid #34445b}.live-activity-latest{display:grid;grid-template-columns:minmax(74px,105px) minmax(0,1fr);gap:8px;align-items:start}.live-activity-latest>strong{color:#f2f5fa}.live-activity-latest>span{overflow-wrap:anywhere}.live-activity-history{margin:7px 0 0 105px}.live-activity-history>summary{cursor:pointer;color:#b8c4d5;font-size:13px}.live-activity-item{padding:8px 0;border-top:1px solid #2d3c50}.live-activity-item .row{align-items:flex-start}.live-activity-item .row>span{text-align:right;white-space:nowrap;color:#b8c4d5;font-size:12px}
.live-panel{border-left:5px solid var(--live-accent);padding:14px}
.live-panel>summary{display:flex;align-items:center;gap:10px;cursor:pointer;list-style:none}
.live-panel>summary::-webkit-details-marker{display:none}
.live-panel>summary:after{content:'＋';margin-left:auto;font-size:20px;color:var(--live-accent)}
.live-panel[open]>summary:after{content:'−'}
.live-panel>summary strong{font-size:16px;color:var(--live-accent)}
.live-panel-content{padding-top:8px}
.live-panel-content h3{font-size:17px;margin:14px 0 8px}
.live-panel-content .player{padding:10px 11px;margin:7px 0;font-size:15px}
.live-panel-content table{font-size:14px;border-collapse:collapse}
.live-panel-content th,.live-panel-content td{padding:7px 5px;border-bottom:1px solid #40536e}
.live-activity-mobile{display:none}.live-activity-mobile-card{padding:13px 12px;margin:10px 0;border:1px solid #40536e;border-radius:13px;background:#17263a;min-width:0}.live-activity-mobile-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.live-activity-mobile-top strong{font-size:17px;color:#f2f5fa}.live-activity-mobile-top time{font-size:14px;color:#d0d9e7;text-align:right;white-space:nowrap}.live-activity-mobile-card h4{font-size:17px;line-height:1.35;margin:8px 0;color:#fff;overflow-wrap:anywhere}.live-activity-mobile-state{margin:5px 0;color:#dce7f5;line-height:1.4}.live-activity-mobile-details{display:grid;gap:6px;margin-top:8px}.live-activity-mobile-details details{padding-top:7px;border-top:1px solid #34445b}.live-activity-mobile-details summary{cursor:pointer;color:#b8c4d5;font-size:14px;line-height:1.4}.live-activity-mobile-details .live-error-item{overflow-wrap:anywhere}.live-activity-mobile-details .live-session-history p{overflow-wrap:anywhere}
@media(max-width:700px){.live-activity-card{padding:12px!important}.live-activity-desktop{display:none!important}.live-activity-mobile{display:block}.live-activity-card>p{font-size:14px;line-height:1.4}.live-activity-mobile-card{padding:12px 10px}.live-activity-mobile-top time{font-size:13px}.live-activity-mobile-card h4{font-size:16px}}
.fraction-dashboard>summary{display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer;list-style:none}
.fraction-dashboard>summary::-webkit-details-marker,.fraction-topic>summary::-webkit-details-marker,.fraction-errors>summary::-webkit-details-marker{display:none}
.fraction-dashboard>summary:after{content:'＋';font-size:20px;color:#62e2c2}
.fraction-dashboard[open]>summary:after{content:'−'}
.rational-dashboard{border-left-color:#c4b5fd;background:linear-gradient(135deg,#2c3c56,#1c2a40)}.rational-dashboard>summary strong,.rational-dashboard>summary:after{color:#c4b5fd}
.english-dashboard{border-left-color:#7dd3fc;background:linear-gradient(135deg,#24334b,#1b2940)}.english-dashboard>summary strong{color:#7dd3fc}.english-dashboard>summary:after{color:#7dd3fc}
.fraction-dashboard{border-left:5px solid #57d9c6;background:linear-gradient(135deg,#2c3c56,#1c2a40)}.fraction-dashboard>summary strong{font-size:19px;color:#76e4d3}
.fraction-dashboard>summary span{font-size:14px;color:#c5c0e2;white-space:nowrap}
.live-subject{margin:14px 0;border-radius:18px;min-height:74px;padding:17px 16px}
.live-subject>summary strong{font-size:21px}
.live-subject>summary span{font-size:15px}
.rational-overview{border-left-color:#c4b5fd;background:linear-gradient(135deg,#2c3c56,#1c2a40)}
.rational-overview>summary strong,.rational-overview>summary:after{color:#c4b5fd}
.proportional-overview{border-left-color:#62e2c2;background:linear-gradient(135deg,#234b57,#1c2a40)}
.proportional-overview>summary strong,.proportional-overview>summary:after{color:#62e2c2}
.english-dashboard.live-subject{border-left-color:#7dd3fc}
.live-reset{margin-top:20px;border-left:5px solid #fda4af;background:#202d43;border-radius:15px;padding:14px}
.live-reset>summary{display:flex;align-items:center;gap:10px;cursor:pointer;list-style:none}
.live-reset>summary::-webkit-details-marker{display:none}
.live-reset>summary:after{content:'＋';margin-left:auto;color:#fda4af;font-size:20px}
.live-reset[open]>summary:after{content:'−'}
.live-reset>summary strong{color:#fda4af;font-size:16px}
.live-reset-content{padding-top:8px}
.fraction-topic{margin:10px 0;background:#30415d;border:1px solid #435770;border-left:5px solid var(--fraction-accent,#62e2c2);border-radius:13px;overflow:hidden}
.fraction-topic>summary{padding:12px;cursor:pointer;list-style:none;font-weight:800}.fraction-title{display:block;padding-right:20px;color:var(--fraction-accent,#fff);font-size:17px}
.fraction-topic>summary:after{content:'＋';float:right;color:#62e2c2}
.fraction-topic[open]>summary:after{content:'−'}
.fraction-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px}
.fraction-kpi{background:#1c2a40;border-radius:8px;border-top:2px solid var(--fraction-accent,#62e2c2);padding:5px 4px;text-align:center;font-size:12px;font-weight:600;color:#e5e1f5;white-space:nowrap}
.fraction-children{padding:0 9px 9px}
.fraction-child{padding:10px;margin:7px 0;background:#1c2a40}
.fraction-child .row{font-size:14px;gap:6px}
.fraction-child .bar{height:6px;margin-top:7px}.fraction-child .fill{background:var(--fraction-accent,#62e2c2)}
.fraction-errors{margin-top:7px;padding:7px 9px;background:#30415d;border-radius:9px}
.fraction-errors>summary{cursor:pointer;font-size:14px;font-weight:750;list-style:none}
.fraction-error-item{padding:9px 0;border-top:1px solid #435770;font-size:14px}
.activity-inline{display:block;color:#c7d5e7;font-size:15px;line-height:1.4;font-weight:650;margin-top:4px}.activity-overview{padding:clamp(16px,4vw,24px)}.activity-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.activity-overview h2{font-size:clamp(24px,5.5vw,30px);margin-bottom:6px}.activity-overview label{display:block;font-size:18px;font-weight:750;margin-top:15px}.activity-overview select{font-size:20px;min-height:56px;margin-top:6px}.activity-heading p{font-size:17px;margin:0}.activity-reset-note{flex:0 0 auto;border:1px solid #62e2c2;border-radius:12px;padding:8px 10px;color:#8cebd8;font-size:15px;font-weight:750}.activity-highlights{display:grid;grid-template-columns:1fr;gap:10px;margin:14px 0}.activity-highlight{background:#1c2a40;border:1px solid #435770;border-left:5px solid #78d7ff;border-radius:12px;padding:12px}.activity-highlight.pending{border-left-color:#ffd166}.activity-highlights h3{font-size:20px;margin:2px 0 9px}.activity-highlights ul{list-style:none;padding:0;margin:0}.activity-highlights li{display:grid;grid-template-columns:auto 1fr auto;align-items:start;gap:7px;margin:8px 0;font-size:16px;line-height:1.35}.activity-highlights li strong{color:#fff}.activity-highlights li time{color:#c3cfdf;font-size:15px;white-space:nowrap}.activity-help{font-size:16px;color:#d6e0ed;margin:12px 0}.activity-group{margin:10px 0;padding:0;border-left:6px solid var(--activity-accent,#62e2c2);overflow:hidden}.activity-group>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:15px;cursor:pointer;list-style:none;font-size:19px;line-height:1.3}.activity-group>summary::-webkit-details-marker{display:none}.activity-group>summary:after{content:'＋';font-size:24px;color:var(--activity-accent,#62e2c2);line-height:1}.activity-group[open]>summary:after{content:'−'}.activity-group>summary span{font-size:15px;color:#d3dced;white-space:nowrap}.activity-table-wrap{width:100%;overflow-x:auto;border-top:1px solid #40546e}.activity-table{width:100%;border-collapse:separate;border-spacing:0;min-width:540px;font-size:17px}.activity-table thead{background:#20334b;background:color-mix(in srgb,var(--activity-accent,#62e2c2) 20%,#17243a)}.activity-table th,.activity-table td{padding:13px 10px;text-align:left;border-bottom:1px solid #40546e;vertical-align:middle}.activity-table thead th{color:#f3f6fb;font-weight:800;font-size:16px}.activity-table tbody tr:nth-child(even){background:#202f47}.activity-table tbody tr:nth-child(odd){background:#263750}.activity-name{font-weight:750;color:#fff;white-space:nowrap}.activity-exercise{font-weight:500;min-width:175px}.activity-exercise strong{display:block;font-size:17px;line-height:1.35}.activity-state{display:inline-block;margin-top:5px;color:#c3cfdf;font-size:14px}.activity-state.is-open{color:#
ffd166;font-weight:750}.activity-state.is-done{color:#8cebd8;font-weight:750}.activity-count{text-align:center!important;white-space:nowrap}.activity-count strong{display:inline-block;min-width:45px;padding:5px 9px;border-radius:9px;background:#18263b;color:var(--activity-accent,#62e2c2);font-size:20px}.activity-mobile-label{display:none}.activity-last{color:#d5dfed;font-size:15px;white-space:nowrap}@media(max-width:480px){.activity-heading{display:block}.activity-reset-note{display:inline-block;margin-top:8px}.activity-highlights li{grid-template-columns:1fr auto}.activity-highlights li span{grid-column:1/-1;grid-row:2}.activity-overview select{font-size:19px}.activity-group>summary{font-size:18px;padding:13px}.activity-table{min-width:0;display:block;font-size:16px}.activity-table thead{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.activity-table tbody{display:grid;gap:9px;padding:10px}.activity-table tbody tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:#263750!important;border:1px solid #40546e;border-radius:12px;overflow:hidden}.activity-table tbody th,.activity-table tbody td{border:0;padding:10px 9px}.activity-name,.activity-exercise{grid-column:1/-1}.activity-name{background:#1c2a40;color:var(--activity-accent,#62e2c2);padding-bottom:4px!important}.activity-exercise{min-width:0;background:#1c2a40;padding-top:4px!important}.activity-exercise strong{font-size:17px}.activity-state{font-size:14px}.activity-mobile-label{display:block;color:#c3cfdf;font-size:13px;line-height:1.2;margin-bottom:3px}.activity-count{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}.activity-count strong{font-size:19px;padding:5px}.activity-last{grid-column:1/-1;white-space:normal;border-top:1px solid #40546e!important;font-size:14px}}
@media(max-width:390px){.fraction-dashboard>summary strong{font-size:19px}.fraction-kpi{font-size:11px}.live-subject>summary span{font-size:13px}}

.dashboard-subject{margin:14px 0!important;border:1px solid #34445b!important;border-left:4px solid #67d8d0!important;border-radius:16px!important;background:#172235!important;box-shadow:0 8px 22px rgba(0,0,0,.16)!important}
.dashboard-subject.math-main{border-left-color:#b9a7f5!important;background:#172235!important}
.dashboard-subject>summary{grid-template-columns:42px minmax(0,1fr) 24px!important;gap:12px!important;padding:17px 18px!important;font-size:20px!important;color:#f2f5fa!important}
.dashboard-subject>summary:after,.dashboard-subject.math-main>summary:after{color:#9fb1c5!important;font-size:22px!important}
.dashboard-subject-icon,.math-main .dashboard-subject-icon{width:42px;height:42px;border-radius:12px;background:#233648!important;font-size:23px}
.dashboard-subject.english-main>summary strong,.dashboard-subject.math-main>summary strong{color:#f2f5fa!important}
.dashboard-subject-hint{margin-top:-5px!important;color:#b8c4d5!important;font-size:13px!important}
.dashboard-subject-content{padding:6px 14px 14px!important;border-top:1px solid #34445b}
.dashboard-subject-content>details,.live-classworks>details{border-radius:13px!important}
.live-panel,.fraction-dashboard,.live-subject,.fraction-topic,.live-reset{border:1px solid #34445b!important;border-left:4px solid #568e93!important;border-radius:13px!important;background:#19283b!important;box-shadow:none!important}
.rational-dashboard,.rational-overview,.proportional-overview{border-left-color:#9180c6!important;background:#19283b!important}
.live-panel>summary,.fraction-dashboard>summary,.fraction-topic>summary{padding:12px 14px!important;gap:10px!important}
.live-panel>summary strong,.fraction-dashboard>summary strong,.fraction-topic .fraction-title,.live-reset>summary strong{color:#e6edf5!important;font-size:16px!important}
.live-panel>summary:after,.fraction-dashboard>summary:after,.live-reset>summary:after{color:#a9b9ca!important}
.live-panel-content,.fraction-children,.live-reset-content{padding:10px 14px 14px!important;border-top:1px solid #34445b}
.live-topic-group{margin:18px 0!important;padding:14px!important;border:1px solid #34445b;border-radius:14px;background:#142033}
.live-topic-group>h3{margin:0 2px 7px!important;color:#e6edf5!important;font-size:18px!important;text-shadow:none!important}
.live-topic-group>p{margin:0 2px 12px!important}
.fraction-kpis{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}.fraction-kpi{padding:4px 8px;border:1px solid #3b5067;border-radius:20px;background:#203149;color:#cfdae6;font-size:12px}
.fraction-child,.live-panel-content .player,.dashboard-subject .player{padding:11px 12px!important;border:1px solid #35475d!important;border-radius:11px!important;background:#1c2a3d!important;box-shadow:none!important}
.live-panel-content table{border-collapse:separate!important;border-spacing:0!important;overflow:hidden;border:1px solid #34445b;border-radius:10px;font-size:13px!important}
.live-panel-content th,.live-panel-content td{padding:9px 8px!important;border-bottom:1px solid #34445b!important;vertical-align:top}
.live-panel-content thead{background:#233248}.live-panel-content tr:last-child th,.live-panel-content tr:last-child td{border-bottom:0!important}
.live-panel-content h3{color:#e6edf5!important;text-shadow:none!important}
.live-reset{border-left-color:#b77d83!important}.live-reset>summary strong{color:#e6c2c5!important}
@media(max-width:700px){.live-activity-latest{grid-template-columns:1fr;gap:3px}.live-activity-history{margin-left:0}.dashboard-subject>summary{grid-template-columns:38px minmax(0,1fr) 20px!important;padding:14px 12px!important;font-size:18px!important}.dashboard-subject-icon,.math-main .dashboard-subject-icon{width:38px;height:38px}.dashboard-subject-hint{font-size:12px!important}.dashboard-subject-content{padding:5px 9px 10px!important}.fraction-dashboard>summary,.fraction-topic>summary{align-items:flex-start!important;flex-wrap:wrap}.fraction-kpis{justify-content:flex-start}.live-panel-content{overflow-x:auto}.live-panel-content table{font-size:12px!important}.live-panel-content th,.live-panel-content td{padding:7px 6px!important}}
.live-evaluation-table{border-collapse:separate!important;border-spacing:0!important;overflow:hidden;border:1px solid #34445b;border-radius:10px;font-size:14px!important;background:#19283b}
.live-evaluation-table thead{background:#233248}
.live-evaluation-table th,.live-evaluation-table td{padding:9px 8px!important;border-bottom:1px solid #34445b!important;vertical-align:top}
.live-evaluation-table th:first-child{white-space:nowrap}
.live-evaluation-table tr:last-child th,.live-evaluation-table tr:last-child td{border-bottom:0!important}
.live-evaluation-table .activity-inline{font-size:13px;line-height:1.35}
.live-evaluation-table details>summary{cursor:pointer;color:#b8c4d5;font-size:13px}
@media(max-width:700px){.live-evaluation-wrap{overflow:visible!important}.live-evaluation-table{display:block;width:100%!important;min-width:0!important;border:0!important;background:transparent!important;overflow:visible!important;font-size:14px!important}.live-evaluation-table thead{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}.live-evaluation-table tbody{display:grid;gap:10px}.live-evaluation-table tr{display:block;padding:10px 12px;border:1px solid #39805d;border-radius:12px;background:linear-gradient(145deg,#15583b,#0b3e2c)}.live-evaluation-table th,.live-evaluation-table td{display:block;padding:5px 0!important;border:0!important;white-space:normal!important;overflow-wrap:anywhere}.live-evaluation-table th:first-child{font-size:16px!important;color:#d8ffea}.live-evaluation-table td:before{content:attr(data-label);display:block;margin:0 0 3px;color:#b9dec8;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.evaluation-topic .live-evaluation-table{min-width:0!important}} </style><div class="live-topic-group fraction-topic-group"><h3>➗ Bruchrechnung</h3><p class="muted small">Klasse 7 · NRW · Fortschritt und Fehler je Kind.</p>${FRACTION_MODULES.map((m,topicIndex)=>{const accentColors=['#7dd3fc','#62e2c2','#ffd166','#fda4af','#c4b5fd','#ffcb87','#62e2c2'];const topicPeople=visibleNames.map(name=>{const p=latestNamedProgress(mathEntries,name,'fraction_'+m.id),active=p&&Date.now()-Number(p.updatedAt||0)<90000,done=p?Math.min(m.questions.length,Number(p.done)||0):0,errors=Object.entries(p?.mistakes||{}).filter(([,count])=>Number(count)>0),errorCount=errors.reduce((sum,[,count])=>sum+Number(count||0),0),percent=m.questions.length?Math.round(done/m.questions.length*100):0;const errorDetails=errors.length?'<details class="fraction-errors" data-live-key="fraction-errors-'+m.id+'-'+name+'"><summary>Fehler ansehen · '+errorCount+'</summary>'+errors.map(([index,count])=>{const q=m.questions[Number(index)];return q?'<div class="fraction-error-item"><strong>'+esc(q.q)+'</strong><p><strong>Richtige Lösung:</strong> '+esc(q.options[q.correct])+'</p><p class="muted" style="white-space:pre-line">'+esc(q.explain)+' · '+Number(count)+'× falsch</p></div>':'';}).join('')+'</details>':'<p class="muted small" style="margin:7px 0 0">Keine Fehler online erfasst.</p>';return {name,p,active,done,percent,errorDetails};});const compact=topicPeople.map(({name,p,done,errorCount})=>'<span class="fraction-kpi">'+esc(name)+' '+(p?done+'/'+m.questions.length:'–')+(errorCount?' · ❌'+errorCount:'')+'</span>').join('');const children=topicPeople.map(({name,p,active,done,percent,errorDetails})=>'<div class="player fraction-child"><div class="row"><strong>'+esc(name)+' '+(active?'🟢':'⚪')+'</strong><span>'+(p?done+'/'+m.questions.length+' · '+(Number(p.score)||0)+' Punkte'+(p.finished?' · fertig':''):'Noch keine Online-Daten')+'</span></div>'+(p?'<div class="bar"><div class="fill" style="width:'+percent+'%"></div></div>':'')+activityCounts(activityData,name,[`math_fraction_${m.id}`])+errorDetails+'</div>').join('');return '<details class="fraction-topic" style="--fraction-accent:'+accentColors[topicIndex%accentColors.length]+'" data-live-key="fraction-topic-'+m.id+'"><summary><span class="fraction-title">'+esc(m.title)+'</span><div class="fraction-kpis">'+compact+'</div></summary><div class="fraction-children">'+children+'</div></details>';}).join('')}`;
 const topicBlock=(title,key,accent,people)=>{
   const rows=people.map(x=>'<tr><th>'+esc(x.name)+'</th><td>'+x.status+(x.activity?'<br>'+x.activity:'')+'</td><td>'+(x.errors||'<span class="muted">Keine Fehler</span>')+(x.liveDetails||'')+'</td></tr>').join('');
   return '<section class="live-topic-group evaluation-topic" data-live-key="'+key+'"><h3>'+title+'</h3>'+evaluationTable(['Kind','Ergebnis / Aufgabenstand','Fehler und Details'],rows,600)+'</section>';
  };
 const grammarTopics=[0,1].map(i=>{const station=i+1,total=GRAMMAR[i].tasks.length,ids=GRAMMAR[i].tasks.map((_,ti)=>'english_grammar_'+station+'_task'+(ti+1)),people=visibleNames.map(name=>{const saved=latestEnglishSeriesResult(seriesData,name,'grammar'+station),legacy=latestNamedProgress(englishEntries,name,'grammarStation'+station),p=saved||legacy,screenshotDone=name==='Luca'?(station===1?4:5):0,storedDone=p?Number(p.done)||0:0,done=Math.min(total,Math.max(storedDone,screenshotDone)),startedTasks=Math.min(total,Math.max(saved?GRAMMAR[i].tasks.filter((_,ti)=>{const task=saved.tasks?.[ti],answers=task?.draftAnswers;return !!task?.finished||(Array.isArray(answers)&&answers.some(value=>String(value||'').trim()));}).length:0,screenshotDone)),errors=Object.entries(legacy?.mistakes||{}).filter(([,n])=>Number(n)>0),errorDetails=errors.length?'<details class="fraction-errors"><summary>Fehler ansehen · '+errors.reduce((n,[,v])=>n+Number(v||0),0)+'</summary>'+errors.map(([index,count])=>{const q=gbQuestions(i)[Number(index)];return q?'<div class="fraction-error-item"><strong>'+esc(q.prompt)+'</strong><p>'+esc(q.accepted?.join(' / ')||q.example||'')+' · '+Number(count)+'× falsch</p></div>':'';}).join('')+'</details>':'<p class="muted small">Keine Fehler online erfasst.</p>',live=saved,liveDetails=live?'<details class="fraction-errors"><summary>Live-Antworten · Aufgaben</summary>'+GRAMMAR[i].tasks.map((task,ti)=>{const result=live.tasks?.[ti],answers=result?.draftAnswers||[],filled=answers.filter(x=>String(x||'').trim()).length,totalFields=answers.length||task.items?.length||task.open?.length||0;return '<div class="fraction-error-item"><strong>'+(result?.finished?'✅ ':'▫️ ')+'Aufgabe '+(ti+1)+' · '+esc(task.title)+'</strong><p>'+(result?.finished?(Number(result.score)||0)+'/'+(Number(result.maxScore)||0)+' Punkte':filled+'/'+totalFields+' Felder live')+'</p>'+ (filled?answers.map((answer,ai)=>String(answer||'').trim()?'<p>'+ (ai+1)+'. '+esc(answer)+'</p>':'').join(''):'')+'</div>';}).join('')+'</details>':'';return {name,p,done,total,errorCount:errors.reduce((n,[,v])=>n+Number(v||0),0),percent:Math.round(done/total*100),active:p&&Date.now()-Number(p.updatedAt||0)<90000,status:screenshotDone>storedDone?done+'/'+total+' Aufgaben geprüft · Screenshot-Nachtrag':saved?done+'/'+total+' Aufgaben geprüft · '+startedTasks+' mit Online-Eingaben · '+(Number(saved.score)||0)+' Punkte':legacy?done+'/'+total+' Aufgaben · '+(Number(legacy.score)||0)+' Punkte':'Noch keine Online-Daten',activity:'<details class="grammar-activity-details"><summary>Aufgabenstatistik ansehen</summary>'+activityBreakdown(activityData,name,ids.map((id,ti)=>({id,title:GRAMMAR[i].tasks[ti].title})))+'</details>',errors:errorDetails,liveDetails};});return topicBlock('Station '+station,'english-grammar-'+station,['#62e2c2','#c4b5fd'][i],people);}).join('');
 const listeningRows=visibleNames.map(name=>{const p=latestNamedProgress(englishEntries,name,'listeningUnit2');return '<tr><th>'+esc(name)+'</th><td>'+(p?Math.min(LISTENING_QUESTIONS.length,Number(p.done)||0)+'/'+LISTENING_QUESTIONS.length+' Aufgaben · '+((Number(p.score)||0)/10)+'/'+LISTENING_TOTAL_POINTS+' Punkte':'Noch keine Online-Daten')+'</td><td>'+activityCounts(activityData,name,['english_listening'])+'</td></tr>';}).join('');
  const listeningProgress=livePanel('🎧 Listening · Unit 2','<p class="muted">Activity weekend in Cardiff · Lernübung</p>'+evaluationTable(['Kind','Fortschritt','Bearbeitungen'],listeningRows,520),'live-english-listening','#ffd166');
  const readingRows=visibleNames.map(name=>{const p=latestNamedProgress(englishEntries,name,'readingCardiff'),questionTotal=Math.max(1,Number(p?.total)||READING_QUIZ.length),textTotal=Math.max(1,Number(p?.writingTotal)||READING_TEXT_TASKS.length),d=p?.draft,details=d?'<details><summary>Aktuelle Antworten ansehen</summary><p>Überschriften: '+((d.matches||[]).map((x,i)=>x?(i+1)+': '+esc(x):'').filter(Boolean).join(' · ')||'Noch keine')+'</p><p>Aussagen: '+((d.truth||[]).map((x,i)=>x?(i+1)+': '+esc(x):'').filter(Boolean).join(' · ')||'Noch keine')+'</p>'+((d.answers||[]).map((x,i)=>'<p>Schreibaufgabe '+(i+1)+': '+esc(x||'Noch keine Antwort')+'</p>').join(''))+'<p>Guestbook: '+esc(d.guestbook||'Noch keine Antwort')+'</p></details>':'';return '<tr><th>'+esc(name)+'</th><td>'+(p?Math.min(questionTotal,Number(p.done)||0)+'/'+questionTotal+' Fragen · '+(Number(p.score)||0)+' P · Texte '+Math.min(textTotal,Number(p.writingDone)||0)+'/'+textTotal+(p.finished?' · abgeschlossen':' · Zwischenstand live'):'Noch keine Online-Daten')+'</td><td>'+activityCounts(activityData,name,['english_reading'])+details+'</td></tr>';}).join('');
  const readingProgress=livePanel('📖 Reading · A trip to Cardiff Castle','<p class="muted">Solo-Fortschritt aus der Cardiff-Castle-Leseübung</p>'+evaluationTable(['Kind','Fortschritt','Antworten / Bearbeitungen'],readingRows,600),'live-english-reading','#fda4af');
  const writingRows=visibleNames.map(name=>{const p=latestNamedProgress(englishEntries,name,'writingUnit2'),battle=latestNamedProgress(englishEntries,name,'writingBattleUnit2'),active=p?.active&&Date.now()-Number(p.updatedAt||0)<90000,drafts=p?.drafts||{},details=Object.entries(drafts).filter(([,x])=>x?.started||x?.text||x?.plan).map(([id,x])=>{const task=WRITING_TASKS.find(t=>t.id===id);return '<details><summary>'+esc(task?.title||id)+' · Zwischenstand live</summary>'+(x.plan?'<p><strong>Stichpunkte:</strong><br>'+esc(x.plan).replace(/\\n/g,'<br>')+'</p>':'')+'<p><strong>Text:</strong><br>'+esc(x.text||'Noch kein Text').replace(/\\n/g,'<br>')+'</p></details>';}).join('');return '<tr><th>'+esc(name)+'</th><td>'+(p?Math.min(WRITING_TASKS.length,Number(p.done)||0)+'/'+WRITING_TASKS.length+' abgeschlossen · '+(Number(p.started)||0)+' begonnen'+(active?' · 🟢 lernt: '+esc(p.currentTask||'Writing'):''):'Noch kein Solo-Fortschritt')+(battle?' · Battle '+Math.min(WRITING_BATTLE.length,Number(battle.done)||0)+'/'+WRITING_BATTLE.length:'')+'</td><td>'+activityBreakdown(activityData,name,WRITING_TASKS.map((task,i)=>({id:'english_writing_task'+(i+1),title:task.title})))+details+'</td></tr>';}).join('');
  const writingProgress=livePanel('✍️ Writing · Unit 2','<p class="muted">Writing-Lernaufgaben</p>'+evaluationTable(['Kind','Fortschritt','Bearbeitungen / Texte'],writingRows,600),'live-english-writing','#c4b5fd');
  const seriesRows=visibleNames.map(name=>{const parts=[['vocabSt2Task1','Vokabeln · Station 2 · Aufgabe 1','english_vocab_station2_task1'],['vocabSt2Task2','Vokabeln · Station 2 · Aufgabe 2','english_vocab_station2_task2'],['vocabWork1','Vokabelarbeit · Station 1 · Seite 1','english_vocab_work_page1'],['vocabWork2','Vokabelarbeit · Station 1 · Seite 2','english_vocab_work_page2'],['vocabWorkStation2Page1','Vokabelarbeit · Station 2 · Seite 1','english_vocab_work_station2_page1'],['vocabWorkStation2Page2','Vokabelarbeit · Station 2 · Seite 2','english_vocab_work_station2_page2']];return parts.map(([id,label,exercise])=>{const p=latestEnglishSeriesResult(seriesData,name,id),activity=latestLearningActivity(activityData,name,exercise),live=activity?.live||{},storedAnswers=p?.draftAnswers||[],answers=storedAnswers.some(x=>String(x||'').trim())?storedAnswers:(live.draftAnswers||storedAnswers),hasAnswers=answers.some(x=>String(x||'').trim()),done=Number(p?.done??live.done)||0,total=Number(p?.total??live.total)||0,finished=!!(p?.finished||live.finished),status=p?(finished?Number(p.done||0)+'/'+Number(p.total||0)+' geprüft · '+Number(p.score||0)+'/'+Number(p.maxScore||0)+' Punkte · abgeschlossen':Number(p.done||0)+'/'+Number(p.total||0)+' Felder live'):activity?(hasAnswers?done+'/'+total+' Felder live · gespeichert':done+'/'+total+' Aufgaben erfasst · Antworten noch nicht sichtbar'):'Noch kein Zwischenstand online',answerDetails=hasAnswers?'<details><summary>Antworten ansehen</summary>'+answers.map((x,i)=>String(x||'').trim()?'<p>'+(i+1)+'. '+esc(x)+'</p>':'').join('')+'</details>':'',errors=errorDetailsForActivity(activity);return '<tr><th>'+esc(name)+'</th><td>'+esc(label)+'</td><td>'+esc(status)+'</td><td>'+answerDetails+errors+'</td></tr>';}).join('');}).join('');
  const seriesProgress=livePanel('🧾 Vokabelarbeiten · Live-Zwischenstände','<p class="muted">Antworten und Zwischenstände erscheinen beim Tippen live. Die Auswertung und Punkte werden laufend ergänzt.</p>'+evaluationTable(['Kind','Arbeitsblatt','Zwischenstand','Antworten / Fehler'],seriesRows,700),'live-english-series','#62e2c2',true);
  const englishOverview=seriesProgress+'<div class="live-topic-group"><h3>🏆 Grammatik</h3>'+grammarTopics+'</div><div class="live-topic-group"><h3>Weitere Themen</h3>'+listeningProgress+readingProgress+writingProgress+'</div>';
 const examRecords=visibleNames.map(name=>{const p=math[name+':battle5'],done=p?Math.min(MATH_EXAM_BATTLE.length,Number(p.done)||0):0,errors=Object.entries(p?.mistakes||{}).filter(([,count])=>Number(count)>0),details=errors.length?'<details class="fraction-errors"><summary>Fehler ansehen · '+errors.reduce((n,[,v])=>n+Number(v||0),0)+'</summary>'+errors.map(([i,count])=>{const q=MATH_EXAM_BATTLE[Number(i)];return q?'<div class="fraction-error-item"><strong>'+esc(q.q)+'</strong><p><strong>Richtige Lösung:</strong> '+esc(q.options[q.correct])+'</p><p>'+Number(count)+'× falsch</p></div>':'';}).join('')+'</details>':'<p class="muted small">Keine Fehler erfasst.</p>';return '<div class="player"><div class="row"><strong>'+esc(name)+' '+(p&&Date.now()-Number(p.updatedAt||0)<90000?'🟢':'⚪')+'</strong><span>'+(p?done+'/'+MATH_EXAM_BATTLE.length+' Aufgaben · '+(Number(p.score)||0)+' Punkte'+(p.finished?' · fertig':''):'Noch keine Online-Daten')+' '+activityCounts(activityData,name,['math_exam'])+'</span></div>'+details+'</div>';}).join('');
 const examProgress=livePanel('📝 Klassenarbeit Brüche & Rationale Zahlen',`<p class="muted">20 gemischte Aufgaben aus dem Solo-Training.</p>${examRecords}`,'live-math-exam','#ffd166');
 const rationalExamRecords=visibleNames.map(name=>{const p=math[name+':battle6'],done=p?Math.min(MATH_RATIONAL_EXAM_BATTLE.length,Number(p.done)||0):0,errors=Object.entries(p?.mistakes||{}).filter(([,count])=>Number(count)>0),details=errors.length?'<details class="fraction-errors"><summary>Fehler ansehen · '+errors.reduce((n,[,v])=>n+Number(v||0),0)+'</summary>'+errors.map(([i,count])=>{const q=MATH_RATIONAL_EXAM_BATTLE[Number(i)];return q?'<div class="fraction-error-item"><strong>'+esc(q.q)+'</strong><p><strong>Richtige Lösung:</strong> '+esc(q.options[q.correct])+'</p><p class="muted">'+esc(q.explanation)+' · '+Number(count)+'× falsch</p></div>':'';}).join('')+'</details>':'<p class="muted small">Keine Fehler erfasst.</p>';return '<div class="player"><div class="row"><strong>'+esc(name)+' '+(p&&Date.now()-Number(p.updatedAt||0)<90000?'🟢':'⚪')+'</strong><span>'+(p?done+'/'+MATH_RATIONAL_EXAM_BATTLE.length+' Aufgaben · '+(Number(p.score)||0)+' Punkte'+(p.finished?' · fertig':''):'Noch keine Online-Daten')+' '+activityCounts(activityData,name,['math_rational_exam'])+'</span></div>'+details+'</div>';}).join('');
 const rationalExamProgress=livePanel('📝 Mathe Klassenarbeit Rationale Zahlen',`<p class="muted">20 Aufgaben aus dem Solo-Training.</p>${rationalExamRecords}`,'live-math-rational-exam','#c4b5fd');
 const proportionalRecords=visibleNames.map(name=>{const p=latestNamedProgress(mathEntries,name,'battle7'),done=p?Math.min(MATH_PROPORTIONAL_EXAM_BATTLE.length,Number(p.done)||0):0,errors=Object.entries(p?.mistakes||{}).filter(([,count])=>Number(count)>0),details=errors.length?'<details class="fraction-errors"><summary>Fehler ansehen · '+errors.reduce((n,[,v])=>n+Number(v||0),0)+'</summary>'+errors.map(([i,count])=>{const q=MATH_PROPORTIONAL_EXAM_BATTLE[Number(i)];return q?'<div class="fraction-error-item"><strong>'+esc(q.q)+'</strong><p><strong>Richtige Lösung:</strong> '+esc(q.options[q.correct])+'</p><p class="muted">'+esc(q.explanation)+' · '+Number(count)+'× falsch</p></div>':'';}).join('')+'</details>':'<p class="muted small">Keine Fehler erfasst.</p>';return '<div class="player"><div class="row"><strong>'+esc(name)+' '+(p&&Date.now()-Number(p.updatedAt||0)<90000?'🟢':'⚪')+'</strong><span>'+(p?done+'/'+MATH_PROPORTIONAL_EXAM_BATTLE.length+' Aufgaben · '+(Number(p.score)||0)+' Punkte'+(p.finished?' · fertig':''):'Noch keine Online-Daten')+' '+activityCounts(activityData,name,['math_proportional_practice'])+'</span></div>'+details+'</div>';}).join('');
 const proportionalProgress=livePanel('📈 Proportional / Antiproportional',`<p class="muted">5 Aufgaben aus dem Kids-Training. Falsche Antworten werden mit Lösung und Rechenweg angezeigt.</p>${proportionalRecords}`,'live-math-proportional','#62e2c2');
 const proportionalPracticeProgress=MATH_PROPORTIONAL_PRACTICE_BLOCKS.map((block,index)=>{const battleNumber=11+index,records=visibleNames.map(name=>{const p=latestNamedProgress(mathEntries,name,'battle'+battleNumber),done=p?Math.min(block.questions.length,Number(p.done)||0):0,errors=Object.entries(p?.mistakes||{}).filter(([,count])=>Number(count)>0),details=errors.length?'<details class="fraction-errors"><summary>Fehler ansehen · '+errors.reduce((n,[,v])=>n+Number(v||0),0)+'</summary>'+errors.map(([i,count])=>{const q=block.questions[Number(i)];return q?'<div class="fraction-error-item"><strong>'+esc(q.q)+'</strong><p><strong>Richtige Lösung:</strong> '+esc(q.options[q.correct])+'</p><p class="muted">'+esc(q.explanation)+' · '+Number(count)+'× falsch</p></div>':'';}).join('')+'</details>':'<p class="muted small">Keine Fehler erfasst.</p>';return '<div class="player"><div class="row"><strong>'+esc(name)+' '+(p&&Date.now()-Number(p.updatedAt||0)<90000?'🟢':'⚪')+'</strong><span>'+(p?done+'/15 Aufgaben · '+(Number(p.score)||0)+'/15 Punkte'+(p.finished?' · abgeschlossen':''):'Noch keine Online-Daten')+' '+activityCounts(activityData,name,[`math_proportional_practice_${block.id}`])+'</span></div>'+details+'</div>';}).join('');return livePanel('📘 '+block.title,'<p class="muted">Lernblock · 15 Aufgaben</p>'+records,'live-math-proportional-practice-'+(index+1),['#62e2c2','#7dd3fc','#c4b5fd','#ffd166','#fda4af','#7dd3fc','#c4b5fd'][index]);}).join('');
 const proportionalClassworkProgress=MATH_PROPORTIONAL_CLASSWORKS.map((exam,index)=>{const battleNumber=8+index,records=visibleNames.map(name=>{const p=latestNamedProgress(mathEntries,name,'battle'+battleNumber),done=p?Math.min(exam.questions.length,Number(p.done)||0):0,errors=Object.entries(p?.mistakes||{}).filter(([,count])=>Number(count)>0),errorCount=errors.reduce((n,[,count])=>n+Number(count||0),0),details=errors.length?'<details class="fraction-errors"><summary>Fehler ansehen · '+errorCount+'</summary>'+errors.map(([i,count])=>{const q=exam.questions[Number(i)];return q?'<div class="fraction-error-item"><strong>'+esc(q.q)+'</strong><p><strong>Richtige Lösung:</strong> '+esc(q.options[q.correct])+'</p><p>'+esc(q.explanation)+' · '+Number(count)+'× falsch</p></div>':'';}).join('')+'</details>':'<p class="muted small">Keine Fehler erfasst.</p>';return '<div class="player"><div class="row"><strong>'+esc(name)+' '+(p&&Date.now()-Number(p.updatedAt||0)<90000?'🟢':'⚪')+'</strong><span>'+ (p?done+'/'+exam.questions.length+' Aufgaben · '+(Number(p.score)||0)+'/'+exam.points+' Punkte'+(p.finished?' · fertig':''):'Noch keine Online-Daten')+' '+activityCounts(activityData,name,[`math_proportional_exam${index+1}`])+'</span></div>'+details+'</div>';}).join('');return livePanel('📝 '+exam.title,'<p class="muted">Empfohlene Arbeitszeit: 45 Minuten · 15 Aufgaben · 30 Punkte</p>'+records,'live-math-proportional-exam-'+(index+1),['#ffd166','#fda4af','#c4b5fd'][index]);}).join('');
 const englishContent=englishOverview+resetControls('english');
 const proportionalDiagramsOverview='<section class="live-classworks"><h3>📊 Zuordnungen und Diagramme</h3>'+visibleNames.map(name=>'<div class="player"><div class="row"><strong>'+esc(name)+'</strong><span>'+activityBreakdown(activityData,name,[{id:'math_proportional_diagrams',title:'Lernaktivität'}])+'</span></div></div>').join('')+'</section>';
 const mathTopicsOverview=fractionProgress+sections[1]+proportionalPracticeProgress+proportionalDiagramsOverview;
 const classworkOverview='<div class="live-classworks"><h3>📝 Klassenarbeiten</h3><p class="muted small">Alle Arbeiten stehen hier einzeln untereinander.</p>'+examProgress+rationalExamProgress+proportionalClassworkProgress+'</div>';
 const mathContent=mathTopicsOverview+classworkOverview+resetControls('math');
 const selectedName=SOLO_NAMES.includes(liveChildFilter)?liveChildFilter:'';
 const nameButtons=SOLO_NAMES.map(name=>`<button type="button" data-dashboard-child="${esc(name)}" aria-pressed="${selectedName===name}">${esc(name)}</button>`).join('');
 function appUsageOverview(activityData,name){
 const totals={};
 for(const device of Object.values(activityData||{})){
  const exercises=device?.[name]||{};
  for(const exercise of Object.values(exercises)){
   const days=exercise?.appUsageByDay;
   if(!days||typeof days!=='object')continue;
   for(const [day,value] of Object.entries(days))totals[day]=(totals[day]||0)+(Number(value)||0);
  }
 }
 const currentParts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const dateParts=Object.fromEntries(currentParts.map(part=>[part.type,part.value]));
 const date=new Date(Date.UTC(Number(dateParts.year),Number(dateParts.month)-1,Number(dateParts.day)));
 const days=Array.from({length:7},(_,index)=>{const d=new Date(date);d.setUTCDate(d.getUTCDate()-(6-index));return d.toISOString().slice(0,10);});
 const duration=ms=>{const minutes=Math.floor(Math.max(0,Number(ms)||0)/60000),hours=Math.floor(minutes/60),rest=minutes%60;return hours?hours+' Std. '+String(rest).padStart(2,'0')+' Min.':rest+' Min.';};
 const rows=days.map(day=>{const label=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',weekday:'short',day:'2-digit',month:'2-digit'}).format(new Date(day+'T12:00:00Z'));return '<div class="player"><div class="row"><strong>'+esc(label)+'</strong><span>'+esc(duration(totals[day]||0))+'</span></div></div>';}).join('');
 const total=days.reduce((sum,day)=>sum+(totals[day]||0),0);
 return '<section class="dashboard-simple-activity"><h3>⏱️ App-Zeit · letzte 7 Tage</h3><p class="muted small">Gezählt wird nur bei sichtbarer App und einer Eingabe oder Aktion innerhalb der letzten 60 Sekunden. Bei längerer Pause stoppt der Zähler automatisch.</p>'+rows+'<p><strong>Gesamt:</strong> '+esc(duration(total))+'</p></section>';
}
const activityContent=selectedName?'<div class="dashboard-live-toolbar"><span class="dashboard-live-current">Live-Anzeige: '+esc(selectedName)+'</span><button type="button" class="live-clear-bright dashboard-live-reset" data-clear-child-live="'+esc(selectedName)+'">↻ Live zurücksetzen</button></div><p class="muted small dashboard-live-note">Nur diese Live-Anzeige auf diesem Schiedsrichtergerät wird geleert. Tages-, Wochen- und Battle-Wertungen bleiben unverändert.</p>'+appUsageOverview(activityData,selectedName)+'<section class="dashboard-simple-activity"><h3>Lernaktivitäten</h3>'+learningActivityOverview(activityData,[selectedName],seriesData,englishEntries)+'</section>':'<p class="muted">Wähle ein Kind aus, um dessen Lernaktivitäten zu sehen.</p>'
 const pickerStyles=`<style>
.dashboard-simple-activity{margin-top:18px!important;padding:18px!important;border:1px solid rgba(207,255,224,.24)!important;border-radius:18px!important;background:linear-gradient(145deg,rgba(7,54,36,.56),rgba(8,44,31,.3))!important}
.dashboard-simple-activity h3{display:flex;align-items:center;gap:10px;margin:0 0 16px!important;font-size:20px!important}
.dashboard-simple-activity h3:before{content:"";width:5px;height:24px;border-radius:9px;background:#8ff0b3;box-shadow:0 0 12px #6bdd9866}
.live-simple-list{display:grid;gap:10px;overflow:visible;min-width:0}
.live-simple-head,.live-simple-row{display:grid;grid-template-columns:minmax(0,2.1fr) minmax(145px,1.15fr) minmax(110px,.85fr) minmax(175px,1.15fr);gap:14px;align-items:center}
.live-simple-head{padding:0 16px 3px;color:#a9d9bd;font-size:12px;font-weight:800;letter-spacing:.09em;text-transform:uppercase}
.live-simple-row{position:relative;padding:15px 16px;border:1px solid rgba(182,239,200,.28);border-radius:15px;background:linear-gradient(110deg,rgba(25,105,68,.8),rgba(13,70,48,.88));box-shadow:0 5px 14px rgba(0,0,0,.12);transition:transform .16s ease,border-color .16s ease,background .16s ease}
.live-simple-row:hover{transform:translateY(-1px);border-color:rgba(213,255,226,.62);background:linear-gradient(110deg,rgba(31,121,77,.88),rgba(15,79,54,.92))}
.live-simple-row>span{min-width:0;overflow-wrap:anywhere;color:#eefbf2;font-size:14px;line-height:1.4}
.live-simple-what{font-weight:800!important;color:#fff!important;font-size:15px!important}
.live-answer-details{display:block;min-width:0;max-width:100%}.live-answer-details>summary{cursor:pointer;padding:10px 0;color:#c8f2d5;font-weight:800}.live-answer-card-list{display:grid;gap:9px}.live-answer-card{padding:11px 12px;border:1px solid rgba(182,239,200,.24);border-radius:12px;background:rgba(5,51,34,.5);overflow-wrap:anywhere}.live-answer-card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.live-answer-card-head strong{line-height:1.4}.live-answer-card-head time{flex:0 0 auto;color:#b9e6c8;font-size:12px}.live-answer-card p{margin:7px 0 0;line-height:1.4}.live-answer-card b{color:#c8f2d5}
.live-simple-row>span[data-label="Fehler"],.live-simple-row>span[data-label="Verbessert?"]{display:flex;align-items:center;gap:7px}
.live-simple-row>span[data-label="Fehler"]:before,.live-simple-row>span[data-label="Verbessert?"]:before{content:"";flex:0 0 8px;width:8px;height:8px;border-radius:50%;background:#baf2cd;box-shadow:0 0 8px currentColor}
@media(max-width:700px){
 .dashboard-simple-activity{margin-top:14px!important;padding:13px!important}
 .dashboard-simple-activity h3{font-size:18px!important;margin-bottom:12px!important}
 .live-simple-head{display:none}
 .live-simple-list{gap:10px}
 .live-simple-row{grid-template-columns:minmax(0,1fr);gap:0;padding:13px 14px;border-radius:14px}
 .live-simple-row>span{display:block;min-width:0;padding:8px 0;font-size:13px;overflow-wrap:anywhere}
 .live-simple-row>span+span{border-top:1px solid rgba(195,246,211,.14)}
 .live-simple-row>span:before{content:attr(data-label);display:block;margin:0 0 4px;font-size:11px;font-weight:800;letter-spacing:.02em;color:#b9e6c8;line-height:1.35}
 .live-simple-row>.live-simple-what{grid-column:auto;padding:5px 0 10px;border-bottom:1px solid rgba(195,246,211,.23);font-size:15px!important}
 .live-simple-row>.live-simple-what:before{color:#d2f4de}
 .live-simple-row>span[data-label="Fehler"],.live-simple-row>span[data-label="Verbessert?"]{display:block}
 .live-simple-row>span[data-label="Wann"]{font-variant-numeric:tabular-nums}
 .live-simple-row>span .live-answer-details{width:100%;min-width:0;margin-top:10px}.live-simple-answer-row{min-width:0;max-width:100%;overflow:hidden}.live-answer-table-wrap{overflow:visible!important}.live-answer-table-wrap table{display:block;width:100%!important;min-width:0!important;table-layout:fixed!important}.live-answer-table-wrap thead{display:none!important}.live-answer-table-wrap tbody,.live-answer-table-wrap tr{display:block;width:100%}.live-answer-table-wrap tr{margin:8px 0;padding:8px;border:1px solid rgba(195,246,211,.2);border-radius:10px;background:rgba(7,54,36,.22)}.live-answer-table-wrap td{display:block;width:100%;padding:5px 2px!important;white-space:normal;overflow-wrap:anywhere}.live-answer-table-wrap td+td{border-top:1px solid rgba(195,246,211,.14)}.live-answer-table-wrap td:nth-child(1):before{content:"Aufgabe: ";font-weight:800;color:#b9e6c8}.live-answer-table-wrap td:nth-child(2):before{content:"Eingegeben: ";font-weight:800;color:#b9e6c8}.live-answer-table-wrap td:nth-child(3):before{content:"Rückmeldung: ";font-weight:800;color:#b9e6c8}
 .live-simple-row>span[data-label="Wann"] span{white-space:nowrap}
}.dashboard-live-toolbar{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:8px 12px!important;margin:14px 0 8px!important}
.dashboard-live-current{font-size:15px;font-weight:750;color:#fff}
.dashboard-live-reset{width:auto!important;min-width:0!important;min-height:42px!important;padding:8px 11px!important;font-size:13px!important}
.dashboard-live-note{margin:4px 0 10px!important;font-size:13px!important;line-height:1.4!important}
.live-evaluation-wrap{overflow:visible!important}
.live-evaluation-table{border-collapse:separate!important;border-spacing:0!important}
@media(max-width:700px){
 .dashboard-child-buttons{gap:8px!important;margin:12px 0 2px!important}
 .dashboard-child-buttons button{min-height:50px!important;font-size:16px!important}
 .dashboard-tab-buttons{gap:8px!important;margin:12px 0!important}
 .dashboard-tab-buttons button{min-height:50px!important;font-size:15px!important}
 .dashboard-live-toolbar{grid-template-columns:minmax(0,1fr) auto!important}
 .live-evaluation-wrap{overflow:visible!important}
 .live-evaluation-table{display:block!important;width:100%!important;min-width:0!important}
 .live-evaluation-table thead{display:none!important}
 .live-evaluation-table tbody,.live-evaluation-table tr{display:grid!important;width:100%!important;gap:6px!important}
 .live-evaluation-table tr{margin:8px 0!important;padding:10px!important;border:1px solid #39805d!important;border-radius:12px!important;background:#12452f!important}
 .live-evaluation-table th,.live-evaluation-table td{display:grid!important;grid-template-columns:minmax(78px,30%) minmax(0,1fr)!important;gap:8px!important;width:auto!important;padding:5px 2px!important;border:0!important;text-align:left!important;overflow-wrap:anywhere!important}
 .live-evaluation-table th{grid-template-columns:1fr!important;color:#fff!important;font-size:15px!important}
 .live-evaluation-table td:before{content:attr(data-label);font-size:12px;font-weight:750;color:#c4e3d1;line-height:1.35}
 .live-evaluation-table td details,.live-evaluation-table td p{min-width:0!important;overflow-wrap:anywhere!important}
}
button.live-clear-bright,button.live-clear-bright:hover,button.live-clear-bright:focus{background:#b1ff6e!important;background-image:none!important;color:#151b20!important;-webkit-text-fill-color:#151b20!important;border:2px solid #e5ffbd!important;opacity:1!important;filter:none!important;box-shadow:0 0 0 2px rgba(177,255,110,.2)!important}.dashboard-child-buttons{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;margin:18px 0 4px!important}.dashboard-child-buttons button{display:block!important;width:100%!important;min-width:0!important;min-height:56px!important;padding:12px!important;border:1px solid #52647c!important;border-radius:15px!important;background:#263750!important;color:#f5f7fb!important;box-shadow:none!important;font-size:18px!important;font-weight:800!important;line-height:1.2!important}.dashboard-child-buttons button[aria-pressed="true"]{background:linear-gradient(135deg,#147c83,#245d91)!important;border-color:#78e5df!important;color:#fff!important;box-shadow:0 0 0 2px rgba(120,229,223,.2)!important}.dashboard-tab-buttons{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;margin:18px 0!important}.dashboard-tab-buttons button{display:block!important;width:100%!important;min-height:58px!important;padding:12px!important;border:1px solid #52647c!important;border-radius:15px!important;background:#263750!important;color:#f5f7fb!important;box-shadow:none!important;font-size:17px!important;font-weight:800!important}.dashboard-tab-buttons button[aria-pressed="true"]{background:linear-gradient(135deg,#137f8d,#245c91)!important;border-color:#7ce7df!important;box-shadow:0 0 0 2px rgba(120,229,223,.18)!important}.dashboard-tab-buttons button[data-dashboard-subject="math"][aria-pressed="true"]{background:linear-gradient(135deg,#6254a6,#453d83)!important;border-color:#c3b4ff!important}</style>`;
 app.innerHTML=pickerStyles+card('<h2>📊 Live-Übersicht</h2><p class="muted small">Wähle ein Kind für die persönliche Auswertung.</p><div class="dashboard-child-buttons" role="group" aria-label="Kind auswählen">'+nameButtons+'</div>'+activityContent)+card(btn('Zurück','home','alt'));
 for(const el of app.querySelectorAll('details[data-live-key],details[id]')){const key=el.dataset.liveKey||el.id;if(liveOpenDetails.has(key))el.open=true;}
 window.scrollTo(0,liveScrollTop);
}
async function resetLearning(subject){
 if(resetBusy||!adminLoggedIn||uid!==ADMIN_UID){msg('Nur der Schiedsrichter darf Lernstände löschen.',true);return;}
 if(!['english','math'].includes(subject)){msg('Bitte ein Fach auswählen.',true);return;}
 const target=document.querySelector(`#reset-target-${subject}`)?.value;
 const moduleId=document.querySelector(`#reset-box-${subject}`)?.value;
 if(target!=='all'&&!SOLO_NAMES.includes(target)){msg('Bitte ein Kind auswählen.',true);return;}
 const selected=moduleId==='all'?null:(LEARNING_RESET_MODULES[subject]||[]).find(x=>x[0]===moduleId);
 if(moduleId!=='all'&&!selected){msg('Bitte ein Lernkästchen auswählen.',true);return;}
 const label=target==='all'?'ALLE VIER KINDER':target;
 const subjectLabel=subject==='math'?'Mathe':'Englisch';
 const moduleLabel=selected?selected[1]:`alle ${subjectLabel}-Lernkästchen`;
 if(!window.confirm(`ACHTUNG: ${moduleLabel} für ${label} zurücksetzen? Die übrigen Lernkästchen bleiben erhalten.`))return;
 if(!window.confirm(`Endgültig ${moduleLabel} für ${label} löschen?`))return;
 resetBusy=true;
 try{
  const targets=target==='all'?SOLO_NAMES:[target];
  const progressPath=subject==='math'?'mathProgress':'soloProgress';
  const resetPath=subject==='math'?'learningResetsMath':'learningResetsEnglish';
  const stamp=Date.now();
  for(const name of targets){await set(ref(db,selected?resetPath+'/'+name+'__'+moduleId:resetPath+'/'+name),stamp);if(subject==='math'&&selected&&selected[0].startsWith('fraction_'))await set(ref(db,'learningResets/'+name+'__math_'+moduleId),stamp);if(subject==='math'&&selected&&selected[0]==='battle6')await set(ref(db,'learningResets/'+name+'__math_battle6'),stamp);if(subject==='math'&&selected&&selected[0]==='proportional')await set(ref(db,'learningResets/'+name+'__math_proportional'),stamp);if(subject==='math'&&selected&&(selected[0].startsWith('proportional_exam')||selected[0].startsWith('proportional_practice_')))await set(ref(db,'learningResets/'+name+'__math_'+moduleId),stamp);}
  const snap=await get(ref(db,progressPath));
  const paths={};
  for(const [device,perDevice] of Object.entries(snap.val()||{})){
   for(const name of targets){
    const records=perDevice?.[name];if(!records)continue;
    const keys=selected?selected[2]:Object.keys(records);
    for(const key of keys)if(Object.prototype.hasOwnProperty.call(records,key))paths[`${device}/${name}/${key}`]=null;
   }
  }
  if(Object.keys(paths).length)await update(ref(db,progressPath),paths);
  // Grammar's live drafts and completed answers are stored separately from soloProgress.
  // Clear the matching series result too, otherwise the referee dashboard keeps showing
  // the child's old typed answers after Grammatik Station 1/2 is reset.
  const seriesKeys=subject==='english'?(selected?(String(moduleId).startsWith('vocabWork')?[moduleId]:moduleId==='grammar1'?['grammar1']:moduleId==='grammar2'?['grammar2']:[]):['vocabWork1','vocabWork2','vocabWorkStation2Page1','vocabWorkStation2Page2','grammar1','grammar2']):[];
  if(seriesKeys.length){
   const seriesSnap=await get(ref(db,'englishSeriesResults')),seriesPaths={};
   for(const [device,perDevice] of Object.entries(seriesSnap.val()||{}))for(const name of targets)for(const key of seriesKeys)if(Object.prototype.hasOwnProperty.call(perDevice?.[name]||{},key))seriesPaths[`${device}/${name}/${key}`]=null;
   if(Object.keys(seriesPaths).length)await update(ref(db,'englishSeriesResults'),seriesPaths);
  }
  const activityKeys=subject==='english'?(selected&&moduleId==='grammar1'?['english_grammar_1_task1','english_grammar_1_task2','english_grammar_1_task3','english_grammar_1_task4']:selected&&moduleId==='grammar2'?['english_grammar_2_task1','english_grammar_2_task2','english_grammar_2_task3','english_grammar_2_task4']:selected?[]:['english_grammar_1_task1','english_grammar_1_task2','english_grammar_1_task3','english_grammar_1_task4','english_grammar_2_task1','english_grammar_2_task2','english_grammar_2_task3','english_grammar_2_task4']):selected&&moduleId==='proportional_diagrams'?['math_proportional_diagrams']:!selected?['math_proportional_diagrams']:[];
  if(activityKeys.length){
   const activitySnap=await get(ref(db,'learningActivity')),activityPaths={};
   for(const [device,perDevice] of Object.entries(activitySnap.val()||{}))for(const name of targets)for(const key of activityKeys)if(Object.prototype.hasOwnProperty.call(perDevice?.[name]||{},key))activityPaths[`${device}/${name}/${key}`]=null;
   if(Object.keys(activityPaths).length)await update(ref(db,'learningActivity'),activityPaths);
  }
  msg(`${moduleLabel} für ${label} zurückgesetzt. Die übrigen Lernkästchen bleiben erhalten.`);
 }catch(e){msg('Rücksetzen nicht vollständig abgeschlossen: '+e.message,true);}
 finally{resetBusy=false;}
}
function showFrenchLearningOverview(){
 if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}
 stopDashboard();stopSoloHeartbeat();
 if(!uid){app.innerHTML=card('<h2>🇫🇷 Französisch · Lernübersicht</h2><p>Bitte kurz warten, bis die Anmeldung abgeschlossen ist.</p>')+card(btn('Zurück','home','alt'));return;}
 const render=raw=>{
  const frenchData={};
  for(const [device,deviceNames] of Object.entries(raw||{}))for(const [name,activities] of Object.entries(deviceNames||{})){
   const entry=activities?.french_vocab_unit1;
   if(entry){frenchData[device]??={};frenchData[device][name]={french_vocab_unit1:entry};}
  }
  const children=['Luca','Talea','Nele', 'Semir'];
  const sections=children.map(name=>'<section class="french-child-block"><h3>'+esc(name)+'</h3>'+learningActivityOverview(frenchData,[name],{}, {})+'</section>').join('');
  const styles='<style>.french-child-block{margin:14px 0;padding:16px;border:1px solid rgba(207,255,224,.28);border-radius:16px;background:rgba(7,54,36,.34)}.french-child-block h3{margin:0 0 12px;color:#a9f2c1}.live-simple-list{display:grid;gap:10px}.live-simple-head,.live-simple-row{display:grid;grid-template-columns:minmax(0,2fr) minmax(145px,1fr) minmax(110px,.9fr) minmax(175px,1fr);gap:12px;align-items:center}.live-simple-head{padding:0 14px;color:#a9d9bd;font-size:12px;font-weight:800;text-transform:uppercase}.live-simple-row{padding:13px 14px;border:1px solid #3d5660;border-radius:12px;background:#19283b}.live-simple-row>span{overflow-wrap:anywhere}.live-simple-what{font-weight:750}.live-answer-details{margin-top:8px}.live-answer-details summary{cursor:pointer;color:#b9f2ce}.live-answer-details{display:block;min-width:0;max-width:100%}.live-answer-table-wrap{display:block;width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}.live-answer-table-wrap table{width:100%;min-width:560px;border-collapse:collapse;table-layout:auto}.live-answer-table-wrap th,.live-answer-table-wrap td{padding:8px 10px;text-align:left;vertical-align:top;white-space:normal;overflow-wrap:break-word}@media(max-width:650px){.live-simple-head{display:none}.live-simple-row{grid-template-columns:1fr;gap:7px}.live-simple-row>span:before{content:attr(data-label) ": ";color:#a9d9bd;font-size:11px;font-weight:800;text-transform:uppercase}.live-answer-table-wrap{overflow-x:auto}}</style>';
  app.innerHTML=card('<h2>🇫🇷 Französisch · Lernübersicht</h2><p>Wer hat wann geübt? Wähle bei „Eingaben ansehen“ eine Zeile, um die Antworten zu prüfen.</p>'+styles+sections)+card(btn('Zurück','home','alt'));
 };
 const off=onValue(ref(db,'learningActivity'),snap=>render(snap.val()||{}),e=>msg('Französische Lernaktivitäten konnten nicht geladen werden: '+e.message,true));
 dashboardUnsubscribe=off;
}
function showDashboard(){
 if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}
 stopDashboard();stopSoloHeartbeat();
 app.innerHTML=card('<h2>📊 Live-Lernübersicht</h2><p>Online-Lernstände werden geladen …</p>')+card(btn('Zurück','home','alt'));
 if(!uid){msg('Bitte kurz warten, bis die Anmeldung abgeschlossen ist.',true);return;}
 let englishData={},mathData={},activityData={},reviewData={},seriesData={};const refresh=()=>{const visibleActivity=activityWithSharedLearningReview(activityData,reviewData);liveDashboardData={english:englishData,math:mathData,activity:visibleActivity,series:seriesData};renderDashboard(englishData,mathData,visibleActivity,seriesData);};const offEnglish=onValue(ref(db,'soloProgress'),snap=>{englishData=snap.val()||{};refresh();},e=>msg('Englisch konnte nicht geladen werden: '+e.message,true));const offMath=onValue(ref(db,'mathProgress'),snap=>{mathData=snap.val()||{};refresh();},e=>msg('Mathe konnte nicht geladen werden: '+e.message+'. Bitte Firebase-Regeln für mathProgress prüfen.',true));const offActivity=onValue(ref(db,'learningActivity'),snap=>{activityData=snap.val()||{};refresh();void removeLegacyEnglishGapActivities(activityData);},e=>msg('Häufigkeitsübersicht konnte nicht geladen werden. Bitte Firebase-Regeln für learningActivity prüfen.',true));const offSeries=onValue(ref(db,'englishSeriesResults'),snap=>{seriesData=snap.val()||{};refresh();},e=>msg('Vokabelarbeits- und Grammatik-Ergebnisse konnten nicht geladen werden. Bitte Firebase-Regeln für englishSeriesResults prüfen.',true));dashboardUnsubscribe=()=>{offEnglish();offMath();offActivity();offSeries();};
}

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
 return sorted.map((row,index)=>{if(index===0||Number(row.correct)!==last)place=index+1;last=Number(row.correct);const tied=(index>0&&Number(sorted[index-1].correct)===last)||(index+1<sorted.length&&Number(sorted[index+1].correct)===last);return {row,place,tied,bonus:battleBonusPoints(place)};});
}
function legacyBattleResult(profile,activity){
 let legacy=null,correct=0,maxCorrect=0;
 if(activity.id==='grammar_station1'||activity.id==='grammar_station2'){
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
function battleResetControls(subject,activities){
 const label=subject==='math'?'Mathe':'Englisch';
 const battleOptions='<option value="all">Alle '+label+'-Battles</option>'+activities.map(a=>`<option value="${esc(a.id)}">${esc(a.label)}</option>`).join('');
 return `<details class='card live-reset' style='border-left-color:#fda4af'><summary><strong>🗑️ Battle-Spielstände verwalten</strong><span>Zurücksetzen</span></summary><div class='live-reset-content'><p>Setze die Wertung eines Battles oder alle Wertungen dieses Fachs zurück.</p><label>Battle<select id='battle-reset-choice'>${battleOptions}</select></label><label>Kind<select id='battle-reset-target'><option value='all'>Alle drei Kinder</option><option value='Luca'>Luca</option><option value='Talea'>Talea</option><option value='Nele'>Nele</option></select></label><button data-action='resetBattleScores' data-reset-subject='${subject}'>🗑️ Spielstände zurücksetzen</button></div></details>`;
}
async function resetBattleScores(subject){
 if(resetBusy||!adminLoggedIn||uid!==ADMIN_UID){msg('Nur der Schiedsrichter darf Battle-Spielstände löschen.',true);return;}
 if(!['english','math'].includes(subject)){msg('Bitte ein Fach auswählen.',true);return;}
 const activityId=document.querySelector('#battle-reset-choice')?.value,target=document.querySelector('#battle-reset-target')?.value,activities=battleOverviewActivities(subject);
 if(target!=='all'&&!SOLO_NAMES.includes(target)){msg('Bitte ein Kind auswählen.',true);return;}
 if(activityId!=='all'&&!activities.some(a=>a.id===activityId)){msg('Bitte ein Battle auswählen.',true);return;}
 const selectedActivities=activityId==='all'?activities:activities.filter(a=>a.id===activityId),targets=target==='all'?SOLO_NAMES:[target];
 const battleLabel=activityId==='all'?'alle '+(subject==='math'?'Mathe':'Englisch')+'-Battles':activities.find(a=>a.id===activityId)?.label||'Battle',targetLabel=target==='all'?'alle vier Kinder':target;
 if(!window.confirm('ACHTUNG: '+battleLabel+'-Spielstände für '+targetLabel+' zurücksetzen? Lernfortschritte bleiben erhalten.'))return;
 resetBusy=true;
 try{
  const rankingPaths={};for(const activity of selectedActivities)for(const name of targets)rankingPaths[`${activity.id}/${name}`]=null;
  if(Object.keys(rankingPaths).length)await update(ref(db,`battleRankings/${subject}`),rankingPaths);
  const progressRoot=subject==='math'?'mathProgress':'soloProgress',snap=await get(ref(db,progressRoot)),progressPaths={};
  for(const [device,perDevice] of Object.entries(snap.val()||{}))for(const name of targets){const profile=perDevice?.[name];if(!profile)continue;for(const activity of selectedActivities){
   if(profile.battleResults&&Object.prototype.hasOwnProperty.call(profile.battleResults,activity.id))progressPaths[`${device}/${name}/battleResults/${activity.id}`]=null;
   if(subject==='english'&&/^vocab_[123]$/.test(activity.id)){const prefix=`${device}/${name}/battle${activity.id.slice(-1)}`;for(const field of ['seriesCorrect','seriesTotal','seriesPoints','seriesPlacement','seriesTied','seriesRoom','seriesRunId','seriesUpdatedAt'])progressPaths[`${prefix}/${field}`]=null;}
   if(subject==='english'&&/^grammar_station[12]$/.test(activity.id)){const key=`grammarStation${activity.id.slice(-1)}`;if(profile[key])progressPaths[`${device}/${name}/${key}`]=null;}
   if(subject==='english'&&activity.id==='listening'&&/^battle-/.test(String(profile.listeningUnit2?.runId||'')))progressPaths[`${device}/${name}/listeningUnit2`]=null;
   if(subject==='english'&&activity.id==='writing'&&/^writing-/.test(String(profile.writingBattleUnit2?.runId||'')))progressPaths[`${device}/${name}/writingBattleUnit2`]=null;
  }}
  if(Object.keys(progressPaths).length)await update(ref(db,progressRoot),progressPaths);
  msg(battleLabel+' für '+targetLabel+' zurückgesetzt. Lernfortschritte bleiben erhalten.');await showBattleSeries(subject);
 }catch(e){msg('Spielstände konnten nicht vollständig zurückgesetzt werden: '+e.message,true);}finally{resetBusy=false;}
}
let retroVocabAuditHtml='';
function berlinDayKey(stamp=Date.now()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(stamp));const pick=t=>parts.find(x=>x.type===t)?.value||'';return pick('year')+'-'+pick('month')+'-'+pick('day');}
async function retroCorrectVocabWorkToday(){
 if(!adminLoggedIn||uid!==ADMIN_UID||!db){msg('Bitte als Schiedsrichter anmelden.',true);return;}
 const dayKey=berlinDayKey();
 if(!document.getElementById('retro-battle-mobile-table-style')){
  const style=document.createElement('style');style.id='retro-battle-mobile-table-style';style.textContent=`
   .retro-player-results{margin:8px 0;border:1px solid rgba(255,255,255,.18);border-radius:12px;overflow:hidden;background:rgba(255,255,255,.045)}
   .retro-player-results>summary{display:block;cursor:pointer;list-style:none;padding:13px 15px;font-weight:800;background:rgba(255,255,255,.08)}
   .retro-player-results>summary::-webkit-details-marker{display:none}
   .retro-player-results>summary::after{content:'＋';float:right;font-size:18px}
   .retro-player-results[open]>summary::after{content:'−'}
   .retro-player-results-table{width:100%;border-collapse:collapse;text-align:left}
   .retro-player-results-table th,.retro-player-results-table td{padding:8px;border-bottom:1px solid rgba(255,255,255,.12);vertical-align:top}
   @media(max-width:700px){
    .retro-answer-table-wrap{overflow:visible!important}
    .retro-answer-table{display:block!important;width:100%!important;min-width:0!important;border-collapse:separate!important}
    .retro-answer-table thead{display:none!important}
    .retro-answer-table tbody{display:grid!important;gap:10px!important}
    .retro-answer-table tbody tr{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:5px!important;padding:12px!important;margin:0!important;border:1px solid rgba(255,255,255,.16)!important;border-radius:12px!important;background:rgba(255,255,255,.055)!important}
    .retro-answer-table tbody td{display:grid!important;grid-template-columns:minmax(88px,34%) minmax(0,1fr)!important;align-items:start!important;gap:8px!important;padding:4px 0!important;border:0!important;text-align:left!important;white-space:normal!important;overflow-wrap:anywhere!important;min-width:0!important}
    .retro-answer-table tbody td:before{content:attr(data-label);font-size:12px!important;font-weight:700!important;opacity:.75!important}
    .retro-answer-table tbody td:nth-child(2){line-height:1.35!important}
    .retro-answer-table tbody td:nth-child(2) small{display:block!important;margin-top:3px!important;opacity:.8!important}
   }
  `;document.head.appendChild(style);
 }
 app.innerHTML=card('<h2>Heutige Vokabelarbeit wird geprüft …</h2><p>Gespeicherte Antworten und Wertungen werden abgeglichen.</p>');
 try{
  const rankingSnap=await get(ref(db,'battleRankings/english')),rankingData=rankingSnap.val()||{},activitySet=new Set(['vocab_work_station1','vocab_work_station2']),groups=new Map();
  for(const [key,byName] of Object.entries(rankingData))for(const [name,result] of Object.entries(byName||{})){
   const activity=String(result?.originalActivity||result?.activity||(/^vocab_work_station[12]$/.test(key)?key:'')),roomCode=String(result?.roomCode||String(result?.runId||'').split(':')[0]||'');
   if(!result?.finished||!activitySet.has(activity)||berlinDayKey(Number(result.updatedAt)||0)!==dayKey||!roomCode)continue;
   const group=groups.get(roomCode)||{activity,resultKey:key,records:{}};
   if(group.activity!==activity)continue;group.resultKey=key;group.records[name]=result;groups.set(roomCode,group);
  }
  if(!groups.size){retroVocabAuditHtml='<details open><summary>Rückwirkende Prüfung</summary><p>Für heute wurden keine abgeschlossenen Vokabelarbeit-Räume gefunden.</p></details>';await showBattleSeries('english');return;}
  const report=[];let roomsChecked=0,changedAnswers=0,roomsSkipped=0;
  for(const [roomCode,group] of groups){
   const roomSnap=await get(ref(db,'grammarRooms/'+roomCode)),room=roomSnap.val(),meta=room?.meta||{},station2=meta.kind==='vocab-work-station2',expectedActivity=station2?'vocab_work_station2':'vocab_work_station1';
   if(!room||meta.hostUid!==uid||meta.stage!=='finished'||expectedActivity!==group.activity||berlinDayKey(Number(meta.finishedAt)||Math.max(...Object.values(group.records).map(x=>Number(x.updatedAt)||0)))!==dayKey){roomsSkipped++;continue;}
   const questions=station2?VOCAB_WORK_STATION2_BATTLE_QUESTIONS:VOCAB_WORK_BATTLE_QUESTIONS,players=Object.entries(room.slots||{}).map(([id,p])=>({id,...p})).filter(p=>p.uid&&SOLO_NAMES.includes(p.name)),scores={},reviewsPatch={},playerRows={};
   for(const p of players){scores[p.name]=0;playerRows[p.name]=[];for(let index=0;index<questions.length;index++){
    const q=questions[index],answer=room.submissions?.[index]?.[p.uid],review=room.reviews?.[index]?.[p.uid],text=String(answer?.text||''),correct=vocabWorkAnswerCorrect(q,text);
    if(correct)scores[p.name]++;
    if(answer){reviewsPatch['reviews/'+index+'/'+p.uid]={correct,automatic:true,answer:text,at:Number(answer.at)||Number(review?.at)||Date.now(),retroactiveAudit:true};if(Boolean(review?.correct)!==correct)changedAnswers++;}
    if(answer)playerRows[p.name].push('<tr><td data-label="Aufgabe">'+(index+1)+'</td><td data-label="Kategorie / Aufgabe">'+esc(q?.category||q?.title||'')+'</td><td data-label="Eingegebenes Wort">'+esc(text)+'</td><td data-label="Wertung">'+(correct?'✅ Richtig':'❌ Falsch')+'</td></tr>');
   }}
   const ranked=rankByScore(players,p=>scores[p.name]||0),roomPatch={...reviewsPatch},rankPatch={};for(const p of players){const awarded={};for(let index=0;index<questions.length;index++){const answer=room.submissions?.[index]?.[p.uid],q=questions[index];if(answer&&vocabWorkAnswerCorrect(q,answer.text))awarded[(meta.runId||meta.createdAt||'vocab')+':'+index]=true;}roomPatch['slots/'+p.id+'/score']=(scores[p.name]||0)*10;roomPatch['slots/'+p.id+'/awarded']=awarded;}
   await update(ref(db,'grammarRooms/'+roomCode),roomPatch);
   for(const {row:p,place,tied} of ranked){const previous=group.records[p.name];if(!previous)continue;rankPatch[p.name]={...previous,correct:scores[p.name]||0,maxCorrect:questions.length,bonusPoints:battleBonusPoints(place),place,tied,roomCode};}
   if(Object.keys(rankPatch).length)await update(ref(db,'battleRankings/english/'+group.resultKey),rankPatch);
   const title=station2?'Vokabelarbeit · Station 2':'Vokabelarbeit · Station 1';const playerPanels=players.map(p=>{const rows=playerRows[p.name]||[],table=rows.length?'<div class="retro-answer-table-wrap" style="overflow-x:auto"><table class="retro-player-results-table"><thead><tr><th>Aufgabe</th><th>Kategorie / Aufgabe</th><th>Eingegebenes Wort</th><th>Wertung</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div>':'<p class="muted" style="padding:0 14px">Keine Antworten gespeichert.</p>';return '<details class="retro-player-results"><summary>'+esc(p.name)+' · '+rows.length+' Antworten</summary>'+table+'</details>';}).join('');report.push('<details open><summary>'+esc(title)+' · Raum '+esc(roomCode)+' · '+players.length+' Kinder</summary><div>'+playerPanels+'</div></details>');roomsChecked++;
  }
  retroVocabAuditHtml='<details open><summary>Rückwirkende Prüfung · '+dayKey+' · '+roomsChecked+' Runden korrigiert · '+changedAnswers+' Wertungen geändert'+(roomsSkipped?' · '+roomsSkipped+' nicht zuordenbar':'')+'</summary>'+report.join('')+'</details>';
  await showBattleSeries('english');
 }catch(e){app.innerHTML=card('<h2>Rückwirkende Prüfung fehlgeschlagen</h2><p class="error">'+esc(e.message||e)+'</p>')+card(btn('Zurück zu Englisch','battleSeriesEnglish','alt'));}
}
async function showBattleSeries(subject){
 stopSoloHeartbeat();const title=subject==='math'?'Mathe':'Englisch';
 app.innerHTML=card(`<h2>🏆 ${title} · Battle-Wochenwertung</h2><p>Ergebnisse werden geladen …</p>`)+card(btn('Zurück','home','alt'));
 try{
  const snap=await get(ref(db,`battleRankings/${subject}`)),data=snap.val()||{},weekKey=activityDateKeys().weekKey;
  const weeks=new Set([weekKey]);
  for(const [key,entries] of Object.entries(data)){if(isRemovedVocabBattleActivity('',key)||Object.values(entries||{}).some(rec=>isRemovedVocabBattleActivity(rec,key)))continue;const m=key.match(/^week_(\d{4}-W\d{2})_/);if(m)weeks.add(m[1]);else for(const rec of Object.values(entries||{})){if(rec?.finished&&Number(rec.updatedAt)>0)weeks.add(activityDateKeys(Number(rec.updatedAt)).weekKey);}}
  const selected=Array.from(weeks).sort().reverse();
  const weeklyTables=selected.map(week=>{
   const rows=SOLO_NAMES.map(name=>({name,points:0,played:0,correct:0,bonus:0}));
   const records=[];
   for(const [key,byName] of Object.entries(data)){
    if(isRemovedVocabBattleActivity('',key)||Object.values(byName||{}).some(rec=>isRemovedVocabBattleActivity(rec,key)))continue;
    if(!key.startsWith(`week_${week}_`)){if(key.startsWith('week_'))continue;}
    for(const row of rows){
     const r=byName?.[row.name];if(!r?.finished||isRemovedVocabBattleActivity(r,key))continue;if(!key.startsWith('week_')&&activityDateKeys(Number(r.updatedAt)||0).weekKey!==week)continue;
     const points=Math.max(0,Number(r.bonusPoints)||0),bonus=Math.max(0,Number(r.weeklyBonusPoints)||0);
     row.points+=points+bonus;row.bonus+=bonus;row.correct+=Math.max(0,Number(r.correct)||0);row.played++;
     records.push({name:row.name,label:String(r.label||r.activity||'Battle'),points,bonus,at:Number(r.updatedAt)||0});
    }
   }
   rows.sort((a,b)=>b.points-a.points||b.correct-a.correct||a.name.localeCompare(b.name));
   const dateRange=isoWeekDays(week),period=dateRange.length?`${dateRange[0].slice(8,10)}.${dateRange[0].slice(5,7)}. – ${dateRange[6].slice(8,10)}.${dateRange[6].slice(5,7)}.${dateRange[6].slice(0,4)}`:'';
   const table=`<div style="display:grid;gap:8px;margin:12px 0">${rows.map((r,i)=>`<div style="display:grid;grid-template-columns:42px minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:${i===0&&r.played?'rgba(244,192,80,.15)':'rgba(255,255,255,.055)'};border:1px solid rgba(255,255,255,.10)"><span style="font-size:20px;text-align:center">${r.played?(i===0?'🥇':i===1?'🥈':i===2?'🥉':(i+1)+'.'):'–'}</span><div><strong style="font-size:17px">${esc(r.name)}</strong><div style="opacity:.75;font-size:12px">${r.played} ${r.played===1?'Battle':'Battles'}</div></div><strong style="font-size:22px;white-space:nowrap">${r.points} <span style="font-size:12px;font-weight:400;opacity:.8">Pkt.</span></strong></div>`).join('')}</div>`;
   records.sort((a,b)=>b.at-a.at);
   const history=records.length?`<details><summary>Einzelne Battle-Ergebnisse (${records.length})</summary><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th>Datum</th><th>Kind</th><th>Battle</th><th>Punkte</th></tr></thead><tbody>${records.map(r=>`<tr><td>${r.at?esc(new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(r.at))):'–'}</td><td>${esc(r.name)}</td><td>${esc(r.label)}</td><td>+${r.points+r.bonus}</td></tr>`).join('')}</tbody></table></div></details>`:'<p class="muted">Noch keine Battles in dieser Woche.</p>';
   return `<details ${week===weekKey?'open':''} style="margin:14px 0"><summary style="font-size:17px"><strong>${week===weekKey?'🏆 Aktuelle Woche':'📅 Vergangene Woche'}</strong> · ${esc(period)}</summary>${table}${history}</details>`;
  }).join('');
  const legacy=[];
  for(const [key,byName] of Object.entries(data)){
   if(key.startsWith('week_'))continue;
   for(const name of SOLO_NAMES){
    const r=byName?.[name];if(!r?.finished)continue;
    const stamp=Number(r.updatedAt)||0;
    const day=stamp?new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',dateStyle:'short',timeStyle:'short'}).format(new Date(stamp)):'Datum unbekannt';
    legacy.push({name,label:String(r.label||key),stamp,day,points:Math.max(0,Number(r.bonusPoints)||0)+Math.max(0,Number(r.weeklyBonusPoints)||0)});
   }
  }
  legacy.sort((a,b)=>b.stamp-a.stamp);
  const legacyTable=legacy.length?`<details><summary>Vorhandene ältere Battle-Ergebnisse prüfen (${legacy.length})</summary><p>Diese Datensätze sind weiterhin gespeichert. Das angezeigte Datum entscheidet, zu welcher Woche sie gehören.</p><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th>Datum</th><th>Kind</th><th>Battle</th><th>Punkte</th></tr></thead><tbody>${legacy.map(r=>`<tr><td>${esc(r.day)}</td><td>${esc(r.name)}</td><td>${esc(r.label)}</td><td>${r.points}</td></tr>`).join('')}</tbody></table></div></details>`:'';
  app.innerHTML=card(`<h2>🏆 ${title} · Battle-Wochenwertung</h2><p>Montag–Sonntag · Alle abgeschlossenen Battles dieser Woche</p>${weeklyTables}${weeklyBonusAuditHtml}${subject==='english'?btn('🎁 Wochensieg-Bonus prüfen und fehlende Punkte nachtragen','repairWeeklyBattleBonus'):''}${legacyTable}${subject==='english'?btn('🔎 Heutige Vokabelarbeit-Eingaben prüfen und korrigieren','retroVocabToday'):''}${subject==='english'?retroVocabAuditHtml:''}`)+card(`<div style="display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:10px!important;width:100%;align-items:stretch"><button type="button" class="alt" data-action="${subject==='math'?'battleSeriesMath':'battleSeriesEnglish'}" style="display:block!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding:12px 3px!important;min-height:50px!important;border-radius:12px!important;font-size:13px!important;font-weight:700!important;white-space:nowrap!important">↻ Aktualisieren</button><button type="button" class="alt" data-action="home" style="display:block!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding:12px 3px!important;min-height:50px!important;border-radius:12px!important;font-size:13px!important;font-weight:700!important;white-space:nowrap!important">← Zurück</button></div>`);
 }catch(e){app.innerHTML=card(`<h2>🏆 ${title} · Battle-Wochenwertung</h2><p class="error">Auswertung konnte nicht geladen werden: ${esc(e.message)}</p>`)+card(btn('Zurück zur Übersicht','home','alt'));}
}
function showEnglishSeries(){return showBattleSeries('english');}
function showGrammarSeries(){return showBattleSeries('english');}
function mathLoad(n,b){try{return JSON.parse(localStorage.getItem(mathKey(n,b))||'null');}catch{return null;}}
function mathSave(){if(!mathRun)return;mathRun.updatedAt=Date.now();localStorage.setItem(mathKey(mathName,mathRun.b),JSON.stringify(mathRun));touchLearningActivity(mathName,mathActivityId(mathRun.b));void mathSync();}
async function mathSync(){if(!db||!uid||!mathRun||!mathName)return;try{const stamp=Math.max(Number(resetState?.all)||0,Number(resetState?.[mathName])||0);if(mathRun.updatedAt<=stamp)return;await set(ref(db,`mathProgress/${uid}/${mathName}/battle${mathRun.b+1}`),{done:mathRun.index,score:mathRun.score,mistakes:mathRun.mistakes,updatedAt:mathRun.updatedAt,finished:mathRun.finished});}catch(e){msg('Mathe online noch nicht verfügbar – der Fortschritt bleibt auf diesem Gerät gespeichert.',true);}}
function mathChoose(){mathRun=null;app.innerHTML=card('<h2>🔢 Mathe · Klasse 7 NRW</h2><p>Rationale Zahlen – wer lernt?</p>'+SOLO_NAMES.map((n,i)=>btn(esc(n),`mathName${i}`)).join(''))+card(btn('Zur Fächerauswahl','home','alt'));}
function mathSetName(i){mathName=SOLO_NAMES[i];mathHome();}
function mathHome(){mathRun=null;const titles=['Zahlen vergleichen, addieren und subtrahieren','Multiplizieren und dividieren','Klammern und gemischte Rechnungen'];app.innerHTML=card(`<h2>🔢 Mathe · ${esc(mathName)}</h2><p>Klasse 7 · Rationale Zahlen</p>`+titles.map((t,b)=>{const s=mathLoad(mathName,b);return `<div class="player"><h3>${RATIONAL_MATH_TITLES[b]}</h3><p>${esc(t)}</p><p>${s?.index||0}/30 Aufgaben · ${s?.score||0} Punkte</p>${btn('Neu beginnen',`mathStart${b}`)}${s&&!s.finished?btn('Fortsetzen',`mathResume${b}`,'alt'):''}</div>`;}).join(''))+card(btn('Fach wechseln','home','alt'));}
function mathStart(b,resume=false){const s=resume?mathLoad(mathName,b):null;mathRun=s&&s.index>=0?s:{b,index:0,score:0,finished:false,mistakes:{}};void recordLearningActivity(mathName,mathActivityId(b));mathSave();mathQuestion();}
function mathQuestion(){if(!mathRun)return;if(mathRun.index>=30){mathRun.finished=true;mathSave();app.innerHTML=card(`<h2>🏆 ${RATIONAL_MATH_TITLES[mathRun.b]} geschafft!</h2><p>${mathRun.score} von 300 Punkten</p>`+btn('Zur Übersicht','mathHome'));return;}const q=MATH_BATTLES[mathRun.b][mathRun.index];app.innerHTML=card(`<h2>🔢 ${RATIONAL_MATH_TITLES[mathRun.b]}</h2><p>Aufgabe ${mathRun.index+1}/30 · ${mathRun.score} Punkte</p><h2>${esc(q.q)}</h2><div class="answers">${q.options.map((o,i)=>`<button data-mathanswer="${i}">${esc(o)}</button>`).join('')}</div>`)+card(btn('Zur Mathe-Übersicht','mathHome','alt'));}
function mathAnswer(i){if(!mathRun||mathRun.index>=30)return;const q=MATH_BATTLES[mathRun.b][mathRun.index],ok=i===q.correct;document.querySelectorAll('[data-mathanswer]').forEach(el=>el.disabled=true);if(ok)mathRun.score+=10;else mathRun.mistakes[mathRun.index]=(mathRun.mistakes[mathRun.index]||0)+1;mathRun.index++;mathSave();app.innerHTML=card(`<h2>${ok?'✅ Richtig!':'❌ Leider falsch'}</h2><p>Richtige Lösung: <strong>${esc(q.answerText)}</strong></p><p>${mathRun.score} Punkte</p>`+btn('Weiter ➜','mathNext'));}
function mathAction(v){if(v==='mathChoose')mathChoose();else if(v==='mathHome')mathHome();else if(v==='mathNext')mathQuestion();else if(/^mathName[0-3]$/.test(v))mathSetName(Number(v.slice(-1)));else if(/^mathStart[012]$/.test(v))mathStart(Number(v.slice(-1)));else if(/^mathResume[012]$/.test(v))mathStart(Number(v.slice(-1)),true);else return false;return true;}


// Grammatik-Battle: Originalaufgaben, Texteingaben und Bewertung durch den Schiedsrichter.
const GB_TIME=20000;
let gbCode='',gbRoom=null,gbOff=null,gbRole='',gbSlot='',gbBusy=false,gbTimer=null,gbRetryTimer=null,gbReadRetries=0,gbChooseAction='',gbRoomReady=false,gbRoomListenError=false;
const gbNorm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').trim().toLocaleLowerCase('en').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
function vocabWorkAnswerCorrect(q,text){if(!String(text||'').trim())return false;const category=gbNorm(q?.category),pool=category.includes('water')?VOCAB_WORK_SPORT_POOLS.water:category.includes('ball')?VOCAB_WORK_SPORT_POOLS.ball:category.includes('winter')?VOCAB_WORK_SPORT_POOLS.winter:null;const accepted=pool||((Array.isArray(q?.accepted)?q.accepted:q?.accepted?[q.accepted]:[]));return accepted.map(gbNorm).includes(gbNorm(text));}
const emergencyServiceInitials=['P','F','A','C'];
const gbQuestions=st=>GRAMMAR[st].tasks.flatMap((t,ti)=> (t.items||t.open||[]).map((item,i)=>({task:ti,number:i+1,title:t.title,intro:st===1&&ti===0?'Setze immer has oder have UND die passende 3. Verbform ein. Beide Wörter müssen eingegeben werden.':(t.intro||''),prompt:t.items?item[0]+' _____ '+(st===1&&ti===0?' (has/have + '+(String(item[1]).match(/has\/have\s*\+\s*([^)]*)/)?.[1]?.trim()||String(item[1]).replace(/^\s*\(|\)\s*$/g,''))+')':item[1]):(t.prompts?.[i]||'Schreibe einen vollständigen englischen Satz.'),accepted:t.items?item[2]:null,example:t.open?.[i]||null,image:st===0&&ti===2?'./grammar1-task3.jpg?v=20261022-1':st===0&&ti===3?'./grammar1-task4.jpg?v=20261022-1':st===1&&ti===1?'./grammar2-task2.png?v=20261027-1':null})));
function gbStop(){if(gbOff){gbOff();gbOff=null;}if(gbTimer){clearInterval(gbTimer);gbTimer=null;}if(gbRetryTimer){clearTimeout(gbRetryTimer);gbRetryTimer=null;}gbReadRetries=0;gbRoom=null;gbCode='';gbRole='';gbSlot='';gbChooseAction='';gbRoomReady=false;gbRoomListenError=false;}
function gbListen(){
 if(gbOff){gbOff();gbOff=null;}
 if(gbRetryTimer){clearTimeout(gbRetryTimer);gbRetryTimer=null;}
 const listeningCode=gbCode;
 gbOff=onValue(ref(db,'grammarRooms/'+listeningCode),s=>{
  if(gbCode!==listeningCode)return;
  if(gbRetryTimer){clearTimeout(gbRetryTimer);gbRetryTimer=null;}
  gbReadRetries=0;
  const liveRoom=s.val();if(!liveRoom){if(gbRole==='player')msg('Grammatik-Raum nicht gefunden.',true);return;}
  gbRoom=liveRoom;gbRoomReady=true;try{gbRender();}catch(e){console.error('Lobby render failed',e);if(gbRole==='host'){app.innerHTML=card('<h2>Warteraum</h2><p>Raumcode: '+esc(gbCode)+'</p><p>Spieler: '+Object.values(liveRoom.slots||{}).map(p=>esc(p.name)).join(', ')+'</p>'+btn('Battle starten','gbStart'));}else msg('Anzeige fehlgeschlagen: '+e.message,true);}
 },e=>{
  if(gbCode!==listeningCode)return;
  const age=Date.now()-Number(gbRoom?.meta?.createdAt||Date.now());
  if(gbRole==='host'&&e.code==='PERMISSION_DENIED'&&age<30000&&gbReadRetries<20){
   gbReadRetries++;
   gbRetryTimer=setTimeout(()=>{gbRetryTimer=null;if(gbCode===listeningCode&&gbRole==='host')gbListen();},Math.min(1500,300+gbReadRetries*100));
   return;
  }
  if(gbRole==='host'){gbRoomListenError=true;const title=gbRoom?.meta?.kind==='vocab-work'||gbRoom?.meta?.kind==='vocab-work-station2'?'Vokabelarbeit-Warteraum':'Grammatik-Warteraum';app.insertAdjacentHTML('beforeend',card('<h2>⚠️ '+title+' nicht erreichbar</h2><p>Raumcode: <strong>'+esc(gbCode)+'</strong></p><p class="error">Firebase-Lesefehler: '+esc(e.code||e.message||e)+'</p><p class="muted">Der Warteraum bleibt sichtbar; die Fehlermeldung löst keinen Sprung nach oben aus.</p>')+card(btn('Zurück zu Battle starten','home','alt')));}
  else msg('Grammatik-Battle: '+e.message,true);
 });
}
function gbPlayers(){return Object.entries(gbRoom?.slots||{}).map(([id,v])=>({id,...v})).filter(p=>SOLO_NAMES.includes(p.name)).sort((a,b)=>(b.score||0)-(a.score||0));}
function gbRanking(){return rankByScore(gbPlayers()).map(({row:p,place,tied})=>{const weekly=Number(gbRoom?.meta?.weeklyAwards?.[p.name])||0;return `<div class="player row"><span>${place}. ${esc(p.name)}</span><strong>${p.score||0} P${gbRoom?.meta?.stage==='finished'?` · ${Math.floor((Number(p.score)||0)/10)} richtig · +${battleBonusPoints(place)} Battle-Punkte${weekly?` · +${weekly} Wochenbonus`:''}${tied?' (Gleichstand)':''}`:''}</strong></div>`;}).join('')||'<p>Warte auf Spieler.</p>';}
let gbAutoBusy=false;
async function gbAutoAdvance(){
 if(gbAutoBusy||gbRole!=='host'||!gbRoom||gbRoom.meta?.stage!=='question'||Date.now()<Number(gbRoom.meta.deadline||0))return;
 gbAutoBusy=true;
 try{
  const m=gbRoom.meta,idx=Number(m.index||0),isWork=m.kind==='vocab-work'||m.kind==='vocab-work-station2';
  const questions=m.kind==='vocab-work-station2'?VOCAB_WORK_STATION2_BATTLE_QUESTIONS:isWork?VOCAB_WORK_BATTLE_QUESTIONS:gbQuestions(Number(m.station||0));
  const q=questions[idx];if(!q)return;
  const accepted=[...(Array.isArray(q.accepted)?q.accepted:q.accepted?[q.accepted]:[]),...(q.example?[q.example]:[])].map(gbNorm);
  const submissions=gbRoom.submissions?.[idx]||{};
  for(const p of gbPlayers()){
   const answer=submissions[p.uid];
   const correct=!!answer&&(isWork?vocabWorkAnswerCorrect(q,answer.text):accepted.includes(gbNorm(answer.text)));
   await set(ref(db,'grammarRooms/'+gbCode+'/reviews/'+idx+'/'+p.uid),{correct,at:Date.now(),automatic:true});
   if(correct)await awardRoomPointsOnce('grammarRooms/'+gbCode,p.id,(m.runId||m.createdAt)+':'+idx,10);
   if(!isWork)await saveGrammarProgress(p,Number(m.station)||0,idx,correct,m.runId||gbCode,questions.length);
  }
  const latest=await get(ref(db,'grammarRooms/'+gbCode+'/meta'));
  if(latest.val()?.stage!=='question'||Number(latest.val()?.index)!==idx)return;
  await update(ref(db,'grammarRooms/'+gbCode+'/meta'),idx+1>=questions.length?{stage:'finished',deadline:0}:{stage:'question',index:idx+1,deadline:Date.now()+GB_TIME});
 }catch(e){console.error('Automatische Battle-Auswertung fehlgeschlagen',e);if(status)status.textContent='Automatische Auswertung: '+(e.message||e);}
 finally{gbAutoBusy=false;}
}
function gbClock(){if(!gbRoom||gbRoom.meta?.stage!=='question')return;if(gbRole==='host')void gbAutoAdvance();const el=document.querySelector('#gb-clock');if(el)el.textContent='⏱️ '+Math.max(0,Math.ceil((Number(gbRoom.meta.deadline||0)-Date.now())/1000))+' Sekunden';}

function gbChoose(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}app.innerHTML=card('<h2>🏆 Grammatik-Battle</h2><p>Die Kinder tippen die Antworten selbst ein. Die Auswertung und der Wechsel zur nächsten Frage erfolgen automatisch.</p><label>Station<select id="gb-station"><option value="0">Station 1</option><option value="1">Station 2</option></select></label>'+btn('Raum erstellen','gbCreate'))+card(btn('Zurück','home','alt'));}
async function gbCreate(stationChoice=null){const station=Number.isInteger(stationChoice)?stationChoice:Number(document.querySelector('#gb-station')?.value||0);return vocabWorkCreateRoom('grammar','Grammatik · Station '+(station+1),station===0?'grammar-station-1':'grammar-station-2',station);/*
 if(!authStateReady){waitForBattleAuth(Number.isInteger(stationChoice)?(stationChoice===0?'grammar-station-1':'grammar-station-2'):'grammar-station-1');return;}
 const action=Number.isInteger(stationChoice)?(stationChoice===0?'grammar-station-1':'grammar-station-2'):'grammar-station-1';
 if(!adminLoggedIn||uid!==ADMIN_UID){pendingBattleStart=action;loginForm();return;}
 const station=Number.isInteger(stationChoice)?stationChoice:Number(document.querySelector('#gb-station')?.value||0);
 gbStop();gbCode=String(Math.floor(100000+Math.random()*900000));gbRole='host';
 const roomCode=gbCode,meta={hostUid:uid,station,index:0,stage:'lobby',deadline:0,createdAt:Date.now()};
 gbChooseAction=action;gbRoom={meta,slots:{}};gbRoomReady=false;gbRoomListenError=false;status.textContent='';
 gbRender();
 window.scrollTo({top:0,behavior:'instant'});
 try{
  await refreshRefereeSession();
  await set(ref(db,'grammarRooms/'+roomCode+'/meta'),meta);
  if(gbCode===roomCode&&gbRole==='host'){gbRoomReady=true;gbListen();}
 }catch(e){
  if(gbCode===roomCode&&gbRole==='host'){app.innerHTML=card('<h2>⚠️ Grammatikraum konnte nicht erstellt werden</h2><p>Raumcode: '+esc(roomCode)+'</p><p class="error">Firebase-Fehler: '+esc(e.code||e.message||'Unbekannter Fehler')+'</p>')+card(btn('Zurück zu Battle starten','home','alt'));window.scrollTo({top:0,behavior:'instant'});}
 }
}
*/}function gbAnswerLog(qs){const rows=[];for(let index=0;index<qs.length;index++){const submissions=gbRoom.submissions?.[index]||{},reviews=gbRoom.reviews?.[index]||{};for(const p of gbPlayers()){const answer=submissions[p.uid],review=reviews[p.uid];if(!answer&&!review)continue;rows.push('<tr><td>'+String(index+1)+'</td><td>'+esc(qs[index]?.title||'')+'</td><td>'+esc(p.name)+'</td><td style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(answer?.text??review?.answer??'')+'</td><td>'+(review?(review.correct?'✅ Richtig':'❌ Falsch'):'⏳ Noch offen')+'</td></tr>');}}return '<h3>Antworten je Kind und Aufgabe</h3><p class="muted">Die tatsächlich eingegebenen Wörter und die Wertung bleiben hier während des Battles sichtbar.</p><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th>Nr.</th><th>Aufgabe</th><th>Kind</th><th>Eingabe</th><th>Wertung</th></tr></thead><tbody>'+(rows.join('')||'<tr><td colspan="5">Noch keine Antworten eingegangen.</td></tr>')+'</tbody></table></div>';}function gbRender(){const m=gbRoom.meta||{};if(gbRole==='host'&&m.stage==='lobby'){const players=Object.values(gbRoom.slots||{}).filter(p=>p&&p.name);app.innerHTML=card('<h2>📝 Warteraum</h2><p>Raumcode</p><div class="big">'+esc(gbCode)+'</div><h3>Angemeldete Kinder ('+players.length+')</h3>'+(players.length?players.map(p=>'<p>✅ '+esc(p.name)+'</p>').join(''):'<p>Noch kein Kind angemeldet.</p>')+btn('▶️ Battle starten','gbStart'))+card(btn('Zur Startseite','home','alt'));return;}if(m.stage==='finished'&&gbRole==='host')void saveCompetitionResults(m,gbPlayers(),competitionActivity(m),gbCode,m.runId);const isVocabWork=m.kind==='vocab-work'||m.kind==='vocab-work-station2',isVocabWork2=m.kind==='vocab-work-station2',qs=isVocabWork2?VOCAB_WORK_STATION2_BATTLE_QUESTIONS:isVocabWork?VOCAB_WORK_BATTLE_QUESTIONS:gbQuestions(Number(m.station||0)),q=qs[Number(m.index||0)],image=q?.image?`<img src="${esc(q.image)}" alt="Bild zu ${esc(q.title)}" style="display:block;width:min(100%,340px);height:190px;object-fit:contain;background:#fff;border-radius:14px;border:2px solid #a9bad0;padding:8px;margin:12px auto">`:'',stage=m.stage,title=isVocabWork2?'Vokabelarbeit · Station 2 · Seiten 1 + 2':isVocabWork?'Vokabelarbeit · Station 1 · Seiten 1 + 2':`Grammatik · Station ${Number(m.station)+1}`;if(gbRole==='player'){const answer=gbRoom.submissions?.[m.index]?.[uid],review=gbRoom.reviews?.[m.index]?.[uid],body=stage==='lobby'?'<h3>Warteraum</h3><p>Warte, bis der Schiedsrichter startet.</p>':stage==='finished'?`<h3>${isVocabWork?'Vokabelarbeit':'Grammatik'}-Battle beendet</h3><p>Deine Punkte stehen in der Rangliste.</p>`:q?`<h3>${esc(q.title)}</h3>${image}<p>${esc(q.prompt)}</p><p id="gb-clock"></p>${review?`<p class="${review.correct?'good':'error'}">${review.correct?'✅ Als richtig gewertet':'❌ Als falsch gewertet'}</p>`:answer?'<p>Antwort abgegeben. Warte auf den Schiedsrichter.</p>':`<label>Deine Antwort<input data-gbtext maxlength="500" autocomplete="off" style="background:#fff;color:#172033;border:2px solid #a9bad0;border-radius:12px;padding:14px;font-size:1.1rem;width:100%;box-sizing:border-box"></label>${btn('Antwort abgeben','gbSubmit')}`}<p class="muted">Schreibe die vollständige englische Lösung.</p>`:'<p>Aufgabe wird geladen …</p>';app.innerHTML=card(`<h2>📝 ${esc(title)}</h2><p>Raumcode <strong>${esc(gbCode)}</strong> · Aufgabe ${Math.min(qs.length,Number(m.index)+1)} von ${qs.length}</p>${body}`)+card(btn('Zur Startseite','home','alt'));if(gbTimer)clearInterval(gbTimer);if(stage==='question'){gbTimer=setInterval(gbClock,1000);gbClock();}return;}let out=card(`<h2>${isVocabWork?'📝':'🏆'} ${esc(title)}</h2><p>Raumcode</p><div class="big">${esc(gbCode)}</div><p>${stage==='finished'?'Beendet':`Aufgabe ${Math.min(qs.length,Number(m.index)+1)} von ${qs.length}`}</p>${gbRanking()}`);
if(gbRole==='host'&&stage!=='lobby')out+=card(gbAnswerLog(qs));if(stage==='lobby')out+=card('<h3>Warteraum</h3><p>Die Kinder treten mit dem Raumcode bei.</p>'+(gbRoomReady?btn('▶️ Battle starten','gbStart'):'<p class="muted">Warteraum wird bestätigt …</p><button type="button" disabled>⏳ Warteraum wird angelegt</button>'));
if(stage==='question'&&q){const submissions=gbRoom.submissions?.[m.index]||{};out+=card('<h3>'+esc(q.title)+'</h3>'+image+'<p>'+esc(q.prompt)+'</p><p id="gb-clock"></p><p>Automatische Auswertung nach 15 Sekunden.</p>'+gbPlayers().map(p=>'<p>'+esc(p.name)+': '+(submissions[p.uid]?'Eingegeben: '+esc(submissions[p.uid].text||'(leer)'):'Wartet auf Antwort')+'</p>').join(''));}
if(stage==='finished')out+=card('<h2>🏆 Endstand</h2>'+gbRanking()+btn('Neues Spiel','gbRestart'));
app.innerHTML=out+card(btn('Zur Startseite','home','alt'));if(gbTimer)clearInterval(gbTimer);if(stage==='question'){gbTimer=setInterval(gbClock,1000);gbClock();}}
async function gbSubmit(){if(gbRole!=='player'||gbRoom?.meta?.stage!=='question'||gbRoom.submissions?.[gbRoom.meta.index]?.[uid])return;const text=document.querySelector('[data-gbtext]')?.value.trim();if(!text){msg('Schreibe zuerst deine Antwort.',true);return;}if(Date.now()>Number(gbRoom.meta.deadline||0)){msg('Die Antwortzeit ist abgelaufen.',true);return;}try{await set(ref(db,`grammarRooms/${gbCode}/submissions/${gbRoom.meta.index}/${uid}`),{text,at:Date.now()});}catch(e){msg('Grammatik-Antwort konnte nicht gespeichert werden: '+e.message,true);}}
async function saveGrammarProgress(player,station,index,correct,runId,total){if(!player?.uid||!player?.name)return;const progressRef=ref(db,`soloProgress/${player.uid}/${player.name}/grammarStation${station+1}`);await runTransaction(progressRef,current=>{const next=current?.runId===runId?{...current}:{runId,done:0,score:0,correct:0,mistakes:{},processed:{}};next.processed=next.processed||{};const processedKey=station+':'+index;if(next.processed[processedKey])return next;next.processed[processedKey]=true;const mistakes={...(next.mistakes||{})};if(!correct)mistakes[index]=(Number(mistakes[index])||0)+1;next.done=Math.min(total,(Number(next.done)||0)+1);next.score=(Number(next.score)||0)+(correct?10:0);next.correct=(Number(next.correct)||0)+(correct?1:0);next.total=total;next.station=station+1;next.mistakes=mistakes;next.finished=next.done>=total;next.updatedAt=Date.now();next.timestamp=next.updatedAt;return next;});}
async function gbHost(action){if(!adminLoggedIn||uid!==ADMIN_UID||gbRoom?.meta?.hostUid!==uid||gbBusy)return;gbBusy=true;try{const m=gbRoom.meta,isVocabWork=m.kind==='vocab-work'||m.kind==='vocab-work-station2',isVocabWork2=m.kind==='vocab-work-station2',qs=isVocabWork2?VOCAB_WORK_STATION2_BATTLE_QUESTIONS:isVocabWork?VOCAB_WORK_BATTLE_QUESTIONS:gbQuestions(Number(m.station));if(action==='gbStart'){if(!gbPlayers().length){msg('Mindestens ein Spieler muss beitreten.',true);return;}const runId=`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,weeklyFields=await weeklyAwardStartFields();await update(ref(db,`grammarRooms/${gbCode}/meta`),{...weeklyFields,stage:'question',index:0,deadline:Date.now()+GB_TIME,runId});}
else if(action==='gbNext'){const n=Number(m.index)+1;await update(ref(db,`grammarRooms/${gbCode}/meta`),n>=qs.length?{stage:'finished',deadline:0}:{stage:'question',index:n,deadline:Date.now()+GB_TIME});}
else if(action==='gbRestart'){await remove(ref(db,`grammarRooms/${gbCode}/submissions`));await remove(ref(db,`grammarRooms/${gbCode}/reviews`));for(const p of gbPlayers())await update(ref(db,`grammarRooms/${gbCode}/slots/${p.id}`),{score:0,awarded:{}});await update(ref(db,`grammarRooms/${gbCode}/meta`),{stage:'lobby',index:0,deadline:0});}
else {const yes=action.startsWith('gbYes_'),playerUid=action.slice(yes?6:5),ans=gbRoom.submissions?.[m.index]?.[playerUid];if(!ans||gbRoom.reviews?.[m.index]?.[playerUid])return;const p=gbPlayers().find(x=>x.uid===playerUid);if(p){if(yes)await awardRoomPointsOnce(`grammarRooms/${gbCode}`,p.id,`${m.runId||m.createdAt||'grammar'}:${m.index}`,10);if(!isVocabWork)await saveGrammarProgress(p,Number(m.station)||0,Number(m.index)||0,yes,m.runId||`${gbCode}-${m.createdAt||0}`,qs.length);}await set(ref(db,`grammarRooms/${gbCode}/reviews/${m.index}/${playerUid}`),{correct:yes,at:Date.now()});}}catch(e){msg('Grammatik-Aktion fehlgeschlagen: '+e.message,true);}finally{gbBusy=false;}}

// Writing-Battle: children submit short original texts; the referee reviews them.
const WB_TIME=90000;
let wbCode='',wbRoom=null,wbOff=null,wbRole='',wbSlot='',wbBusy=false,wbTimer=null,wbDraft='',wbDraftIndex=-1;
function wbStop(){if(wbOff){wbOff();wbOff=null;}if(wbTimer){clearInterval(wbTimer);wbTimer=null;}wbRoom=null;wbCode='';wbRole='';wbSlot='';}
function wbListen(){if(wbOff)wbOff();wbOff=onValue(ref(db,`grammarRooms/${wbCode}`),s=>{wbRoom=s.val();if(!wbRoom){msg('Writing-Raum nicht gefunden.',true);return;}wbRender();},e=>msg('Writing-Battle: '+e.message,true));}
function wbPlayers(){return Object.entries(wbRoom?.slots||{}).map(([id,v])=>({id,...v})).filter(p=>SOLO_NAMES.includes(p.name)).sort((a,b)=>(b.score||0)-(a.score||0));}
function wbRank(){return rankByScore(wbPlayers()).map(({row:p,place,tied})=>{const weekly=Number(wbRoom?.meta?.weeklyAwards?.[p.name])||0;return `<div class="player row"><span>${place}. ${esc(p.name)}</span><strong>${p.score||0} P${wbRoom?.meta?.stage==='finished'?` · ${Math.floor((Number(p.score)||0)/10)} richtig · +${battleBonusPoints(place)} Battle-Punkte${weekly?` · +${weekly} Wochenbonus`:''}${tied?' (Gleichstand)':''}`:''}</strong></div>`;}).join('')||'<p>Warte auf die Kinder.</p>';}
function writingBattleChoose(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}app.innerHTML=card(`<h2>✍️ Writing-Battle</h2><p>Die Kinder schreiben eigene Antworten. Du liest sie, bewertest sie und startest jede nächste Aufgabe. Pro Aufgabe gibt es bis zu 90 Sekunden.</p><p>Die sechs Aufgaben üben Adjektive/Adverbien, Simple Past und den kurzen Artikel.</p>${btn('Writing-Raum erstellen','wbCreate')}`)+card(btn('Zurück','home','alt'));}
async function wbCreate(){if(!adminLoggedIn||uid!==ADMIN_UID){loginForm();return;}wbStop();wbCode=String(Math.floor(100000+Math.random()*900000));wbRole='host';try{await set(ref(db,`grammarRooms/${wbCode}/meta`),{hostUid:uid,kind:'writing',stage:'lobby',index:0,deadline:0,createdAt:Date.now()});wbListen();}catch(e){msg('Writing-Raum konnte nicht erstellt werden: '+e.message,true);}}
function wbRender(){
 const m=wbRoom?.meta||{},i=Number(m.index||0),q=WRITING_BATTLE[i];if(m.stage==='finished'&&wbRole==='host')void saveCompetitionResults(m,wbPlayers(),competitionActivity(m,'writing'),wbCode,m.runId);
 if(wbRole==='player'){
  if(wbDraftIndex!==i){wbDraft='';wbDraftIndex=i;}else{const currentDraft=document.querySelector('[data-wbtext]')?.value;if(currentDraft!==undefined)wbDraft=currentDraft;}
  const submitted=wbRoom.submissions?.[i]?.[uid],review=wbRoom.reviews?.[i]?.[uid];let body='';
  if(m.stage==='lobby')body='<h3>Warteraum</h3><p>Du bist dabei. Warte, bis der Schiedsrichter startet.</p>';
  else if(m.stage==='question'&&q){
   body=`<h3>${esc(q.title)}</h3><p>${esc(q.prompt)}</p><p id="wb-clock"></p>`;
   if(submitted){body+='<p class="good">✅ Antwort abgeschickt. Warte auf die nächste Aufgabe.</p>';if(review)body+=`<p>${review.correct?'✅ Richtig – 10 Punkte':'Noch nicht ganz – diesmal keine Punkte'}</p>`;body+=`<div class="player"><strong>Deine Antwort</strong><p style="white-space:pre-wrap">${esc(submitted.text)}</p></div>`;}
   else body+='<label>Deine Antwort<textarea data-wbtext rows="5" maxlength="1000" placeholder="Schreibe deinen englischen Satz oder Text hier …" style="width:100%;padding:12px;border-radius:10px;font:inherit">'+esc(wbDraft)+'</textarea></label><p class="muted">Prüfe Satzanfang, Zeitform und Adjektive/Adverbien, bevor du abschickst.</p>'+btn('Antwort abschicken','wbSubmit');
  }else if(m.stage==='finished')body='<h3>🏁 Das Battle ist beendet</h3><p>Danke fürs Schreiben!</p>'+wbRank();
  else body='<p>Die Aufgabe ist beendet. Warte auf den Schiedsrichter.</p>';
  app.innerHTML=card(`<h2>✍️ Writing-Battle · ${esc(wbRoom.slots?.[wbSlot]?.name||'')}</h2><p>Raumcode: <strong>${esc(wbCode)}</strong></p>${body}`)+card(btn('Zur Startseite','home','alt'));
  if(wbTimer)clearInterval(wbTimer);if(m.stage==='question')wbTimer=setInterval(wbClock,1000);wbClock();return;
 }
 const stage=m.stage;let out=card(`<h2>✍️ Writing-Battle · Unit 2</h2><p>Raumcode</p><div class="big">${esc(wbCode)}</div><p>${stage==='finished'?'Beendet':`Aufgabe ${Math.min(WRITING_BATTLE.length,i+1)} von ${WRITING_BATTLE.length}`}</p>${wbRank()}`);
 if(stage==='lobby')out+=card('<h3>Warteraum</h3><p>Die Kinder treten über „Spiel beitreten“ und den Raumcode bei.</p>'+btn('▶️ Battle starten','wbStart'));
 if(stage==='question'&&q){const submissions=wbRoom.submissions?.[i]||{},reviews=wbRoom.reviews?.[i]||{};out+=card(`<h3>${esc(q.title)}</h3><p>${esc(q.prompt)}</p><p id="wb-host-clock"></p><p><strong>Beispielantwort:</strong> ${esc(q.sample)}</p><p class="muted">Bewerte die passende Antwort mit ✅ Richtig. Andere englische Formulierungen können ebenfalls richtig sein.</p>`+wbPlayers().map(p=>{const ans=submissions[p.uid],r=reviews[p.uid];return `<div class="player"><strong>${esc(p.name)}</strong><p style="white-space:pre-wrap">${ans?esc(ans.text):'Noch keine Antwort'}</p>${r?`<p>${r.correct?'✅ Richtig – bewertet':'❌ Noch nicht ganz – bewertet'}</p>`:ans?`${btn('✅ Richtig',`wbYes_${p.uid}`)} ${btn('❌ Noch nicht ganz',`wbNo_${p.uid}`,'alt')}`:''}</div>`;}).join('')+btn('Nächste Aufgabe ➜','wbNext'));}
 if(stage==='finished')out+=card('<h2>🏆 Endstand</h2>'+wbRank()+btn('Neues Spiel','wbRestart'));
 app.innerHTML=out+card(btn('Zur Startseite','home','alt'));if(wbTimer)clearInterval(wbTimer);if(stage==='question')wbTimer=setInterval(wbClock,1000);wbClock();
}
function wbClock(){const m=wbRoom?.meta;if(m?.stage!=='question')return;const text='⏱️ '+Math.max(0,Math.ceil((Number(m.deadline||0)-Date.now())/1000))+' Sekunden';for(const id of ['wb-clock','wb-host-clock']){const e=document.getElementById(id);if(e)e.textContent=text;}}
async function wbSubmit(){if(wbRole!=='player'||wbRoom?.meta?.stage!=='question'||wbRoom.submissions?.[wbRoom.meta.index]?.[uid])return;const text=document.querySelector('[data-wbtext]')?.value.trim();if(!text){msg('Schreibe zuerst deine Antwort.',true);return;}if(Date.now()>Number(wbRoom.meta.deadline||0)){msg('Die Schreibzeit ist abgelaufen.',true);return;}try{await set(ref(db,`grammarRooms/${wbCode}/submissions/${wbRoom.meta.index}/${uid}`),{text,at:Date.now()});wbDraft='';}catch(e){msg('Antwort konnte nicht abgeschickt werden: '+e.message,true);}}
async function saveWritingBattleProgress(p,index,correct,runId){if(!p?.uid||!p?.name)return;await runTransaction(ref(db,`soloProgress/${p.uid}/${p.name}/writingBattleUnit2`),old=>{const s=old?.runId===runId?{...old}:{runId,done:0,total:WRITING_BATTLE.length,score:0,mistakes:0,processed:{}};s.processed=s.processed||{};const processedKey=String(index);if(s.processed[processedKey])return s;s.processed[processedKey]=true;s.done=Math.min(WRITING_BATTLE.length,(Number(s.done)||0)+1);if(correct)s.score=(Number(s.score)||0)+10;else s.mistakes=(Number(s.mistakes)||0)+1;s.total=WRITING_BATTLE.length;s.finished=s.done>=WRITING_BATTLE.length;s.updatedAt=Date.now();s.timestamp=s.updatedAt;return s;});}
async function wbHost(action){if(!adminLoggedIn||uid!==ADMIN_UID||wbRole!=='host'||wbRoom?.meta?.hostUid!==uid||wbBusy)return;wbBusy=true;try{const m=wbRoom.meta,i=Number(m.index||0);if(action==='wbStart'){if(!wbPlayers().length){msg('Mindestens ein Kind muss beitreten.',true);return;}const runId=`writing-${Date.now()}`,weeklyFields=await weeklyAwardStartFields();await update(ref(db,`grammarRooms/${wbCode}/meta`),{...weeklyFields,stage:'question',index:0,deadline:Date.now()+WB_TIME,runId});}else if(action==='wbNext'){const n=i+1;await update(ref(db,`grammarRooms/${wbCode}/meta`),n>=WRITING_BATTLE.length?{stage:'finished',deadline:0}:{stage:'question',index:n,deadline:Date.now()+WB_TIME});}else if(action==='wbRestart'){await remove(ref(db,`grammarRooms/${wbCode}/submissions`));await remove(ref(db,`grammarRooms/${wbCode}/reviews`));for(const p of wbPlayers())await update(ref(db,`grammarRooms/${wbCode}/slots/${p.id}`),{score:0,awarded:{}});await update(ref(db,`grammarRooms/${wbCode}/meta`),{stage:'lobby',index:0,deadline:0});}else{const yes=action.startsWith('wbYes_'),playerUid=action.slice(yes?6:5),ans=wbRoom.submissions?.[i]?.[playerUid];if(!ans||wbRoom.reviews?.[i]?.[playerUid])return;const p=wbPlayers().find(x=>x.uid===playerUid);if(p){if(yes)await awardRoomPointsOnce(`grammarRooms/${wbCode}`,p.id,`writing:${m.runId||m.createdAt||'writing'}:${i}`,10);await saveWritingBattleProgress(p,i,yes,m.runId||`${wbCode}-${m.createdAt||0}`);}await set(ref(db,`grammarRooms/${wbCode}/reviews/${i}/${playerUid}`),{correct:yes,at:Date.now()});}}catch(e){msg('Writing-Battle-Aktion fehlgeschlagen: '+e.message,true);}finally{wbBusy=false;}}

document.addEventListener('input',e=>{if(e.target?.matches('[data-wbtext]'))wbDraft=e.target.value;if(e.target?.matches('[data-writingtext]')){const s=writingLoad(),t=WRITING_TASKS[writingIndex];s.texts=s.texts||{};s.texts[t.id]=e.target.value;localStorage.setItem(writingKey(),JSON.stringify(s));void syncWritingProgress(s);}else if(e.target?.matches('[data-writingplan]')){const s=writingLoad(),t=WRITING_TASKS[writingIndex];s.plans=s.plans||{};s.plans[t.id]=e.target.value;localStorage.setItem(writingKey(),JSON.stringify(s));void syncWritingProgress(s);}});
document.addEventListener('change',e=>{if(e.target?.id==='subject-choice')updateBattleChoices();if(e.target?.id==='live-child-filter-main'||e.target?.id==='live-child-filter-english'||e.target?.id==='live-child-filter-math'){liveChildFilter=e.target.value;localStorage.setItem('vb_live_child_filter',liveChildFilter);renderDashboard(liveDashboardData.english,liveDashboardData.math,liveDashboardData.activity,liveDashboardData.series);}if(e.target?.hasAttribute('data-writingcheck')){const s=writingLoad(),t=WRITING_TASKS[writingIndex];s.checks=s.checks||{};s.checks[t.id]=s.checks[t.id]||[];s.checks[t.id][Number(e.target.dataset.writingcheck)]=e.target.checked;localStorage.setItem(writingKey(),JSON.stringify(s));void syncWritingProgress(s);}});
function showBattleRebuildNotice(subject='Englisch'){app.innerHTML=card('<h2>🧩 '+esc(subject)+'-Battles werden neu befüllt</h2><p>Die bisherigen Battle-Inhalte sind entfernt. Hier kommen neue Aufgaben hinein. Die Buttons bleiben bestehen.</p>')+card(btn('Zur Startseite','home','alt'));}
document.addEventListener('click',e=>{if(e.eventPhase!==1)return;const action=e.target.closest('[data-action]')?.dataset.action||'';const englishActions=['host','vocabWorkBattleChoose','vocabWorkStation2BattleChoose','listenBattleChoose','readingBattleChoose','gbChoose','writingBattleChoose','vocabWorkHomeStart','vocabWorkStation2HomeStart','gbHomeStation1','gbHomeStation2','vocabWorkBattleCreate','vocabWorkStation2BattleCreate','listeningBattleCreate','readingBattleCreate','wbCreate','gbCreate'];const mathActions=['mathHost','mathExamChoose','fractionBattleChoose','mathExamCreate','fractionBattleCreate'];if(englishActions.includes(action)||mathActions.includes(action)){e.preventDefault();e.stopImmediatePropagation();showBattleRebuildNotice(mathActions.includes(action)?'Mathe':'Englisch');}},true);
document.addEventListener('click',e=>{const battleAction=e.target.closest('[data-action]')?.dataset.action;if(['vocabWorkHomeStart','vocabWorkStation2HomeStart','gbHomeStation1','gbHomeStation2'].includes(battleAction)){e.preventDefault();status.textContent='Battle-Button erkannt. Schiedsrichter-Anmeldung wird geprüft …';}const clearLive=e.target.closest('[data-clear-child-live]');if(clearLive){const name=clearLive.dataset.clearChildLive;if(window.confirm('Live-Anzeige für '+name+' zurücksetzen? Gespeicherte Wertungen bleiben erhalten.'))clearChildLiveView(name);return;}const childButton=e.target.closest('[data-dashboard-child]');if(childButton){liveChildFilter=childButton.dataset.dashboardChild;localStorage.setItem('vb_live_child_filter',liveChildFilter);renderDashboard(liveDashboardData.english,liveDashboardData.math,liveDashboardData.activity,liveDashboardData.series);return;}const subjectButton=e.target.closest('[data-dashboard-subject]');if(subjectButton){liveDashboardSubject=subjectButton.dataset.dashboardSubject==='math'?'math':'english';localStorage.setItem('vb_live_dashboard_subject',liveDashboardSubject);for(const button of app.querySelectorAll('[data-dashboard-subject]'))button.setAttribute('aria-pressed',String(button===subjectButton));for(const panel of app.querySelectorAll('[data-dashboard-panel]'))panel.hidden=panel.dataset.dashboardPanel!==liveDashboardSubject;return;}const ga=e.target.closest('[data-action]')?.dataset.action;if(ga==='mathExamChoose'){mathExamChoose();return;}if(ga==='mathExamCreate'){void mathExamCreate();return;}if(ga==='fractionBattleChoose'){fractionBattleChoose();return;}if(ga==='fractionBattleCreate'){void fractionBattleCreate();return;}if(ga==='vocabWorkHomeStart'){vocabWorkHomeStart();return;}if(ga==='vocabWorkStation2HomeStart'){vocabWorkStation2HomeStart();return;}if(ga==='vocabWorkBattleChoose'){vocabWorkBattleChoose();return;}if(ga==='vocabWorkStation2BattleChoose'){vocabWorkStation2BattleChoose();return;}if(ga==='vocabWorkStation2BattleCreate'){void vocabWorkStation2BattleCreate();return;}if(ga==='vocabWorkBattleCreate'){void vocabWorkBattleCreate();return;}if(ga==='listenBattleChoose'){listeningBattleChoose();return;}if(ga==='listeningBattleCreate'){void listeningBattleCreate();return;}if(ga==='gbHomeStation1'){grammarBattleHomeStart(0);return;}if(ga==='gbHomeStation2'){grammarBattleHomeStart(1);return;}if(ga==='gbChoose'){gbChoose();return;}if(ga==='gbCreate'){void gbCreate();return;}if(ga==='writingBattleChoose'){writingBattleChoose();return;}if(ga==='wbCreate'){void wbCreate();return;}if(['wbStart','wbNext','wbRestart'].includes(ga)||/^wb(Yes|No)_/.test(ga||'')){void wbHost(ga);return;}if(ga==='wbSubmit'){void wbSubmit();return;}if(ga==='gbSubmit'){void gbSubmit();return;}if(['gbStart','gbNext','gbRestart'].includes(ga)||/^gb(Yes|No)_/.test(ga||'')){void gbHost(ga);return;}const ma=e.target.closest('[data-mathanswer]');if(ma){mathAnswer(Number(ma.dataset.mathanswer));return;}const mathButton=e.target.closest('[data-action]');if(mathButton&&mathAction(mathButton.dataset.action))return;const a=e.target.closest('[data-action]'),ans=e.target.closest('[data-answer]'),sa=e.target.closest('[data-soloanswer]'),ra=e.target.closest('[data-readinganswer]'),la=e.target.closest('[data-listenanswer]');if(ans){answer(Number(ans.dataset.answer));return;}if(sa){soloAnswer(Number(sa.dataset.soloanswer));return;}if(ra){readingAnswer(Number(ra.dataset.readinganswer));return;}if(la){listenAnswer(Number(la.dataset.listenanswer));return;}const listenSubmit=e.target.closest('[data-listening-submit]');if(listenSubmit){const q=room?.meta?.mode==='listening'?current():LISTENING_QUESTIONS[listeningRun?.index];const prefix=listenSubmit.dataset.listeningSubmit==='battle'?'battle':'solo';const value=listeningAnswerValue(q,prefix);if(prefix==='battle')void answer(value);else listenAnswer(value);return;}if(!a)return;const v=a.dataset.action;if(v==='home')home();else if(v==='readingBattleChoose')readingBattleChoose();else if(v==='readingBattleCreate')void readingBattleCreate();else if(v==='readingBattleEn'){readingBattleLanguage='en';if(room)render();return;}else if(v==='readingBattleDe'){readingBattleLanguage='de';if(room)render();return;}else if(v==='adminForm')loginForm();else if(v==='adminLogin')void adminLogin();else if(v==='adminLogout')void adminLogout();else if(v==='host')chooseBattle();else if(v==='mathHost')chooseBattle('math');else if(v==='createRoom')void makeRoom();else if(v==='join')joinForm();else if(v==='enter')enter();else if(['start','reset'].includes(v))hostAction(v);else if(v==='solo')soloChooseName();else if(v==='writingMenu')writingMenu();else if(v==='writingModel'){writingModelVisible=!writingModelVisible;writingRender();}else if(v==='writingComplete')writingToggleComplete();else if(/^writingOpen[0-2]$/.test(v))writingOpen(Number(v.slice(-1)));else if(v==='readingMenu')readingMenu();else if(v==='readingIntro')readingIntro();else if(v==='readingStart')readingStart();else if(v==='readingLangEn'){readingLanguage='en';readingIntroRender();}else if(v==='readingLangDe'){readingLanguage='de';readingIntroRender();}else if(v==='readingNext')readingNext();else if(v==='readingTextCheck')readingTextCheck();else if(v==='readingTextNext')readingTextNext();else if(v==='englishSeries'||v==='grammarSeries'||v==='battleSeriesEnglish')void showBattleSeries('english');else if(v==='battleSeriesMath')void showBattleSeries('math');else if(v==='retroVocabToday')void retroCorrectVocabWorkToday();else if(v==='repairWeeklyBattleBonus')void repairWeeklyBattleBonuses();else if(v==='frenchOverview')void showFrenchLearningOverview();else if(v==='dashboard')void showDashboard();else if(v==='refereeDailyWeekly')void showRefereeDailyWeekly();else if(v==='resetLearning')void resetLearning(a.dataset.resetSubject);else if(v==='resetBattleScores')void resetBattleScores(a.dataset.resetSubject);else if(v==='soloChangeName')soloChooseName();else if(v==='soloHome')soloHome();else if(/^soloName[0-3]$/.test(v))soloSetName(Number(v.slice(-1)));else if(/^soloStart[012]$/.test(v))soloStart(Number(v.slice(-1)));else if(v==='listenStart')listenStart();else if(v==='listenResume')listenResume();else if(v==='listenNext')listenNext();else if(v==='soloNext')soloNext();});

home();try{const fb=initializeApp(firebaseConfig),auth=getAuth(fb);authClient=auth;db=getDatabase(fb);onAuthStateChanged(auth,u=>{const wasAdmin=adminLoggedIn;uid=u?.uid||'';adminLoggedIn=!!u&&u.uid===ADMIN_UID;if(u){authStateReady=true;if(pendingBattleStart&&adminLoggedIn&&!manualAuthSubmit){const pending=pendingBattleStart;pendingBattleStart='';launchPendingBattleStart(pending);}else if(pendingBattleStart&&!adminLoggedIn&&!manualAuthSubmit)loginForm();else if(wasAdmin!==adminLoggedIn&&!manualAuthSubmit)home();}else{authStateReady=false;if(!manualAuthSubmit)signInAnonymously(auth).catch(e=>msg('Anmeldung fehlgeschlagen: '+e.message,true));}});}catch(e){msg('Firebase-Konfiguration fehlerhaft: '+e.message,true);}














