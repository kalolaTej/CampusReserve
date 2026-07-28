document.addEventListener("DOMContentLoaded", function () {
    var urlParams=new URLSearchParams(window.location.search);
    var preId=urlParams.get('id');
    var select=document.getElementById("resource-select");

    for (var i=0;i<resourcesData.length;i++){
        var opt=document.createElement("option");
        opt.value=resourcesData[i].id;
        opt.text=resourcesData[i].name;
        if (preId && preId==resourcesData[i].id){
            opt.selected=true;
        }
        select.appendChild(opt);
    }

    var bookingForm = document.getElementById("booking-form");
    if (bookingForm) {
        bookingForm.addEventListener("submit", function (e){
            e.preventDefault();
            var selectedRes = (typeof resourcesData !== 'undefined' && select) ? resourcesData.find(function(r) { return r.id == select.value; }) : null;
            var dateVal = document.getElementById("date") ? document.getElementById("date").value : "Today";
            var startTimeVal = document.getElementById("start-time") ? document.getElementById("start-time").value : "09:00";
            var endTimeVal = document.getElementById("end-time") ? document.getElementById("end-time").value : "10:00";

            var userName = localStorage.getItem("cr_user_name") || "Student";
            var userRole = localStorage.getItem("cr_user_role") || "Student";
            var formattedRole = userRole.charAt(0).toUpperCase() + userRole.slice(1);

            var newBooking = {
                id: Math.floor(100 + Math.random() * 900),
                resourceName: selectedRes ? selectedRes.name : "Campus Resource",
                date: dateVal || "Today",
                startTime: startTimeVal || "09:00",
                endTime: endTimeVal || "10:00",
                status: "Pending"
            };

            if (typeof bookingsData !== 'undefined' && typeof saveBookings === 'function') {
                bookingsData.push(newBooking);
                saveBookings(bookingsData);
            }

            var newPendingReq = {
                id: newBooking.id,
                user: userName + " (" + formattedRole + ")",
                resource: selectedRes ? selectedRes.name : "Campus Resource",
                date: dateVal || "Today",
                status: "Pending"
            };

            if (typeof pendingRequestsData !== 'undefined' && typeof savePendingRequests === 'function') {
                pendingRequestsData.push(newPendingReq);
                savePendingRequests(pendingRequestsData);
            }

            alert("Booking request submitted successfully! Pending approval.");
            window.location.href="bookings.html";
        });
    }
});