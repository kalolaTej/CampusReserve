document.addEventListener("DOMContentLoaded", function () {
    var filter_but = document.getElementById("apply-filters");
    var search_inp = document.getElementById("resource-search");

    var urlParams = new URLSearchParams(window.location.search);
    var initialSearch = urlParams.get("search");
    if (search_inp && initialSearch) {
        search_inp.value = initialSearch;
    }

    function displayResource(data) {
        var container = document.getElementById("resources-container");
        if (!container) return;
        container.innerHTML = "";
        if (!data || data.length === 0) {
            container.innerHTML = "<p>No resources found matching your criteria.</p>";
            return;
        }

        for (var i = 0; i < data.length; i++) {
            var src = data[i];
            var statusText = src.availabilityStatus || (src.status === "maintenance" ? "Maintenance" : "Available");
            var badge = statusText === "Available" ? "badge-success" : (statusText === "Maintenance" ? "badge-danger" : "badge-warning");
            var card = `
                <div class="card">
                    <img src="${src.image}" alt="${src.name}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px; margin-bottom: 15px;">
                    <h3>${src.name}</h3>
                    <p class="text-sm mt-1" style="color: #64748b;">${src.category}</p>
                    <div class="mt-2" style="font-size: 0.9rem;">
                        <p><strong>Capacity:</strong> ${src.capacity} people</p>
                        <p><strong>Location:</strong> ${src.location}</p>
                    </div>
                    <div class="mt-2 mb-3">
                        <span class="badge ${badge}">${statusText}</span>
                    </div>
                    <a href="room-details.html?id=${src._id}" class="btn btn-primary" style="display: block;">View Details</a>
                </div>
            `;
            container.innerHTML += card;
        }
    }

    async function loadAndFilterResources() {
        var container = document.getElementById("resources-container");
        if (!container) return;

        var category = document.getElementById("category-filter")?.value || "All";
        var availability = document.getElementById("availability-filter")?.value || "All";
        var capacity = document.getElementById("capacity-filter")?.value || "All";
        var search = search_inp ? search_inp.value.trim() : "";

        var params = new URLSearchParams();
        if (category !== "All") params.append("category", category);
        if (availability !== "All") params.append("availability", availability);
        if (capacity !== "All") params.append("capacity", capacity);
        if (search) params.append("search", search);

        try {
            var response = await apiGet("/resources?" + params.toString());
            displayResource(response.data || []);
        } catch (error) {
            container.innerHTML = `<p class="text-error">${error.message || "Failed to load resources."}</p>`;
        }
    }

    if (document.getElementById("resources-container")) {
        loadAndFilterResources();
    }
    if (filter_but) {
        filter_but.addEventListener("click", loadAndFilterResources);
    }
    if (search_inp) {
        search_inp.addEventListener("keyup", loadAndFilterResources);
    }
});
