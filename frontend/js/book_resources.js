document.addEventListener("DOMContentLoaded", async function () {
    var urlParams = new URLSearchParams(window.location.search);
    var preId = urlParams.get("id");
    var select = document.getElementById("resource-select");
    var dateInput = document.getElementById("date");
    var summaryBox = document.getElementById("booking-summary-text");

    var today = new Date().toISOString().split("T")[0];
    if (dateInput) {
        dateInput.min = today;
        if (!dateInput.value) dateInput.value = today;
    }

    async function loadResourcesDropdown() {
        if (!select) return;
        try {
            var res = await apiGet("/resources");
            var allResources = res.data || [];
            var activeResources = [];

            for (var i = 0; i < allResources.length; i++) {
                if (allResources[i].status === "active") {
                    activeResources.push(allResources[i]);
                }
            }

            select.innerHTML = "";
            for (var j = 0; j < activeResources.length; j++) {
                var item = activeResources[j];
                var opt = document.createElement("option");
                opt.value = item._id;
                opt.text = item.name + " (" + item.category + " - Cap: " + item.capacity + ")";
                if (preId && preId === item._id) {
                    opt.selected = true;
                }
                select.appendChild(opt);
            }

            if (activeResources.length > 0) {
                checkResourceAvailability();
            } else {
                var emptyOpt = document.createElement("option");
                emptyOpt.value = "";
                emptyOpt.text = "No active resources available";
                select.appendChild(emptyOpt);
            }
        } catch (error) {
            alert(error.message || "Failed to load resources");
        }
    }

    async function checkResourceAvailability() {
        if (!select || !select.value || !dateInput || !dateInput.value || !summaryBox) return;
        try {
            var res = await apiGet("/resources/" + select.value + "/availability?date=" + dateInput.value);
            var info = res.data;
            var slots = info.bookedSlots || [];
            var text = "Operating Hours: " + info.operatingHours.startTime + " - " + info.operatingHours.endTime + ". ";

            if (slots.length === 0) {
                text += "No bookings scheduled on " + info.date + ".";
            } else {
                var slotStrings = [];
                for (var i = 0; i < slots.length; i++) {
                    slotStrings.push(slots[i].startTime + "-" + slots[i].endTime + " (" + slots[i].status + ")");
                }
                text += "Reserved slots on " + info.date + ": " + slotStrings.join(", ");
            }
            summaryBox.textContent = text;
        } catch (error) {
            summaryBox.textContent = "Please review your details before confirming.";
        }
    }

    if (select) select.addEventListener("change", checkResourceAvailability);
    if (dateInput) dateInput.addEventListener("change", checkResourceAvailability);

    await loadResourcesDropdown();

    var bookingForm = document.getElementById("booking-form");
    if (bookingForm) {
        bookingForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            var resourceId = select ? select.value : "";
            var dateVal = dateInput ? dateInput.value : "";
            var startEl = document.getElementById("start-time");
            var endEl = document.getElementById("end-time");
            var purposeEl = document.getElementById("purpose");

            var startTimeVal = startEl ? startEl.value : "";
            var endTimeVal = endEl ? endEl.value : "";
            var purposeVal = purposeEl ? purposeEl.value.trim() : "";

            if (!resourceId || !dateVal || !startTimeVal || !endTimeVal || !purposeVal) {
                alert("Please fill in all booking details.");
                return;
            }

            try {
                await apiPost("/bookings", {
                    resourceId: resourceId,
                    date: dateVal,
                    startTime: startTimeVal,
                    endTime: endTimeVal,
                    purpose: purposeVal
                });

                alert("Booking request submitted successfully! Pending approval.");
                window.location.href = "bookings.html";
            } catch (error) {
                alert(error.message || "Failed to submit booking");
            }
        });
    }
});
