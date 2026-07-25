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

    document.getElementById("booking-form").addEventListener("submit", function (e){
        e.preventDefault();
        alert("Booking request submitted successfully! Pending approval.");
        window.location.href="bookings.html";
    });
});