function loadStudentDashboard(){
    var activeCount=0;
    var upcomingCount=0;
    var completedCount=0;

    for (var i=0;i<bookingsData.length;i++) {
        if (bookingsData[i].status === "Active") activeCount++;
        if (bookingsData[i].status === "Upcoming") upcomingCount++;
        if (bookingsData[i].status === "Completed") completedCount++;
    }

    var activeEl=document.getElementById("stat-active");
    var upcomingEl=document.getElementById("stat-upcoming");
    var completedEl=document.getElementById("stat-completed");

    if (activeEl) activeEl.textContent=activeCount;
    if (upcomingEl) upcomingEl.textContent=upcomingCount;
    if (completedEl) completedEl.textContent=completedCount;

    var bookingsTbody=document.getElementById("upcoming-bookings-body");
    if (bookingsTbody){
        bookingsTbody.innerHTML = "";
        for (var j=0;j<bookingsData.length;j++){
            var b=bookingsData[j];
            var badgeClass=b.status === "Active" ? "badge-success" : "badge-warning";
            var tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${b.resourceName}</td>
                <td>${b.date}, ${b.startTime} - ${b.endTime}</td>
                <td><span class="badge ${badgeClass}">${b.status}</span></td>
            `;
            bookingsTbody.appendChild(tr);
        }
    }

    var container=document.getElementById("resources-container");
    if (container){
        container.innerHTML = "";
        var count=0;
        for (var k=0;k<resourcesData.length;k++) {
            if (resourcesData[k].status === "Available" && count<2){
                var res=resourcesData[k];
                container.innerHTML += `
                    <div class="card" style="padding: 10px;">
                        <img src="${res.image}" alt="${res.name}" style="width: 100%; height: 80px; object-fit: cover; border-radius: 5px; margin-bottom: 8px;">
                        <h4 style="font-size: 0.9rem; margin-bottom: 3px;">${res.name}</h4>
                        <p style="font-size: 0.8rem; color: #64748b;">${res.category}</p>
                        <a href="room-details.html?id=${res.id}" style="font-size: 0.8rem; color: #2563EB;">View &rarr;</a>
                    </div>
                `;
                count++;
            }
        }
    }
}

function loadFacultyDashboard(){

    var tbody=document.getElementById("faculty-schedule-body");
    if (tbody){
        tbody.innerHTML="";
        for (var i=0;i<facultyScheduleData.length;i++){
            var s=facultyScheduleData[i];
            var tr=document.createElement("tr");
            tr.innerHTML = `
                <td>${s.time}</td>
                <td>${s.resource}</td>
                <td>${s.purpose}</td>
                <td>
                    <button class="btn btn-secondary" style="padding: 5px 10px; font-size: 0.8rem;" onclick="modifyFacultySchedule(${i})">
                        <i class="fa-solid fa-pen-to-square"></i> Modify
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        }
    }
    var todayEl=document.getElementById("stat-today");
    var recurringEl=document.getElementById("stat-recurring");
    var pendingEl=document.getElementById("stat-pending-faculty");

    if(todayEl) todayEl.textContent=facultyScheduleData.length;
    if(recurringEl) recurringEl.textContent=3;
    if(pendingEl) pendingEl.textContent = 1;
}

function modifyFacultySchedule(index){
    if (typeof facultyScheduleData === 'undefined' || !facultyScheduleData[index]) return;
    var item = facultyScheduleData[index];
    var newTime = prompt("Modify Schedule Time:", item.time);
    if (newTime === null) return;
    var newPurpose = prompt("Modify Purpose:", item.purpose);
    if (newPurpose === null) return;

    item.time = newTime.trim() || item.time;
    item.purpose = newPurpose.trim() || item.purpose;
    alert("Schedule updated successfully!");
    loadFacultyDashboard();
}

function loadAdminDashboard(){

    var pendingCount = 0;
    if (typeof pendingRequestsData !== 'undefined') {
        for (var p = 0; p < pendingRequestsData.length; p++) {
            if (pendingRequestsData[p].status === "Pending") pendingCount++;
        }
    }

    var totalResourcesEl=document.getElementById("stat-total-resources");
    var totalUsersEl=document.getElementById("stat-total-users");
    var pendingApprovalsEl=document.getElementById("stat-pending-approvals");
    var utilizationEl=document.getElementById("stat-utilization");

    if (totalResourcesEl) totalResourcesEl.textContent=adminStatsData.totalResources;
    if (totalUsersEl) totalUsersEl.textContent=adminStatsData.totalUsers.toLocaleString();
    if (pendingApprovalsEl) pendingApprovalsEl.textContent=pendingCount;
    if (utilizationEl) utilizationEl.textContent=adminStatsData.resourceUtilization;

    var notifBadge=document.getElementById("notif-badge");
    if (notifBadge) notifBadge.textContent=pendingCount;
    var tbody=document.getElementById("admin-requests-body");
    if (tbody && typeof pendingRequestsData !== 'undefined'){
        tbody.innerHTML="";
        for (var i=0;i<pendingRequestsData.length;i++) {
            var req=pendingRequestsData[i];
            var tr=document.createElement("tr");
            var statusBadge = `<span class="badge badge-warning">Pending</span>`;
            var actionBtns = `
                <button class="btn btn-success" style="padding: 4px 8px; font-size: 0.8rem;" onclick="approveRequest(this, ${i})">
                    <i class="fa-solid fa-check"></i>
                </button>
                <button class="btn btn-danger" style="padding: 4px 8px; font-size: 0.8rem;" onclick="rejectRequest(this, ${i})">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            `;
            if (req.status === "Approved") {
                statusBadge = `<span class="badge badge-success">Approved</span>`;
                actionBtns = `<span style='color:#22C55E; font-weight:500;'>Approved</span>`;
            } else if (req.status === "Rejected") {
                statusBadge = `<span class="badge badge-danger">Rejected</span>`;
                actionBtns = `<span style='color:#EF4444; font-weight:500;'>Rejected</span>`;
            }

            tr.innerHTML = `
                <td>${req.user}</td>
                <td>${req.resource}</td>
                <td>${statusBadge}</td>
                <td>${actionBtns}</td>
            `;
            tbody.appendChild(tr);
        }
    }

    var alertsList=document.getElementById("system-alerts-list");
    if (alertsList){
        alertsList.innerHTML = "";
        var colorMap={ warning: "#F59E0B", info: "#2563EB", error: "#EF4444" };
        for (var j=0;j<systemAlertsData.length;j++) {
            var alert=systemAlertsData[j];
            var isLast=(j===systemAlertsData.length-1);
            var li=document.createElement("li");
            li.style="padding: 10px; display: flex; align-items: center;" + (isLast ? "" : " border-bottom: 1px solid #E2E8F0;");
            li.innerHTML = `
                <i class="fa-solid ${alert.icon}" style="margin-right: 10px; color: ${colorMap[alert.type]};"></i>
                ${alert.message}
            `;
            alertsList.appendChild(li);
        }
    }
}
function approveRequest(btn, index){
    if (typeof pendingRequestsData !== 'undefined' && pendingRequestsData[index]) {
        pendingRequestsData[index].status = "Approved";
        if (typeof savePendingRequests === 'function') savePendingRequests(pendingRequestsData);

        var reqId = pendingRequestsData[index].id;
        var reqResource = pendingRequestsData[index].resource;
        if (typeof bookingsData !== 'undefined') {
            for (var b = 0; b < bookingsData.length; b++) {
                if ((reqId && bookingsData[b].id == reqId) || bookingsData[b].resourceName === reqResource) {
                    bookingsData[b].status = "Active";
                    break;
                }
            }
            if (typeof saveBookings === 'function') saveBookings(bookingsData);
        }
    }
    loadAdminDashboard();
}

function rejectRequest(btn, index){
    if (typeof pendingRequestsData !== 'undefined' && pendingRequestsData[index]) {
        pendingRequestsData[index].status = "Rejected";
        if (typeof savePendingRequests === 'function') savePendingRequests(pendingRequestsData);

        var reqId = pendingRequestsData[index].id;
        var reqResource = pendingRequestsData[index].resource;
        if (typeof bookingsData !== 'undefined') {
            for (var b = 0; b < bookingsData.length; b++) {
                if ((reqId && bookingsData[b].id == reqId) || bookingsData[b].resourceName === reqResource) {
                    bookingsData[b].status = "Cancelled";
                    break;
                }
            }
            if (typeof saveBookings === 'function') saveBookings(bookingsData);
        }
    }
    loadAdminDashboard();
}


document.addEventListener("DOMContentLoaded", function(){
    var page=window.location.pathname;
    if(page.includes("dashboard-admin.html")){
        loadAdminDashboard();
    } 
    else if(page.includes("dashboard-faculty.html")){
        loadFacultyDashboard();
    } 
    else if(page.includes("dashboard.html")){
        loadStudentDashboard();
    }
});
