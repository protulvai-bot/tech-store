/* Tech Store first-party visitor tracker. Add before </body> in index.html:  <script src="ts-tracker.js" defer></script>
   Needs the existing Firebase compat scripts + firebase.initializeApp() to have run, and the visitSessions rules published.
   Stores: random visitor id (localStorage), session id (sessionStorage, 30-min inactivity), device, browser, source category,
   landing hash. Never stores IP, name, email. Set window.TS_CONSENT=false before this loads to disable until consent is given. */
(function(){"use strict";try{
if(window.TS_CONSENT===false||!window.firebase||!firebase.apps.length||navigator.doNotTrack==="1")return;
var db=firebase.firestore(),FV=firebase.firestore.FieldValue,GAP=30*60*1000,now=Date.now();
var rnd=function(){var a=new Uint8Array(12);crypto.getRandomValues(a);return Array.from(a,function(b){return(b%36).toString(36)}).join("")+Date.now().toString(36)};
var vid=localStorage.getItem("ts_vid"),returning=!!vid;if(!vid){vid=rnd();localStorage.setItem("ts_vid",vid)}var fv=+localStorage.getItem("ts_fv")||Date.now();localStorage.setItem("ts_fv",String(fv));
var sid=sessionStorage.getItem("ts_sid"),last=+sessionStorage.getItem("ts_last")||0,ref=null,fresh=!sid||now-last>GAP;
function src(){var r=document.referrer,u=new URLSearchParams(location.search).get("utm_source");var t=((u||"")+" "+r).toLowerCase();
 if(!r&&!u)return"Direct";if(/google\./.test(t))return"Google";if(/facebook|fb\.|l\.messenger/.test(t))return"Facebook";if(/instagram/.test(t))return"Instagram";if(/whatsapp|wa\.me/.test(t))return"WhatsApp";
 try{if(r&&new URL(r).host===location.host)return"Direct"}catch(e){}return"Other referral"}
function dev(){var u=navigator.userAgent;return/iPad|Tablet/i.test(u)||(/Android/i.test(u)&&!/Mobile/i.test(u))?"Tablet":/Mobi|iPhone|Android/i.test(u)?"Mobile":"Desktop"}
function br(){var u=navigator.userAgent;return/Edg\//.test(u)?"Edge":/Firefox\//.test(u)?"Firefox":/Chrome\//.test(u)?"Chrome":/Safari\//.test(u)?"Safari":"Other"}
var pages=1,ref;
function touch(){sessionStorage.setItem("ts_last",String(Date.now()))}
if(fresh){sid=rnd();sessionStorage.setItem("ts_sid",sid);ref=db.collection("visitSessions").doc(sid);
 var qs=new URLSearchParams(location.search),cl=function(k){return(qs.get(k)||"").slice(0,40)};ref.set({vid:vid,startedAt:FV.serverTimestamp(),lastSeen:FV.serverTimestamp(),device:dev(),browser:br(),source:src(),utmSource:cl("utm_source"),medium:cl("utm_medium"),campaign:cl("utm_campaign"),firstVisit:fv,landing:(location.pathname+location.hash).slice(0,120),returning:returning,pages:1}).catch(function(){})}
else{ref=db.collection("visitSessions").doc(sid);pages=+sessionStorage.getItem("ts_pg")||1}
touch();
function beat(extra){if(document.visibilityState!=="visible")return;touch();var d={lastSeen:FV.serverTimestamp()};if(extra){pages++;sessionStorage.setItem("ts_pg",String(pages));d.pages=pages}ref.update(d).catch(function(){})}
setInterval(function(){beat(false)},30000);
window.addEventListener("hashchange",function(){beat(true)});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")beat(false)});
}catch(e){}})();
