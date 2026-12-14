async function loadStudentDashboard() {
    try {
        var res = await apiGet("/dashboard/student");
        var data = res.data || {};
        var stats = data.stats || {};

        var activeEl = document.getElementById("stat-active");
        var upcomingEl = document.getElementById("stat-upcoming");
        var completedEl = document.getElementById("stat-completed");

        if (activeEl) activeEl.textContent = stats.activeBookings || 0;
        if (upcomingEl) upcomingEl.textContent = stats.upcomingBookings || 0;
        if (completedEl) completedEl.textContent = stats.completedBookings || 0;

        var bookingsTbody = document.getElementById("upcoming-bookings-body");
        if (bookingsTbody) {
            var upcoming = data.upcomingBookings || [];
            bookingsTbody.innerHTML = "";

            if (upcoming.length === 0) {
                bookingsTbody.innerHTML = '<tr><td colspan="3" class="text-center" style="color:#64748b;">No upcoming bookings.</td></tr>';
            } else {
                for (var i = 0; i < upcoming.length; i++) {
                    var b = upcoming[i];
                    var badgeClass = b.status === "approved" ? "badge-success" : "badge-warning";
                    var statusText = b.status.charAt(0).toUpperCase() + b.status.slice(1);
                    var resName = b.resourceId ? b.resourceId.name : "Resource";

                    var tr = document.createElement("tr");
                    tr.innerHTML =
                        "<td>" + resName + "</td>" +
                        "<td>" + b.date + ", " + b.startTime + " - " + b.endTime + "</td>" +
                        '<td><span class="badge ' + badgeClass + '">' + statusText + "</span></td>";
                    bookingsTbody.appendChild(tr);
                }
            }
        }

        var container = document.getElementById("resources-container");
        if (container) {
            var resources = data.availableResources || [];
            container.innerHTML = "";

            if (resources.length === 0) {
                container.innerHTML = '<p style="color:#64748b;">No active resources found.</p>';
            } else {
                var limit = resources.length < 2 ? resources.length : 2;
                for (var k = 0; k < limit; k++) {
                    var item = resources[k];
                    container.innerHTML +=
                        '<div class="card" style="padding: 10px;">' +
                        '<img src="' + item.image + '" alt="' + item.name + '" style="width: 100%; height: 80px; object-fit: cover; border-radius: 5px; margin-bottom: 8px;">' +
                        '<h4 style="font-size: 0.9rem; margin-bottom: 3px;">' + item.name + "</h4>" +
                        '<p style="font-size: 0.8rem; color: #64748b;">' + item.category + "</p>" +
                        '<a href="room-details.html?id=' + item._id + '" style="font-size: 0.8rem; color: #2563EB;">View &rarr;</a>' +
                        "</div>";
                }
            }
        }
    } catch (error) {
        console.error("Student dashboard error:", error);
    }
}

async function loadFacultyDashboard() {
    try {
        var res = await apiGet("/dashboard/faculty");
        var data = res.data || {};
        var stats = data.stats || {};

        var todayEl = document.getElementById("stat-today");
        var recurringEl = document.getElementById("stat-recurring");
        var pendingEl = document.getElementById("stat-pending-faculty");

        if (todayEl) todayEl.textContent = stats.todayReservations || 0;
        if (recurringEl) recurringEl.textContent = stats.recurringBookings || 0;
        if (pendingEl) pendingEl.textContent = stats.pendingRequests || 0;

        var tbody = document.getElementById("faculty-schedule-body");
        if (tbody) {
            var scheduleList = (data.todaySchedule && data.todaySchedule.length > 0)
                ? data.todaySchedule
                : (data.upcomingBookings || []);

            tbody.innerHTML = "";

            if (scheduleList.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center" style="color:#64748b;">No scheduled sessions found.</td></tr>';
            } else {
                for (var i = 0; i < scheduleList.length; i++) {
                    var s = scheduleList[i];
                    var resName = s.resourceId ? s.resourceId.name : "Resource";
                    var tr = document.createElement("tr");
                    tr.innerHTML =
                        "<td>" + s.date + " (" + s.startTime + " - " + s.endTime + ")</td>" +
                        "<td>" + resName + "</td>" +
                        "<td>" + s.purpose + "</td>" +
                        '<td><button class="btn btn-secondary modify-faculty-btn" data-id="' + s._id + '" data-start="' + s.startTime + '" data-end="' + s.endTime + '" data-purpose="' + s.purpose + '" style="padding: 5px 10px; font-size: 0.8rem;"><i class="fa-solid fa-pen-to-square"></i> Modify</button></td>';
                    tbody.appendChild(tr);
                }

                var editBtns = tbody.querySelectorAll(".modify-faculty-btn");
                for (var j = 0; j < editBtns.length; j++) {
                    editBtns[j].addEventListener("click", function () {
                        modifyFacultySchedule(
                            this.getAttribute("data-id"),
                            this.getAttribute("data-start"),
                            this.getAttribute("data-end"),
                            this.getAttribute("data-purpose")
                        );
                    });
                }
            }
        }
    } catch (error) {
        console.error("Faculty dashboard error:", error);
    }
}

async function modifyFacultySchedule(bookingId, currentStart, currentEnd, currentPurpose) {
    var newStart = prompt("Modify Start Time (HH:mm):", currentStart);
    if (newStart === null) return;
    var newEnd = prompt("Modify End Time (HH:mm):", currentEnd);
    if (newEnd === null) return;
    var newPurpose = prompt("Modify Purpose:", currentPurpose);
    if (newPurpose === null) return;

    try {
        await apiPut("/bookings/" + bookingId, {
            startTime: newStart.trim() || currentStart,
            endTime: newEnd.trim() || currentEnd,
            purpose: newPurpose.trim() || currentPurpose
        });
        alert("Schedule updated successfully!");
        loadFacultyDashboard();
    } catch (error) {
        alert(error.message || "Failed to update schedule");
    }
}

async function loadAdminDashboard() {
    try {
        var res = await apiGet("/dashboard/admin");
        var data = res.data || {};
        var stats = data.stats || {};

        var totalResourcesEl = document.getElementById("stat-total-resources");
        var totalUsersEl = document.getElementById("stat-total-users");
        var pendingApprovalsEl = document.getElementById("stat-pending-approvals");
        var utilizationEl = document.getElementById("stat-utilization");

        if (totalResourcesEl) totalResourcesEl.textContent = stats.totalResources || 0;
        if (totalUsersEl) totalUsersEl.textContent = (stats.totalUsers || 0).toLocaleString();
        if (pendingApprovalsEl) pendingApprovalsEl.textContent = stats.pendingApprovals || 0;
        if (utilizationEl) utilizationEl.textContent = stats.resourceUtilization || "0%";

        var tbody = document.getElementById("admin-requests-body");
        if (tbody) {
            var requests = data.recentRequests || [];
            tbody.innerHTML = "";

            if (requests.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center" style="color:#64748b;">No pending booking requests.</td></tr>';
            } else {
                for (var i = 0; i < requests.length; i++) {
                    var r = requests[i];
                    var userLabel = "User";
                    if (r.userId) {
                        var roleName = r.userId.role.charAt(0).toUpperCase() + r.userId.role.slice(1);
                        userLabel = r.userId.name + " (" + roleName + ")";
                    }
                    var resName = r.resourceId ? r.resourceId.name : "Resource";

                    var tr = document.createElement("tr");
                    tr.innerHTML =
                        "<td>" + userLabel + "</td>" +
                        "<td>" + resName + '<br><small style="color:#64748b;">' + r.date + " " + r.startTime + "-" + r.endTime + "</small></td>" +
                        '<td><span class="badge badge-warning">Pending</span></td>' +
                        '<td>' +
                        '<button class="btn btn-success approve-req-btn" data-id="' + r._id + '" style="padding: 4px 8px; font-size: 0.8rem;"><i class="fa-solid fa-check"></i></button> ' +
                        '<button class="btn btn-danger reject-req-btn" data-id="' + r._id + '" style="padding: 4px 8px; font-size: 0.8rem;"><i class="fa-solid fa-xmark"></i></button>' +
                        "</td>";
                    tbody.appendChild(tr);
                }

                var approveBtns = tbody.querySelectorAll(".approve-req-btn");
                for (var a = 0; a < approveBtns.length; a++) {
                    approveBtns[a].addEventListener("click", function () {
                        approveRequest(this.getAttribute("data-id"));
                    });
                }

                var rejectBtns = tbody.querySelectorAll(".reject-req-btn");
                for (var b = 0; b < rejectBtns.length; b++) {
                    rejectBtns[b].addEventListener("click", function () {
                        rejectRequest(this.getAttribute("data-id"));
                    });
                }
            }
        }

        var alertsList = document.getElementById("system-alerts-list");
        if (alertsList) {
            var alerts = data.alerts || [];
            alertsList.innerHTML = "";

            if (alerts.length === 0) {
                alertsList.innerHTML = '<li style="padding: 10px; color:#64748b;">No system alerts right now.</li>';
            } else {
                var colorMap = { warning: "#F59E0B", info: "#2563EB", error: "#EF4444" };
                for (var j = 0; j < alerts.length; j++) {
                    var item = alerts[j];
                    var borderStyle = (j === alerts.length - 1) ? "" : " border-bottom: 1px solid #E2E8F0;";
                    var iconColor = colorMap[item.type] || "#2563EB";
                    var iconName = item.icon || "fa-circle-info";

                    var li = document.createElement("li");
                    li.style = "padding: 10px; display: flex; align-items: center;" + borderStyle;
                    li.innerHTML = '<i class="fa-solid ' + iconName + '" style="margin-right: 10px; color: ' + iconColor + ';"></i>' + item.message;
                    alertsList.appendChild(li);
                }
            }
        }
    } catch (error) {
        console.error("Admin dashboard error:", error);
    }
}

async function approveRequest(bookingId) {
    try {
        await apiPut("/bookings/" + bookingId + "/approve", {});
        loadAdminDashboard();
    } catch (error) {
        alert(error.message || "Failed to approve request");
    }
}

async function rejectRequest(bookingId) {
    var reason = prompt("Enter reason for rejection (optional):", "Slot unavailable");
    if (reason === null) return;
    try {
        await apiPut("/bookings/" + bookingId + "/reject", {
            rejectionReason: reason.trim()
        });
        loadAdminDashboard();
    } catch (error) {
        alert(error.message || "Failed to reject request");
    }
}

document.addEventListener("DOMContentLoaded", function () {
    var page = window.location.pathname;
    if (page.includes("dashboard-admin.html")) {
        loadAdminDashboard();
    } else if (page.includes("dashboard-faculty.html")) {
        loadFacultyDashboard();
    } else if (page.includes("dashboard.html")) {
        loadStudentDashboard();
    }
});
