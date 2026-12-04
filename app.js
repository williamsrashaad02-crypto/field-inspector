"use strict";
function $(id){return document.getElementById(id)}
var video=$("video"),track=null;
/* spoken word -> item index (specific first) */
var SYN=[["water heater",27],["expansion tank",28],["backflow",29],["sump",32],["gas valve",31],["gas line",31],["gas",31],["furnace",34],["boiler",34],["heat exchanger",34],["condenser",35],["air conditioner",35],["a/c",35],["ac unit",35],["fireplace",36],["damper",36],["creosote",36],["spark",36],["carbon monoxide",37],["smoke",37],["co detector",37],["detector",37],["alarm",37],["exhaust",38],["bath fan",38],["kitchen fan",38],["range hood",38],["breaker",39],["electrical panel",39],["panel",39],["emergency light",41],["exit light",41],["exit sign",41],["sprinkler",42],["standpipe",42],["fire alarm",42],["fire system",42],["no parking",43],["fire department",43],["fdc",43],["extinguisher",44],["self clos",46],["laundry door",46],["attic",47],["ceiling insulation",47],["wall insulation",48],["u factor",49],["u-factor",49],["nfrc",49],["air seal",50],["weatherstrip",50],["draft",50],["caulk",50],["duct",51],["pipe insulation",52],["hot water pipe",52],["led",52],["light bulb",52],["bulb",52],["elevator",53],["escalator",53],["egress",22],["bedroom window",22],["escape window",22],["gfci",23],["gfi",23],["ground fault",23],["tub",26],["shower",26],["watertight",26],["toilet",25],["sink",25],["faucet",25],["fixture",25],["bathroom",24],["drain",30],["vent pipe",30],["waste pipe",30],["leak",30],["pipe",30],["ceiling height",17],["headroom",17],["room size",18],["square feet",18],["square foot",18],["natural light",19],["daylight",19],["ventilation",20],["fresh air",20],["interior wall",16],["plaster",16],["inside wall",16],["address",5],["house number",5],["number",5],["fence",2],["deck",2],["porch",2],["balcony",2],["railing",2],["guardrail",2],["guard rail",2],["sidewalk",3],["driveway",3],["walkway",3],["parking",4],["chimney",6],["brick",6],["mortar",6],["exterior wall",6],["sagging",7],["structure",7],["foundation",7],["roof",8],["shingle",8],["drip edge",8],["garage",13],["opener",13],["shed",14],["crime free",15],["decal",15],["sticker",15],["weed",1],["grass",1],["lawn",1],["sanitary",0],["trash",0],["junk",0],["clean",0],["deadbolt",10],["exit door",10],["lock",10],["gutter",11],["siding",11],["fascia",11],["soffit",11],["peeling",11],["paint",11],["window",9],["door",9],["outside outlet",12],["exterior outlet",12],["outlet",21],["receptacle",21],["light",21]];
function findIdx(t){t=(" "+t.toLowerCase()+" ").replace(/[.,!?]/g," ");for(var i=0;i<SYN.length;i++){if(t.indexOf(SYN[i][0])>=0)return SYN[i][1];}return -1;}
function isLocal(r){return /local|ordinance|point-of-sale/i.test(r)}
function showItem(idx){
  if(idx<0||idx>=ITEMS.length)return false;
  var it=ITEMS[idx];
  $("r-topic").textContent=it.s+"  •  "+it.q;
  $("r-should").textContent=it.a;
  var box=$("r-codes");box.innerHTML="";
  for(var k=0;k<it.c.length;k++){
    (function(ref,first){
      var row=document.createElement("div");row.className="crow";
      var btn=document.createElement("button");btn.className="cbtn";btn.type="button";
      var r=document.createElement("span");r.className="ref"+(isLocal(ref)?" local":"");r.textContent=ref;btn.appendChild(r);
      var cw=document.createElement("span");cw.className="cw";cw.textContent=first?"why?":"";btn.appendChild(cw);
      var why=document.createElement("div");why.className="cwhy";why.hidden=true;
      var b=document.createElement("b");b.textContent="Why this is the code";why.appendChild(b);
      var p=document.createElement("span");p.textContent=it.w;why.appendChild(p);
      btn.addEventListener("click",function(){why.hidden=!why.hidden;});
      row.appendChild(btn);row.appendChild(why);box.appendChild(row);
    })(it.c[k],k===0);
  }
  $("result").classList.add("on");
  return true;
}
function heard(t){
  var i=findIdx(t);
  if(i>=0){showItem(i);$("state").textContent="“"+t+"”";}
  else{$("state").textContent="Didn't catch a match — try 'roof', 'outlet', 'water heater'";}
}
/* camera */
function startCamera(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){camFail();return;}
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false})
  .then(function(stream){video.srcObject=stream;video.play().catch(function(){});track=stream.getVideoTracks()[0];})
  .catch(function(){camFail();});
}
function camFail(){$("camfail").style.display="block";}
/* speech */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var rec=null,listening=false,wantListen=false;
function setupRec(){
  if(!SR){showFallback();return false;}
  rec=new SR();rec.lang="en-US";rec.continuous=true;rec.interimResults=false;
  rec.onresult=function(e){for(var i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)heard(e.results[i][0].transcript);}};
  rec.onerror=function(e){if(e.error==="not-allowed"||e.error==="service-not-allowed"){wantListen=false;setMic(false);showFallback();$("state").textContent="Mic blocked — type or tap a word below";}};
  rec.onend=function(){listening=false;if(wantListen){try{rec.start();listening=true;}catch(e){}}else setMic(false);};
  return true;
}
function setMic(on){var m=$("mic");if(on)m.classList.add("listening");else m.classList.remove("listening");$("state").textContent=on?"Listening… say what you see":"";}
function toggleListen(){
  if(!rec&&!setupRec())return;
  if(listening||wantListen){wantListen=false;try{rec.stop();}catch(e){}setMic(false);return;}
  wantListen=true;try{rec.start();listening=true;setMic(true);}catch(e){try{rec.stop();}catch(_){}}
}
/* fallback: type + quick chips */
var CHIPS=["Roof","Outlet","GFCI","Water heater","Smoke / CO","Windows","Egress window","Panel","Furnace","Extinguisher","Railing","Address"];
function showFallback(){
  var fb=$("fallback");if(!fb.hidden)return;fb.hidden=false;
  var c=$("chips");CHIPS.forEach(function(w){var b=document.createElement("button");b.className="chip";b.type="button";b.textContent=w;b.addEventListener("click",function(){heard(w);});c.appendChild(b);});
  $("fin").addEventListener("keydown",function(e){if(e.key==="Enter"){heard(this.value);this.blur();}});
}
$("mic").addEventListener("click",toggleListen);
$("go").addEventListener("click",function(){
  $("start").style.display="none";
  startCamera();
  if(!SR){showFallback();$("hint").textContent="Voice isn't supported on this browser — type or tap a word below.";}
  else{$("hint").textContent="Tap the mic, then say what you're looking at — like “outlet,” “roof,” “water heater.” A backup word list is one tap away if voice misses.";setTimeout(showFallback,400);}
});
