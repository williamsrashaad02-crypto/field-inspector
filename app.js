"use strict";
function $(id){return document.getElementById(id)}
var video=$("video"),track=null;
function isLocal(r){return /local|ordinance|point-of-sale/i.test(r)}
function render(){
  var list=$("list");list.innerHTML="";var lastSec="";
  ITEMS.forEach(function(it,i){
    if(it.s!==lastSec){lastSec=it.s;var h=document.createElement("div");h.textContent=it.s;h.style.cssText="font-size:.64rem;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#ffcf9e;margin:12px 4px 5px;opacity:.92";list.appendChild(h);}
    var box=document.createElement("div");box.className="box";
    var head=document.createElement("button");head.className="bhead";head.type="button";
    var t=document.createElement("div");t.className="t";t.textContent=it.t||it.q||"";head.appendChild(t);
    var refs=document.createElement("div");refs.className="refs";
    it.c.forEach(function(ref,j){var s=document.createElement("span");s.className="ref"+(isLocal(ref)?" local":"");s.textContent=ref;refs.appendChild(s);if(j<it.c.length-1){var d=document.createElement("span");d.className="dot";d.textContent="·";refs.appendChild(d);}});
    head.appendChild(refs);
    var hint=document.createElement("div");hint.className="hint2";hint.textContent="tap for why";head.appendChild(hint);
    var body=document.createElement("div");body.className="bbody";body.hidden=true;
    var sh=document.createElement("div");sh.className="line";var sb=document.createElement("b");sb.textContent="Should be";sh.appendChild(sb);sh.appendChild(document.createTextNode(it.a));body.appendChild(sh);
    var wh=document.createElement("div");wh.className="line";var wb=document.createElement("b");wb.textContent="Why";wh.appendChild(wb);wh.appendChild(document.createTextNode(it.w));body.appendChild(wh);
    head.addEventListener("click",function(){var open=body.hidden;body.hidden=!open;box.classList.toggle("open",open);});
    box.appendChild(head);box.appendChild(body);list.appendChild(box);
  });
}
function startCamera(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$("camfail").style.display="block";return;}
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false})
  .then(function(s){video.srcObject=s;video.play().catch(function(){});track=s.getVideoTracks()[0];})
  .catch(function(){$("camfail").style.display="block";});
}
$("hide").addEventListener("click",function(){$("panel").classList.add("min");$("reopen").hidden=false;});
$("reopen").addEventListener("click",function(){$("panel").classList.remove("min");$("reopen").hidden=true;});
$("go").addEventListener("click",function(){$("start").style.display="none";$("panel").hidden=false;render();startCamera();});
