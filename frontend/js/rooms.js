document.addEventListener("DOMContentLoaded", function () {
    var filter_but=document.getElementById("apply-filters");
    var search_inp=document.getElementById("resource-search");

    function displayResource(data){
        var container=document.getElementById("resources-container");
        if (!container) return;
        container.innerHTML="";
        if (data.length===0){
            container.innerHTML="<p>No resources found matching your criteria.</p>";
            return;
        }

        for (var i=0;i<data.length;i++){
            var src=data[i];
            var badge=(src.status === "Booked" ? "badge-warning" : "badge-success");
            var card=`
                <div class="card">
                    <img src="${src.image}" alt="${src.name}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px; margin-bottom: 15px;">
                    <h3>${src.name}</h3>
                    <p class="text-sm mt-1" style="color: #64748b;">${src.category}</p>
                    <div class="mt-2" style="font-size: 0.9rem;">
                        <p><strong>Capacity:</strong> ${src.capacity} people</p>
                        <p><strong>Location:</strong> ${src.location}</p>
                    </div>
                    <div class="mt-2 mb-3">
                        <span class="badge ${badge}">${src.status}</span>
                    </div>
                    <a href="room-details.html?id=${src.id}" class="btn btn-primary" style="display: block;">View Details</a>
                </div>
            `;
            container.innerHTML+=card;
        }
    }

    function filterResources(){
        var category=document.getElementById("category-filter").value;
        var availability = document.getElementById("availability-filter").value;
        var capacity = document.getElementById("capacity-filter").value;
        var search=search_inp ? search_inp.value.toLowerCase() : "";

        if (typeof resourcesData==='undefined') return;

        var filter=resourcesData.filter(function(res){
            var matchCategory=(category==="All" || res.category===category);
            var matchStatus=(availability==="All" || res.status===availability);
            var matchSearch=(res.name.toLowerCase().includes(search));
            var matchCapacity=true;
            if (capacity==="Small") matchCapacity=res.capacity<=10;
            if (capacity==="Medium") matchCapacity=res.capacity>10 && res.capacity<=50;
            if (capacity==="Large") matchCapacity=res.capacity>50;

            return matchCategory && matchStatus && matchSearch && matchCapacity;
        });
        displayResource(filter);
    }

    if (document.getElementById("resources-container") && typeof resourcesData !== 'undefined'){
        displayResource(resourcesData);
    }
    if (filter_but){
        filter_but.addEventListener("click",filterResources);
    }
    if (search_inp){
        search_inp.addEventListener("keyup", filterResources);
    }
});
