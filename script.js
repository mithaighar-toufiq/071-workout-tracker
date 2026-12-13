
"use strict";
var KEY="tousi071workouts",entries=[],editId=null;
try{entries=JSON.parse(localStorage.getItem(KEY)||"[]");if(!Array.isArray(entries))entries=[];}catch(e){entries=[];}
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function save(){try{localStorage.setItem(KEY,JSON.stringify(entries));}catch(e){}}
function volume(e){return e.sets*e.reps*e.weight;}
function today(){var d=new Date();return d.toISOString().slice(0,10);}
$("date").value=today();
function validate(){
  var ex=$("exercise").value.trim(),sets=+$("sets").value,reps=+$("reps").value,w=+$("weight").value,d=$("date").value;
  if(!d)return"Pick a date.";
  if(ex.length<2)return"Enter an exercise name (at least 2 characters).";
  if(!(sets>=1&&sets<=30&&Math.floor(sets)===sets))return"Sets must be a whole number from 1 to 30.";
  if(!(reps>=1&&reps<=200&&Math.floor(reps)===reps))return"Reps must be a whole number from 1 to 200.";
  if(!(w>=0&&w<=500))return"Weight must be between 0 and 500 kg (0 for bodyweight).";
  return null;
}
$("addBtn").onclick=function(){
  var err=validate();if(err){$("error").textContent=err;return;}
  $("error").textContent="";
  var rec={id:editId||Date.now()+Math.random(),date:$("date").value,exercise:$("exercise").value.trim(),
           sets:+$("sets").value,reps:+$("reps").value,weight:+$("weight").value};
  if(editId){entries=entries.map(function(e){return e.id===editId?rec:e;});editId=null;$("addBtn").textContent="Add entry";$("formTitle").textContent="Log exercise";$("cancelEdit").hidden=true;}
  else entries.push(rec);
  save();render();
};
$("cancelEdit").onclick=function(){editId=null;$("addBtn").textContent="Add entry";$("formTitle").textContent="Log exercise";$("cancelEdit").hidden=true;$("error").textContent="";};
$("sampleBtn").onclick=function(){
  var base=new Date(),rows=[["Bench Press",4,8,60],["Squat",4,6,80],["Deadlift",3,5,110],["Bench Press",4,8,62.5],["Barbell Row",4,10,50],["Squat",4,6,85]];
  rows.forEach(function(r,i){var d=new Date(base);d.setDate(d.getDate()-(rows.length-i));
    entries.push({id:Date.now()+i+Math.random(),date:d.toISOString().slice(0,10),exercise:r[0],sets:r[1],reps:r[2],weight:r[3]});});
  save();render();
};
$("filterEx").addEventListener("input",render);
function render(){
  var totalVol=entries.reduce(function(s,e){return s+volume(e);},0);
  var days=new Set(entries.map(function(e){return e.date;})).size;
  var weekAgo=new Date();weekAgo.setDate(weekAgo.getDate()-7);
  var weekVol=entries.filter(function(e){return new Date(e.date)>=weekAgo;}).reduce(function(s,e){return s+volume(e);},0);
  var totalSets=entries.reduce(function(s,e){return s+e.sets;},0);
  $("stats").innerHTML=
    '<div class="stat"><b>'+entries.length+'</b><small>entries</small></div>'+
    '<div class="stat"><b>'+days+'</b><small>training days</small></div>'+
    '<div class="stat"><b>'+Math.round(totalVol).toLocaleString("en-IN")+'</b><small>total volume kg</small></div>'+
    '<div class="stat"><b>'+Math.round(weekVol).toLocaleString("en-IN")+'</b><small>last 7 days kg</small></div>';
  // PRs: heaviest weight + Epley estimated 1RM per exercise
  var prs={};
  entries.forEach(function(e){var k=e.exercise.toLowerCase();
    if(!prs[k]||e.weight>prs[k].weight)prs[k]={name:e.exercise,weight:e.weight,reps:e.reps,date:e.date};});
  var prKeys=Object.keys(prs);
  $("prList").innerHTML=prKeys.length?prKeys.sort().map(function(k){var p=prs[k];
    var oneRM=p.weight*(1+p.reps/30);
    return "<p><span class='pr'>"+esc(p.name)+"</span> — "+p.weight+" kg × "+p.reps+" ("+p.date+")<br><small>Estimated 1RM ≈ "+oneRM.toFixed(1)+" kg (Epley)</small></p>";}).join("")
    :'<p class="empty">No PRs yet — log an exercise.</p>';
  // History
  var q=$("filterEx").value.trim().toLowerCase();
  var rows=entries.slice().sort(function(a,b){return b.date.localeCompare(a.date);})
    .filter(function(e){return !q||e.exercise.toLowerCase().indexOf(q)>=0;});
  $("list").innerHTML=rows.length?
    "<table><tr><th>Date</th><th>Exercise</th><th>Sets×Reps</th><th>kg</th><th>Volume</th><th></th></tr>"+
    rows.map(function(e){return "<tr><td>"+e.date+"</td><td>"+esc(e.exercise)+"</td><td>"+e.sets+"×"+e.reps+"</td><td>"+e.weight+"</td><td>"+Math.round(volume(e))+
      '</td><td><button class="small ghost" data-edit="'+e.id+'">Edit</button><button class="small ghost" data-del="'+e.id+'">Delete</button></td></tr>';}).join("")+"</table>"
    :'<p class="empty">'+(entries.length?"No entries match that filter.":"No workouts logged yet. Add your first entry or load the sample week.")+"</p>";
  Array.prototype.forEach.call(document.querySelectorAll("[data-del]"),function(b){b.onclick=function(){
    entries=entries.filter(function(e){return String(e.id)!==b.getAttribute("data-del");});save();render();};});
  Array.prototype.forEach.call(document.querySelectorAll("[data-edit]"),function(b){b.onclick=function(){
    var e=entries.filter(function(x){return String(x.id)===b.getAttribute("data-edit");})[0];if(!e)return;
    editId=e.id;$("date").value=e.date;$("exercise").value=e.exercise;$("sets").value=e.sets;$("reps").value=e.reps;$("weight").value=e.weight;
    $("addBtn").textContent="Save changes";$("formTitle").textContent="Edit entry";$("cancelEdit").hidden=false;};});
  drawChart();
}
function drawChart(){
  var cv=$("chart"),ctx=cv.getContext("2d");ctx.clearRect(0,0,cv.width,cv.height);
  var byDay={};entries.forEach(function(e){byDay[e.date]=(byDay[e.date]||0)+volume(e);});
  var days=Object.keys(byDay).sort().slice(-14);
  ctx.fillStyle="#8b937e";ctx.font="13px Arial";
  if(!days.length){ctx.fillText("Log a workout and your daily volume chart appears here.",20,40);return;}
  var max=Math.max.apply(null,days.map(function(d){return byDay[d];}))||1;
  var bw=Math.min(56,(cv.width-40)/days.length-8);
  days.forEach(function(d,i){
    var h=byDay[d]/max*(cv.height-70),x=24+i*((cv.width-40)/days.length);
    ctx.fillStyle="#b6e332";ctx.fillRect(x,cv.height-44-h,bw,h);
    ctx.fillStyle="#c8cfbc";ctx.fillText(d.slice(5),x,cv.height-24);
    ctx.fillText(String(Math.round(byDay[d])),x,cv.height-52-h);
  });
}
render();
