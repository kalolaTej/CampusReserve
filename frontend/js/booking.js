document.addEventListener("DOMContentLoaded", function () {
    var detailContainer = document.getElementById("detail-content");
    if (detailContainer) {
        loadResourceDetails(detailContainer);
    }

    var historyTbody = document.getElementById("booking-history-body");
    if (historyTbody) {
        loadBookingHistory(historyTbody);
    }

    var bookingsTableBody = document.querySelector("#bookings-table tbody");
    if (bookingsTableBody) {
        loadMyBookings(bookingsTableBody);
    }
});

async function loadResourceDetails(detailContainer) {
    var urlParams = new URLSearchParams(window.location.search);
    var resourceId = urlParams.get("id");

    try {
        var resource = null;
        if (resourceId) {
            var res = await apiGet("/resources/" + resourceId);
            resource = res.data;
        } else {
            var listRes = await apiGet("/resources");
            if (listRes.data && listRes.data.length > 0) {
                var detailRes = await apiGet("/resources/" + listRes.data[0]._id);
                resource = detailRes.data;
            }
        }

        if (!resource) {
            detailContainer.innerHTML += '<div class="card"><p>Resource not found.</p></div>';
            return;
        }

        var statusText = resource.availabilityStatus || "Available";
        var badgeClass = statusText === "Available" ? "badge-success" : (statusText === "Maintenance" ? "badge-danger" : "badge-warning");

        var html = `
            <div class="card">
                <img src="${resource.image}" alt="${resource.name}" style="width: 100%; height: 300px; object-fit: cover; border-radius: 8px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <h1 style="font-size: 2rem;">${resource.name}</h1>
                    <span class="badge ${badgeClass}" style="font-size: 1rem; padding: 8px 15px;">${statusText}</span>
                </div>
                ${resource.description ? `<p class="mb-3" style="color: #475569;">${resource.description}</p>` : ""}

                <div class="grid grid-cols-2 mb-3">
                    <div>
                        <h3>Details</h3>
                        <ul style="list-style: none; margin-top: 10px; line-height: 2;">
                            <li><strong>Category:</strong> ${resource.category}</li>
                            ${resource.building ? `<li><strong>Building:</strong> ${resource.building}</li>` : ""}
                            <li><strong>Capacity:</strong> ${resource.capacity} people</li>
                            <li><strong>Location:</strong> ${resource.location}</li>
                        </ul>
                    </div>
                    <div>
                        <h3>Facilities</h3>
                        <p style="margin-top: 10px;">${resource.facilities || "Standard campus equipment"}</p>
                    </div>
                </div>

                <div style="text-align: right; margin-top: 20px; border-top: 1px solid #E2E8F0; padding-top: 20px;">
                    ${resource.status === "active"
                        ? `<a href="book-resource.html?id=${resource._id}" class="btn btn-primary" style="padding: 12px 30px; font-size: 1.1rem;">Book This Resource</a>`
                        : `<span class="badge badge-danger" style="padding: 10px 20px;">Currently Unavailable (${resource.status})</span>`
                    }
                </div>
            </div>
        `;
        detailContainer.innerHTML += html;
    } catch (error) {
        detailContainer.innerHTML += `<div class="card"><p class="text-error">${error.message || "Failed to load resource details"}</p></div>`;
    }
}

async function loadBookingHistory(historyTbody) {
    try {
        var res = await apiGet("/bookings/history");
        var data = res.data || [];
        historyTbody.innerHTML = "";

        if (data.length === 0) {
            historyTbody.innerHTML = '<tr><td colspan="5" class="text-center" style="padding:20px; color:#64748b;">No past bookings found.</td></tr>';
            return;
        }

        for (var j = 0; j < data.length; j++) {
            var item = data[j];
            var isCancelledOrRejected = item.status === "cancelled" || item.status === "rejected";
            var badgeStyle = isCancelledOrRejected
                ? "background-color: #fee2e2; color: #b91c1c;"
                : "background-color: #dcfce7; color: #166534;";
            var statusLabel = item.status.charAt(0).toUpperCase() + item.status.slice(1);
            var shortId = "#" + item._id.slice(-6).toUpperCase();
            var tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${shortId}</td>
                <td>${item.resourceId ? item.resourceId.name : "Resource"}</td>
                <td>${item.date}</td>
                <td>${item.startTime} - ${item.endTime}</td>
                <td><span class="badge" style="${badgeStyle}">${statusLabel}</span></td>
            `;
            historyTbody.appendChild(tr);
        }
    } catch (error) {
        historyTbody.innerHTML = `<tr><td colspan="5" class="text-center text-error">${error.message || "Failed to load booking history"}</td></tr>`;
    }
}

async function loadMyBookings(bookingsTableBody) {
    try {
        var res = await apiGet("/bookings/my");
        renderBookingsTable(bookingsTableBody, res.data || []);
    } catch (error) {
        bookingsTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-error">${error.message || "Failed to load bookings"}</td></tr>`;
    }
}

function renderBookingsTable(bookingsTableBody, data) {
    bookingsTableBody.innerHTML = "";
    if (data.length === 0) {
        bookingsTableBody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:20px; color:#64748b;">No active or upcoming bookings found.</td></tr>';
        return;
    }

    for (var k = 0; k < data.length; k++) {
        var b = data[k];
        var badgeClass = b.status === "approved" ? "badge-success" : (b.status === "cancelled" || b.status === "rejected" ? "badge-danger" : "badge-warning");
        var statusLabel = b.status.charAt(0).toUpperCase() + b.status.slice(1);
        var shortId = "#" + b._id.slice(-6).toUpperCase();
        var tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${shortId}</td>
            <td><strong>${b.resourceId ? b.resourceId.name : "Resource"}</strong></td>
            <td>${b.date}</td>
            <td>${b.startTime} - ${b.endTime}</td>
            <td><span class="badge ${badgeClass}">${statusLabel}</span></td>
            <td>
                ${(b.status === "pending" || b.status === "approved")
                    ? `<button class="btn btn-danger btn-sm cancel-booking-btn" data-id="${b._id}" style="padding: 4px 8px; font-size: 0.8rem;">Cancel</button>`
                    : `<span style="color:#64748b;">-</span>`}
            </td>
        `;
        bookingsTableBody.appendChild(tr);
    }

    bookingsTableBody.querySelectorAll(".cancel-booking-btn").forEach(function (btn) {
        btn.addEventListener("click", async function () {
            var id = this.getAttribute("data-id");
            if (confirm("Are you sure you want to cancel this booking?")) {
                try {
                    await apiPut("/bookings/" + id + "/cancel", {});
                    loadMyBookings(bookingsTableBody);
                } catch (error) {
                    alert(error.message || "Failed to cancel booking");
                }
            }
        });
    });
}
