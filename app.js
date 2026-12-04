"use strict";
var KEY="inspectorcam.v1";
var S={items:ITEMS.map(function(){return{r:null,note:""}})};
try{var raw=localStorage.getItem(KEY);if(raw){var o=JSON.parse(raw);if(o&&o.items&&o.items.length===ITEMS.length)S=o;}}catch(e){}
var saveT;function save(){try{clearTimeout(saveT);saveT=setTimeout(function(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},200)}catch(e){}}
var idx=0;
function $(id){return document.getElementById(id)}
var video=$("video"),track=null,caps={},zoomReal=false;
function startCamera(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){camFail();return;}
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false})
  .then(function(stream){
    video.srcObject=stream;video.play().catch(function(){});
    track=stream.getVideoTracks()[0];
    try{caps=track.getCapabilities?track.getCapabilities():{}}catch(e){caps={}}
    var z=$("zoom"),lbl=$("zval");
    if(caps.zoom){zoomReal=true;z.min=caps.zoom.min;z.max=caps.zoom.max;z.step=caps.zoom.step||0.1;
      var cur=(track.getSettings&&track.getSettings().zoom)||caps.zoom.min;z.value=cur;lbl.textContent=(+cur).toFixed(1)+"x";}
    else{zoomReal=false;z.min=1;z.max=5;z.step=0.1;z.value=1;lbl.textContent="1x";}
    if(caps.torch)$("btn-torch").hidden=false;
  })
  .catch(function(e){camFail();});
}
function camFail(){$("camfail").style.display="block";setTimeout(function(){$("camfail").style.display="none"},6000);}
$("zoom").addEventListener("input",function(){
  var v=+this.value;$("zval").textContent=v.toFixed(1)+"x";
  if(zoomReal&&track){track.applyConstraints({advanced:[{zoom:v}]}).catch(function(){});}
  else{video.style.transform="scale("+v+")";}
});
var torchOn=false;
$("btn-torch").addEventListener("click",function(){
  if(!track)return;torchOn=!torchOn;this.setAttribute("aria-pressed",String(torchOn));
  track.applyConstraints({advanced:[{torch:torchOn}]}).catch(function(){});
});
$("btn-zoom").addEventListener("click",function(){
  var w=$("zoomwrap"),on=!w.classList.contains("on");w.classList.toggle("on",on);this.setAttribute("aria-pressed",String(on));
});
var speakOn=false;
function speakCurrent(){
  if(!("speechSynthesis"in window))return;
  try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(ITEMS[idx].a);u.rate=1;u.lang="en-US";speechSynthesis.speak(u);}catch(e){}
}
$("btn-speak").addEventListener("click",function(){
  speakOn=!speakOn;this.setAttribute("aria-pressed",String(speakOn));
  if(speakOn)speakCurrent();else if("speechSynthesis"in window)speechSynthesis.cancel();
});
function isLocal(r){return /local|ordinance|point-of-sale/i.test(r)}
function render(){
  var it=ITEMS[idx],st=S.items[idx];
  $("p-sec").textContent=it.s;$("p-qn").textContent=it.q;
  $("chip").textContent=(idx+1)+" / "+ITEMS.length;
  $("p-q").textContent=it.q;$("p-should").textContent=it.a;$("p-note").value=st.note||"";
  var res=document.querySelectorAll(".res");for(var i=0;i<res.length;i++)res[i].setAttribute("aria-pressed",String(res[i].getAttribute("data-r")===st.r));
  $("p-prev").disabled=idx===0;$("p-next").textContent=idx===ITEMS.length-1?"Done":"Next";
  var box=$("p-codes");box.innerHTML="";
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
  if(speakOn)speakCurrent();
}
function setR(r){var st=S.items[idx];st.r=st.r===r?null:r;
  var res=document.querySelectorAll(".res");for(var i=0;i<res.length;i++)res[i].setAttribute("aria-pressed",String(res[i].getAttribute("data-r")===st.r));save();}
document.querySelectorAll(".res").forEach(function(b){b.addEventListener("click",function(){setR(b.getAttribute("data-r"))})});
$("p-note").addEventListener("input",function(){S.items[idx].note=this.value;save();});
$("p-next").addEventListener("click",function(){if(idx===ITEMS.length-1){openSum();return;}idx++;render();});
$("p-prev").addEventListener("click",function(){if(idx>0){idx--;render();}});
$("grip").addEventListener("click",function(e){$("panel").classList.toggle("collapsed");});
$("btn-collapse").addEventListener("click",function(){$("panel").classList.toggle("collapsed");});
function counts(){var p=0,f=0,n=0,bl=0;S.items.forEach(function(x){if(x.r==="pass")p++;else if(x.r==="fail")f++;else if(x.r==="na")n++;else bl++;});return{p:p,f:f,n:n,bl:bl}}
function reportText(){var c=counts(),L=["RESIDENTIAL INSPECTION REPORT","Result: "+c.p+" pass, "+c.f+" fail, "+c.n+" N/A"+(c.bl?(", "+c.bl+" not marked"):""),""];var sec="";
  ITEMS.forEach(function(it,i){var st=S.items[i];if(it.s!==sec){sec=it.s;L.push("- "+sec.toUpperCase()+" -");}
    L.push((i+1)+". ["+(st.r?st.r.toUpperCase():"-")+"] "+it.q+"  ("+it.c[0]+")"+(st.note?("  // "+st.note):""));});
  return L.join("\n");}
function openSum(){var c=counts();var pills=$("sumpills");pills.innerHTML="";
  function add(cls,t){var s=document.createElement("span");s.className="sp "+cls;s.textContent=t;pills.appendChild(s);}
  add("pass",c.p+" Pass");add("fail",c.f+" Fail");add("na",c.n+" N/A");if(c.bl)add("",c.bl+" left");
  $("sumtext").value=reportText();$("summary").style.display="flex";}
$("p-sum").addEventListener("click",openSum);
$("sum-close").addEventListener("click",function(){$("summary").style.display="none";});
$("sum-copy").addEventListener("click",function(){var t=$("sumtext");t.select();
  if(navigator.clipboard){navigator.clipboard.writeText(t.value).then(function(){$("sum-copy").textContent="Copied";}).catch(function(){try{document.execCommand("copy")}catch(e){}});}
  else{try{document.execCommand("copy")}catch(e){}}});
$("go").addEventListener("click",function(){
  $("start").style.display="none";$("topbar").hidden=false;$("panel").hidden=false;
  render();startCamera();
});
