let currentUserRole="";
let currentLeaderTeam=null;

document.addEventListener("DOMContentLoaded", function () {

const defaultTeams = [
    {
        name: "Graphic Designing",
        members: [
            { name: "Tejaswini", tasks: [] },
            { name: "Priya", tasks: [] },
            { name: "Amit", tasks: [] },
            { name: "Sneha", tasks: [] },
            { name: "Sunny", tasks: [] }
        ]
    },
    {
        name: "Back Office",
        members: [
            { name: "Manoj", tasks: [] },
            { name: "Anjali", tasks: [] },
            { name: "Kiran", tasks: [] },
            { name: "Pooja", tasks: [] },
            { name: "Sandeep", tasks: [] }
        ]
    },
    {
        name: "Digital Marketing",
        members: [
            { name: "Neha", tasks: [] },
            { name: "Raj", tasks: [] },
            { name: "Aisha", tasks: [] },
            { name: "Vikram", tasks: [] },
            { name: "Simran", tasks: [] }
        ]
    },
    {
        name: "Executive",
        members: [
            { name: "Kavita", tasks: [] },
            { name: "Harish", tasks: [] },
            { name: "Sonia", tasks: [] }
        ]
    }
];


let teams=[];
function loadData()
{
 const saved=localStorage.getItem("teamsData");
 if(saved){teams=JSON.parse(saved);}else{teams=JSON.parse(JSON.stringify(defaultTeams));saveData();}
}
function saveData(){localStorage.setItem("teamsData",JSON.stringify(teams));}
loadData();

/* Login */
document.getElementById("loginButton").addEventListener("click",function(){
 const role=document.getElementById("role").value.trim();
 const username=document.getElementById("username").value.trim();
 const password=document.getElementById("password").value.trim();
 const errorEl=document.getElementById("loginError");

 if(!role||!username||!password){errorEl.innerText="Please fill all fields";return;}

 if(role==="admin"){
     if(username==="admin" && password==="admin123"){currentUserRole="admin";currentLeaderTeam=null;}
     else{errorEl.innerText="Invalid admin credentials";return;}
 }else if(role==="leader"){
     const validTeams=["Graphic Designing","Back Office","Digital Marketing","Executive"];
     if(validTeams.includes(username) && password==="leader123"){currentUserRole="leader";currentLeaderTeam=username;}
     else{errorEl.innerText="Invalid leader credentials";return;}
 }else{errorEl.innerText="Select a valid role";return;}

 document.getElementById("loginBox").style.display="none";
 document.getElementById("app").style.display="block";
 document.getElementById("taskAssignBox").style.display=currentUserRole==="leader"?"block":"none";
 if(currentUserRole==="leader") loadEmployees();
 renderAll();
});

function logout() {
    currentUserRole = "";
    currentLeaderTeam = null;

    document.getElementById("app").style.display = "none";
    document.getElementById("loginBox").style.display = "block";

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    document.getElementById("role").value = "";
    document.getElementById("loginError").innerText = "";
}
window.logout = logout;


/* Load employees for task assign */
function loadEmployees(){
 const sel=document.getElementById("employeeSelect"); sel.innerHTML="";
 teams.forEach(team=>{if(team.name===currentLeaderTeam){team.members.forEach(emp=>sel.innerHTML+=`<option>${emp.name}</option>`);}});
}

/* Assign Task */
function assignTask(){
 if(currentUserRole!=="leader") return;
 const empName=document.getElementById("employeeSelect").value;
 const name=document.getElementById("taskName").value;
 const start=document.getElementById("startDate").value;
 const end=document.getElementById("endDate").value;
 if(!empName||!name||!start||!end){alert("Fill all fields");return;}
 teams.forEach(team=>{if(team.name===currentLeaderTeam){team.members.forEach(emp=>{if(emp.name===empName){emp.tasks.push({name,start,end,status:"Pending"});}});}});
 saveData(); renderAll(); document.getElementById("taskName").value="";
}

/* Scoring */
function taskScore(status){return status==="Completed"?100:status==="In Progress"?50:0;}
function employeeScore(emp){return emp.tasks.length===0?0:Math.round(emp.tasks.reduce((s,t)=>s+taskScore(t.status),0)/emp.tasks.length);}

/* Update/Edit/Delete */
function updateTaskStatus(teamIdx,empIdx,taskIdx,value){teams[teamIdx].members[empIdx].tasks[taskIdx].status=value;saveData();renderAll();}
function editTask(teamIdx,empIdx,taskIdx){
 if(currentUserRole!=="leader") return;
 const tName=document.getElementById(`taskNameInput_${teamIdx}_${empIdx}_${taskIdx}`).value.trim();
 const sDate=document.getElementById(`taskStart_${teamIdx}_${empIdx}_${taskIdx}`).value;
 const eDate=document.getElementById(`taskEnd_${teamIdx}_${empIdx}_${taskIdx}`).value;
 if(!tName||!sDate||!eDate){alert("All fields are required!");return;}
 teams[teamIdx].members[empIdx].tasks[taskIdx].name=tName;
 teams[teamIdx].members[empIdx].tasks[taskIdx].start=sDate;
 teams[teamIdx].members[empIdx].tasks[taskIdx].end=eDate;
 saveData(); renderAll();
}
function deleteTask(teamIdx,empIdx,taskIdx){
 if(currentUserRole!=="leader") return;
 if(!confirm("Are you sure you want to delete this task?")) return;
 teams[teamIdx].members[empIdx].tasks.splice(taskIdx,1); saveData(); renderAll();
}

/* Render Dashboard */
function renderAll(){renderDashboard();renderCalendar();}
function renderDashboard(){
 const dash=document.getElementById("dashboard"); dash.innerHTML="";
 teams.forEach((team,teamIdx)=>{
  if(currentUserRole==="leader" && team.name!==currentLeaderTeam) return;
  let html=`<div class="team-card"><h3>${team.name}</h3>`;
  team.members.forEach((emp,empIdx)=>{
   const score=employeeScore(emp);
   html+=`<div class="employee"><strong>${emp.name}</strong>
   <div class="progress-bar"><div class="progress" style="width:${score}%">${score}%</div></div>
   <div class="rating">Rating: ${score}</div>`;
   emp.tasks.forEach((task,taskIdx)=>{
    html+=`<div class="task"><label>Task Name: </label>`;
    html+=currentUserRole==="leader"?`<input type="text" id="taskNameInput_${teamIdx}_${empIdx}_${taskIdx}" value="${task.name}">`:`<span>${task.name}</span>`;
    html+=`<br><label>Start: </label>`;
    html+=currentUserRole==="leader"?`<input type="date" id="taskStart_${teamIdx}_${empIdx}_${taskIdx}" value="${task.start}">`:`<span>${task.start}</span>`;
    html+=`<label> End: </label>`;
    html+=currentUserRole==="leader"?`<input type="date" id="taskEnd_${teamIdx}_${empIdx}_${taskIdx}" value="${task.end}">`:`<span>${task.end}</span>`;
    html+=`<br>Status: `;
    if(currentUserRole==="leader"){
        html+=`<select onchange="updateTaskStatus(${teamIdx},${empIdx},${taskIdx},this.value)">
               <option ${task.status==="Pending"?"selected":""}>Pending</option>
               <option ${task.status==="In Progress"?"selected":""}>In Progress</option>
               <option ${task.status==="Completed"?"selected":""}>Completed</option>
               </select>`;
        html+=` <button onclick="editTask(${teamIdx},${empIdx},${taskIdx})">Save</button>
                <button onclick="deleteTask(${teamIdx},${empIdx},${taskIdx})">Delete</button>`;
    }else{html+=`<strong>${task.status}</strong>`;}
    html+=`</div>`;
   });
   html+=`</div>`;
  });
  html+=`</div>`; dash.innerHTML+=html;
 });
}

/* Calendar */
function renderCalendar(){
 const cal=document.getElementById("calendar"); cal.innerHTML=`<div class="calendar"></div>`;
 const grid=cal.firstElementChild; const now=new Date(); const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
 for(let d=1; d<=days; d++){
  let cell=`<div class="day"><strong>${d}</strong>`;
  teams.forEach(team=>{
   if(currentUserRole==="leader" && team.name!==currentLeaderTeam) return;
   team.members.forEach(emp=>{
    const tasksOnDay=emp.tasks.filter(t=>parseInt(t.end.split("-")[2])===d);
    if(tasksOnDay.length){
     const completed=tasksOnDay.filter(t=>t.status==="Completed").length;
     const percent=Math.round(completed/tasksOnDay.length*100);
     tasksOnDay.forEach(t=>{cell+=`<div class="task">${t.name} (${t.status}) [${percent}%]</div>`;});
    }
   });
  });
  cell+=`</div>`; grid.innerHTML+=cell;
 }
}

/* Export */
function exportExcel(){
 if(currentUserRole!=="admin") return;
 let csv="Team,Employee,Task,Start,End,Status,Score\n";
 teams.forEach(team=>{team.members.forEach(emp=>{emp.tasks.forEach(task=>{
 csv+=`${team.name},${emp.name},${task.name},${task.start},${task.end},${task.status},${employeeScore(emp)}\n`;});});});
 const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
 a.download="workflow_report.csv"; a.click();
}
});