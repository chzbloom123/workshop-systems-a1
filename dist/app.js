"use strict";
const menu=document.querySelector(".menu-toggle");const nav=document.querySelector("#nav");
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")==="true";menu.setAttribute("aria-expanded",String(!open));nav.classList.toggle("open",!open)});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu.setAttribute("aria-expanded","false");nav.classList.remove("open")}));
const sampleData={
  "2026-11":[{code:"OPS-01",employee:"Demo employee A",hours:160,certified:true},{code:"OPS-01",employee:"Demo employee B",hours:152,certified:true},{code:"TRN-02",employee:"Demo employee C",hours:84,certified:true},{code:"TRN-02",employee:"Demo employee A",hours:8,certified:true}],
  "2026-10":[{code:"OPS-01",employee:"Demo employee A",hours:144,certified:true},{code:"OPS-01",employee:"Demo employee B",hours:156,certified:true},{code:"TRN-02",employee:"Demo employee C",hours:72,certified:true},{code:"SUP-03",employee:"Demo employee D",hours:32,certified:false}]
};
const run=document.querySelector("#run-report"),period=document.querySelector("#period"),result=document.querySelector("#report-result"),download=document.querySelector("#download-report");
let reportURL;
function compile(rows){
 const included=rows.filter(r=>r.certified);const exceptions=rows.filter(r=>!r.certified);
 const hours=included.reduce((acc,r)=>acc+r.hours,0);const codes=new Set(included.map(r=>r.code)).size;
 return {included,exceptions,hours,codes};
}
function csvCell(value){return '"'+String(value).replace(/"/g,'""')+'"'}
function runReport(){
 const key=period.value;const report=compile(sampleData[key]);const exceptionCount=report.exceptions.length;
 const displayMonth=new Date(key+"-15T12:00:00").toLocaleString("en-US",{month:"long",year:"numeric"});
 document.querySelector("#result-heading").textContent=exceptionCount?"Report prepared — review needed":"Report prepared and reconciled";
 const check=document.querySelector("#report-status");check.textContent=exceptionCount?"!":"✓";check.classList.toggle("warning",!!exceptionCount);
 document.querySelector("#report-codes").textContent=report.codes;
 document.querySelector("#report-hours").textContent=report.hours;
 document.querySelector("#report-exceptions").textContent=exceptionCount;
 document.querySelector("#report-note").textContent=exceptionCount?"One or more uncertified records were excluded from the certified report and flagged for review.":"All included sample records are certified; compiled hours reconcile to the source rows.";
 const csv=[["Period","Charge code","Employee","Hours","Certification","Report disposition"],...sampleData[key].map(r=>[displayMonth,r.code,r.employee,r.hours,r.certified?"Certified":"Uncertified",r.certified?"Included":"Excluded — review"])].map(r=>r.map(csvCell).join(",")).join("\r\n");
 if(reportURL)URL.revokeObjectURL(reportURL);reportURL=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));download.href=reportURL;download.download="TAIL-sample-"+key+".csv";result.hidden=false;
}
run.addEventListener("click",runReport);
period.addEventListener("change",()=>{result.hidden=true;if(reportURL){URL.revokeObjectURL(reportURL);reportURL=undefined}});
const form=document.querySelector("#inquiry"),status=document.querySelector("#inquiry-status");
function downloadText(name,data){const url=URL.createObjectURL(new Blob([data],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
form.addEventListener("submit",event=>{event.preventDefault();status.classList.remove("error");const business=form.elements.business.value.trim(),problem=form.elements.problem.value.trim();if(!business||!problem){status.textContent="Please describe the business and the workflow before creating a brief.";status.classList.add("error");(business?form.elements.problem:form.elements.business).focus();return}const area=form.elements.area.value;downloadText("Workshop-Systems-consultation-brief.txt",["WORKSHOP SYSTEMS — CONSULTATION BRIEF","Business / operation: "+business,"Area of interest: "+area,"","Current workflow and pain points:",problem,"","Draft brief — no submission has been sent."].join("\n"));status.textContent="Your local consultation brief is ready. Nothing was submitted to Workshop Systems."});
