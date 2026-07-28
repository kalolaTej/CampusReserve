document.addEventListener("DOMContentLoaded", function(){
    var detailContainer=document.getElementById("detail-content");
    if(detailContainer){
        var urlParams=new URLSearchParams(window.location.search);
        var resourceId=urlParams.get('id');
        var resource=null;
        if(resourceId){
            for (var i=0;i<resourcesData.length;i++){
                if (resourcesData[i].id==resourceId){
                    resource=resourcesData[i];
                    break;
                }
            }
        } 
        else{
            resource=resourcesData[0];
        }
        if(resource){
            var badgeClass=resource.status === "Booked" ? "badge-warning" : "badge-success";
            var html = `
                <div class="card">
                    <img src="${resource.image}" style="width: 100%; height: 300px; object-fit: cover; border-radius: 8px; margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                        <h1 style="font-size: 2rem;">${resource.name}</h1>
                        <span class="badge ${badgeClass}" style="font-size: 1rem; padding: 8px 15px;">${resource.status}</span>
                    </div>

                    <div class="grid grid-cols-2 mb-3">
                        <div>
                            <h3>Details</h3>
                            <ul style="list-style: none; margin-top: 10px; line-height: 2;">
                                <li><strong>Category:</strong> ${resource.category}</li>
                                <li><strong>Capacity:</strong> ${resource.capacity} people</li>
                                <li><strong>Location:</strong> ${resource.location}</li>
                            </ul>
                        </div>
                        <div>
                            <h3>Facilities</h3>
                            <p style="margin-top: 10px;">${resource.facilities}</p>
                        </div>
                    </div>

                    <div style="text-align: right; margin-top: 20px; border-top: 1px solid #E2E8F0; padding-top: 20px;">
                        <a href="book-resource.html?id=${resource.id}" class="btn btn-primary" style="padding: 12px 30px; font-size: 1.1rem;">Book This Resource</a>
                    </div>
                </div>
            `;
            detailContainer.innerHTML+=html;
        }
    }

    var historyTbody=document.getElementById("booking-history-body");
    if (historyTbody && typeof bookingHistoryData!=='undefined') {
        historyTbody.innerHTML="";
        for (var j=0;j<bookingHistoryData.length;j++) {
            var item=bookingHistoryData[j];
            var isCancelled=item.status==="Cancelled";
            var badgeStyle=isCancelled ? "background-color: #fee2e2; color: #d50000;" : "background-color: #f1f5f9; color: #0d0d0e;";
            var tr=document.createElement("tr");
            tr.innerHTML = `
                <td>${item.id}</td>
                <td>${item.resourceName}</td>
                <td>${item.date}</td>
                <td>${item.time}</td>
                <td><span class="badge" style="${badgeStyle}">${item.status}</span></td>
            `;
            historyTbody.appendChild(tr);
        }
    }

    var bookingsTableBody = document.querySelector("#bookings-table tbody");
    if (bookingsTableBody && typeof bookingsData !== 'undefined') {
        renderBookingsTable(bookingsData);
    }

    function renderBookingsTable(data) {
        if (!bookingsTableBody) return;
        bookingsTableBody.innerHTML = "";
        if (data.length === 0) {
            bookingsTableBody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:20px; color:#64748b;">No active or upcoming bookings found.</td></tr>';
            return;
        }
        for (var k = 0; k < data.length; k++) {
            var b = data[k];
            var badgeClass = b.status === "Active" ? "badge-success" : (b.status === "Cancelled" ? "badge-danger" : "badge-warning");
            var tr = document.createElement("tr");
            var timeStr = b.time ? b.time : ((b.startTime || "") + (b.endTime ? " - " + b.endTime : ""));
            tr.innerHTML = `
                <td>#${b.id}</td>
                <td><strong>${b.resourceName}</strong></td>
                <td>${b.date}</td>
                <td>${timeStr}</td>
                <td><span class="badge ${badgeClass}">${b.status}</span></td>
                <td>
                    ${b.status !== "Cancelled" ? `<button class="btn btn-danger btn-sm cancel-booking-btn" data-id="${b.id}" style="padding: 4px 8px; font-size: 0.8rem;">Cancel</button>` : `<span style="color:#64748b;">-</span>`}
                </td>
            `;
            bookingsTableBody.appendChild(tr);
        }

        var cancelBtns = bookingsTableBody.querySelectorAll(".cancel-booking-btn");
        cancelBtns.forEach(function(btn) {
            btn.addEventListener("click", function() {
                var id = this.getAttribute("data-id");
                cancelBooking(id);
            });
        });
    }

    function cancelBooking(id) {
        if (confirm("Are you sure you want to cancel this booking?")) {
            for (var i = 0; i < bookingsData.length; i++) {
                if (bookingsData[i].id == id) {
                    bookingsData[i].status = "Cancelled";
                    break;
                }
            }
            if (typeof saveBookings === 'function') {
                saveBookings(bookingsData);
            }
            renderBookingsTable(bookingsData);
        }
    }
});