document.addEventListener("DOMContentLoaded", function () {
    // ADMIN RESOURCES MANAGEMENT
    var resourcesTbody = document.querySelector("#admin-resources-table tbody");
    var resourceSearchInput = document.getElementById("admin-resource-search");
    var addResourceBtn = document.getElementById("add-resource-btn");
    var cachedResources = [];

    function renderAdminResources(data) {
        if (!resourcesTbody) return;
        resourcesTbody.innerHTML = "";

        if (!data || data.length === 0) {
            resourcesTbody.innerHTML = `
            <tr>
            <td colspan="6" class="text-center" style="padding: 20px; color: #64748b;">No resources found matching your search.</td>
            </tr>`;
            return;
        }

        for (var i = 0; i < data.length; i++) {
            var resource = data[i];
            var statusLabel = resource.status.charAt(0).toUpperCase() + resource.status.slice(1);
            var badgeClass = resource.status === "active"
                ? "badge-success"
                : (resource.status === "maintenance" ? "badge-warning" : "badge-danger");
            var shortId = "#" + resource._id.slice(-6).toUpperCase();

            var tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${shortId}</td>
                <td><strong>${resource.name}</strong></td>
                <td>${resource.category}</td>
                <td>${resource.capacity} people</td>
                <td><span class="badge ${badgeClass}">${statusLabel}</span></td>
                <td>
                    <button class="btn btn-secondary btn-sm edit-resource-btn" data-id="${resource._id}" style="padding: 5px 10px; font-size: 0.8rem; margin-right: 5px;">
                        <i class="fa-solid fa-pen-to-square"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm delete-resource-btn" data-id="${resource._id}" style="padding: 5px 10px; font-size: 0.8rem;">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>
                </td>
            `;
            resourcesTbody.appendChild(tr);
        }

        resourcesTbody.querySelectorAll(".edit-resource-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                editResource(this.getAttribute("data-id"));
            });
        });

        resourcesTbody.querySelectorAll(".delete-resource-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                deleteResource(this.getAttribute("data-id"));
            });
        });
    }

    async function loadAdminResources() {
        if (!resourcesTbody) return;
        try {
            var res = await apiGet("/resources?includeInactive=true");
            cachedResources = res.data || [];
            filterAdminResources();
        } catch (error) {
            resourcesTbody.innerHTML = `<tr><td colspan="6" class="text-center text-error">${error.message}</td></tr>`;
        }
    }

    function filterAdminResources() {
        var query = resourceSearchInput ? resourceSearchInput.value.toLowerCase().trim() : "";
        var filtered = cachedResources.filter(function (res) {
            return res.name.toLowerCase().includes(query) ||
                res.category.toLowerCase().includes(query) ||
                res.location.toLowerCase().includes(query) ||
                res.status.toLowerCase().includes(query);
        });
        renderAdminResources(filtered);
    }

    async function editResource(id) {
        var resItem = cachedResources.find(function (r) { return r._id === id; });
        if (!resItem) return;

        var newName = prompt("Edit Resource Name:", resItem.name);
        if (newName === null) return;
        if (!newName.trim()) { alert("Name cannot be empty."); return; }

        var newCapacity = prompt("Edit Capacity (people):", resItem.capacity);
        if (newCapacity === null) return;

        var newLocation = prompt("Edit Location:", resItem.location);
        if (newLocation === null) return;

        var newStatus = prompt("Edit Status (active / maintenance / inactive):", resItem.status);
        if (newStatus === null) return;

        try {
            await apiPut("/resources/" + id, {
                name: newName.trim(),
                capacity: parseInt(newCapacity, 10) || resItem.capacity,
                location: newLocation.trim() || resItem.location,
                status: newStatus.trim().toLowerCase()
            });
            alert("Resource updated successfully!");
            loadAdminResources();
        } catch (error) {
            alert(error.message || "Failed to update resource");
        }
    }

    async function deleteResource(id) {
        var resItem = cachedResources.find(function (r) { return r._id === id; });
        if (!resItem) return;

        if (confirm("Are you sure you want to delete '" + resItem.name + "'?")) {
            try {
                await apiDelete("/resources/" + id);
                alert("Resource deleted successfully!");
                loadAdminResources();
            } catch (error) {
                alert(error.message || "Failed to delete resource");
            }
        }
    }

    if (addResourceBtn) {
        addResourceBtn.addEventListener("click", async function () {
            var name = prompt("Enter Resource Name (e.g. Innovation Hub Lab):");
            if (!name || !name.trim()) return;

            var category = prompt("Enter Category (Laboratory, Seminar Hall, Study Cabin, Conference Room, Classroom):", "Laboratory");
            if (!category || !category.trim()) return;

            var capacity = prompt("Enter Capacity (e.g. 30):", "30");
            if (!capacity) return;

            var location = prompt("Enter Location (e.g. Block C, 1st Floor):", "Block C, 1st Floor");
            if (!location || !location.trim()) return;

            var facilities = prompt("Enter Facilities (comma-separated):", "Projector, Wi-Fi");
            if (facilities === null) return;

            try {
                await apiPost("/resources", {
                    name: name.trim(),
                    category: category.trim(),
                    capacity: parseInt(capacity, 10) || 30,
                    location: location.trim(),
                    facilities: facilities.trim()
                });
                alert("New resource '" + name.trim() + "' added successfully!");
                loadAdminResources();
            } catch (error) {
                alert(error.message || "Failed to add resource");
            }
        });
    }

    if (resourcesTbody) {
        loadAdminResources();
        if (resourceSearchInput) {
            resourceSearchInput.addEventListener("input", filterAdminResources);
        }
    }

    // ADMIN USERS MANAGEMENT
    var usersTbody = document.querySelector("#admin-users-table tbody");
    var userSearchInput = document.getElementById("admin-user-search");
    var addUserBtn = document.getElementById("add-user-btn");
    var cachedUsers = [];

    function renderAdminUsers(data) {
        if (!usersTbody) return;
        usersTbody.innerHTML = "";

        if (!data || data.length === 0) {
            usersTbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 20px; color: #64748b;">No users found matching your search.</td></tr>`;
            return;
        }

        for (var i = 0; i < data.length; i++) {
            var user = data[i];
            var roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);
            var badgeClass = "badge-primary";
            if (user.role === "faculty") badgeClass = "badge-success";
            if (user.role === "admin") badgeClass = "badge-warning";
            var shortId = "#" + user._id.slice(-6).toUpperCase();

            var tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${shortId}</td>
                <td><strong>${user.name}</strong>${user.status === "inactive" ? ' <span class="badge badge-danger">Inactive</span>' : ""}</td>
                <td>${user.email}</td>
                <td><span class="badge ${badgeClass}">${roleLabel}</span></td>
                <td>${user.department || "-"}</td>
                <td>
                    <button class="btn btn-secondary btn-sm edit-user-btn" data-id="${user._id}" style="padding: 5px 10px; font-size: 0.8rem; margin-right: 5px;">
                        <i class="fa-solid fa-pen-to-square"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm delete-user-btn" data-id="${user._id}" style="padding: 5px 10px; font-size: 0.8rem;">
                        <i class="fa-solid fa-user-slash"></i> Remove
                    </button>
                </td>
            `;
            usersTbody.appendChild(tr);
        }

        usersTbody.querySelectorAll(".edit-user-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                editUser(this.getAttribute("data-id"));
            });
        });

        usersTbody.querySelectorAll(".delete-user-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                deleteUser(this.getAttribute("data-id"));
            });
        });
    }

    async function loadAdminUsers() {
        if (!usersTbody) return;
        try {
            var res = await apiGet("/users");
            cachedUsers = res.data || [];
            filterAdminUsers();
        } catch (error) {
            usersTbody.innerHTML = `<tr><td colspan="6" class="text-center text-error">${error.message}</td></tr>`;
        }
    }

    function filterAdminUsers() {
        var query = userSearchInput ? userSearchInput.value.toLowerCase().trim() : "";
        var filtered = cachedUsers.filter(function (u) {
            return u.name.toLowerCase().includes(query) ||
                u.email.toLowerCase().includes(query) ||
                u.role.toLowerCase().includes(query) ||
                (u.department && u.department.toLowerCase().includes(query));
        });
        renderAdminUsers(filtered);
    }

    async function editUser(id) {
        var u = cachedUsers.find(function (user) { return user._id === id; });
        if (!u) return;

        var newName = prompt("Edit User Name:", u.name);
        if (newName === null) return;
        if (!newName.trim()) { alert("Name cannot be empty."); return; }

        var newRole = prompt("Edit Role (student / faculty / admin):", u.role);
        if (newRole === null) return;

        var newDept = prompt("Edit Department (e.g. CSE, ECE, ME):", u.department || "");
        if (newDept === null) return;

        var newStatus = prompt("Edit Status (active / inactive):", u.status || "active");
        if (newStatus === null) return;

        try {
            await apiPut("/users/" + id, {
                name: newName.trim(),
                role: newRole.trim().toLowerCase(),
                department: newDept.trim(),
                status: newStatus.trim().toLowerCase()
            });
            alert("User updated successfully!");
            loadAdminUsers();
        } catch (error) {
            alert(error.message || "Failed to update user");
        }
    }

    async function deleteUser(id) {
        var u = cachedUsers.find(function (user) { return user._id === id; });
        if (!u) return;

        if (confirm("Are you sure you want to remove user '" + u.name + "'?")) {
            try {
                await apiDelete("/users/" + id);
                alert("User removed successfully!");
                loadAdminUsers();
            } catch (error) {
                alert(error.message || "Failed to delete user");
            }
        }
    }

    if (addUserBtn) {
        addUserBtn.addEventListener("click", async function () {
            var name = prompt("Enter Full Name:");
            if (!name || !name.trim()) return;

            var email = prompt("Enter Email (e.g. user@campus.edu):");
            if (!email || !email.trim()) return;

            var password = prompt("Enter Initial Password (min 6 chars):", "Password@123");
            if (!password || password.length < 6) {
                alert("Password must be at least 6 characters.");
                return;
            }

            var role = prompt("Enter Role (student / faculty / admin):", "student");
            if (!role || !role.trim()) return;

            var dept = prompt("Enter Department (e.g. CSE):", "CSE");

            try {
                await apiPost("/users", {
                    name: name.trim(),
                    email: email.trim(),
                    password: password,
                    role: role.trim().toLowerCase(),
                    department: dept ? dept.trim() : ""
                });
                alert("New user '" + name.trim() + "' added successfully!");
                loadAdminUsers();
            } catch (error) {
                alert(error.message || "Failed to create user");
            }
        });
    }

    if (usersTbody) {
        loadAdminUsers();
        if (userSearchInput) {
            userSearchInput.addEventListener("input", filterAdminUsers);
        }
    }
});
