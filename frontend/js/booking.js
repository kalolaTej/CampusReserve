document.addEventListener("DOMContentLoaded", function(){
    var urlParams=new URLSearchParams(window.location.search);
    var resourceId=urlParams.get('id');
    
    var resource=null;
    if(resourceId){
        for (var i=0;i<resourcesData.length;i++){
            if (resourcesData[i].id==resourceId){
                resource = resourcesData[i];
                break;
            }
        }
    } else{
        resource=resourcesData[0];
    }
    
    if(resource){
        var container=document.getElementById("detail-content");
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
        container.innerHTML+=html;
    }
});

document.addEventListener("DOMContentLoaded", function(){
var tbody = document.querySelector("#bookings-table tbody");
if (tbody && typeof bookingsData !== 'undefined'){
    for (var i=0;i<bookingsData.length;i++){
        var booking=bookingsData[i];
        var badgeClass=booking.status==="Active" ? "badge-success" : "badge-primary";
        
        var tr=document.createElement("tr");
        tr.innerHTML=`
            <td>#${booking.id}</td>
            <td><strong>${booking.resourceName}</strong></td>
            <td>${booking.date}</td>
            <td>${booking.startTime} - ${booking.endTime}</td>
            <td><span class="badge ${badgeClass}">${booking.status}</span></td>
            <td>
                <button class="btn btn-danger" style="padding: 5px 10px; font-size: 0.8rem;">Cancel</button>
            </td>
        `;
        tbody.appendChild(tr);
    }
}
});