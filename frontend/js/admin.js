document.addEventListener("DOMContentLoaded", function(){
    // ADMIN RESOURCES MANAGEMENT
    var resourcesTbody=document.querySelector("#admin-resources-table tbody");
    var resourceSearchInput=document.getElementById("admin-resource-search");
    var addResourceBtn=document.getElementById("add-resource-btn");

    function renderAdminResources(data){
        if (!resourcesTbody) return;
        resourcesTbody.innerHTML = "";

        if (data.length===0){
            resourcesTbody.innerHTML = `
            <tr>
            <td colspan="6" class="text-center" style="padding: 20px; color: #64748b;">No resources found matching your search.
            </td>
            </tr>`;
            return;
        }

        for (var i=0;i<data.length;i++) {
            var resource=data[i];
            var badgeClass=resource.status === "Booked" ? "badge-warning" : "badge-success";

            var tr=document.createElement("tr");
            tr.innerHTML=`
                <td>#${resource.id}</td>
                <td><strong>${resource.name}</strong></td>
                <td>${resource.category}</td>
                <td>${resource.capacity} people</td>
                <td><span class="badge ${badgeClass}">${resource.status}</span></td>
                <td>
                    <button class="btn btn-secondary btn-sm edit-resource-btn" data-id="${resource.id}" style="padding: 5px 10px; font-size: 0.8rem; margin-right: 5px;">
                        <i class="fa-solid fa-pen-to-square"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm delete-resource-btn" data-id="${resource.id}" style="padding: 5px 10px; font-size: 0.8rem;">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>
                </td>
            `;
            resourcesTbody.appendChild(tr);
        }
        
        var editBtns=resourcesTbody.querySelectorAll(".edit-resource-btn");
        editBtns.forEach(function(btn){
            btn.addEventListener("click", function(){
                var id=parseInt(this.getAttribute("data-id"));
                editResource(id);
            });
        });

        var deleteBtns=resourcesTbody.querySelectorAll(".delete-resource-btn");
        deleteBtns.forEach(function(btn){
            btn.addEventListener("click", function(){
                var id=parseInt(this.getAttribute("data-id"));
                deleteResource(id);
            });
        });
    }

    function filterAdminResources(){
        if (typeof resourcesData==='undefined') return;
        var query=resourceSearchInput ? resourceSearchInput.value.toLowerCase().trim() : "";
        var filtered=resourcesData.filter(function(res){
            return res.name.toLowerCase().includes(query) ||
                   res.category.toLowerCase().includes(query) ||
                   res.location.toLowerCase().includes(query) ||
                   res.status.toLowerCase().includes(query);
        });
        renderAdminResources(filtered);
    }

    function editResource(id){
        var res=resourcesData.find(r => r.id === id);
        if (!res) return;
        var newName=prompt("Edit Resource Name:", res.name);
        if (newName===null) return;
        if (newName.trim() === "") { alert("Name cannot be empty."); return; }

        var newCapacity = prompt("Edit Capacity (people):", res.capacity);
        if (newCapacity === null) return;

        var newStatus = prompt("Edit Status (Available / Booked):", res.status);
        if (newStatus === null) return;

        res.name = newName.trim();
        res.capacity = parseInt(newCapacity) || res.capacity;
        if (newStatus.trim() === "Available" || newStatus.trim() === "Booked") {
            res.status = newStatus.trim();
        }

        saveResources(resourcesData);
        alert("Resource updated successfully!");
        filterAdminResources();
    }

    function deleteResource(id){
        var resIndex = resourcesData.findIndex(r => r.id === id);
        if (resIndex === -1) return;

        if (confirm("Are you sure you want to delete '" + resourcesData[resIndex].name + "'?")) {
            resourcesData.splice(resIndex,1);
            saveResources(resourcesData);

            alert("Resource deleted successfully!");
            filterAdminResources();
        }
    }

    if (addResourceBtn){
        addResourceBtn.addEventListener("click", function() {
            var name = prompt("Enter Resource Name (e.g. Innovation Hub Lab):");
            if (!name || !name.trim()) return;

            var category = prompt("Enter Category (Laboratory, Seminar Hall, Study Cabin, Conference Room):", "Laboratory");
            if (!category || !category.trim()) return;

            var capacity = prompt("Enter Capacity (e.g. 30):", "30");
            if (!capacity) return;

            var location = prompt("Enter Location (e.g. Block C, 1st Floor):", "Block C, 1st Floor");
            if (!location) return;

            var newResource = {
                id: resourcesData.length > 0 ? Math.max(...resourcesData.map(r => r.id)) + 1 : 1,
                name: name.trim(),
                category: category.trim(),
                capacity: parseInt(capacity) || 30,
                location: location.trim(),
                facilities: "Projector, Wi-Fi",
                status: "Available",
                image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80"
            };

            resourcesData.push(newResource);
            saveResources(resourcesData);
            alert("New resource '" + newResource.name + "' added successfully!");
            filterAdminResources();
        });
    }

    if (resourcesTbody && typeof resourcesData !== 'undefined') {
        renderAdminResources(resourcesData);
        if (resourceSearchInput) {
            resourceSearchInput.addEventListener("input", filterAdminResources);
        }
    }

    // ADMIN USERS MANAGEMENT
    var usersTbody=document.querySelector("#admin-users-table tbody");
    var userSearchInput=document.getElementById("admin-user-search");
    var addUserBtn=document.getElementById("add-user-btn");

    function renderAdminUsers(data) {
        if (!usersTbody) return;
        usersTbody.innerHTML = "";

        if (data.length === 0) {
            usersTbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 20px; color: #64748b;">No users found matching your search.</td></tr>`;
            return;
        }

        for (var i = 0; i < data.length; i++) {
            var user = data[i];
            var badgeClass = "badge-primary";
            if (user.role === "Faculty") badgeClass = "badge-success";
            if (user.role === "Admin") badgeClass = "badge-warning";

            var tr = document.createElement("tr");
            tr.innerHTML = `
                <td>#${user.id}</td>
                <td><strong>${user.name}</strong></td>
                <td>${user.email}</td>
                <td><span class="badge ${badgeClass}">${user.role}</span></td>
                <td>${user.department || '-'}</td>
                <td>
                    <button class="btn btn-secondary btn-sm edit-user-btn" data-id="${user.id}" style="padding: 5px 10px; font-size: 0.8rem; margin-right: 5px;">
                        <i class="fa-solid fa-pen-to-square"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm delete-user-btn" data-id="${user.id}" style="padding: 5px 10px; font-size: 0.8rem;">
                        <i class="fa-solid fa-user-slash"></i> Remove
                    </button>
                </td>
            `;
            usersTbody.appendChild(tr);
        }

        // Attach event listeners to Edit and Delete/Remove buttons
        var editUserBtns = usersTbody.querySelectorAll(".edit-user-btn");
        editUserBtns.forEach(function(btn) {
            btn.addEventListener("click", function() {
                var id = parseInt(this.getAttribute("data-id"));
                editUser(id);
            });
        });

        var deleteUserBtns = usersTbody.querySelectorAll(".delete-user-btn");
        deleteUserBtns.forEach(function(btn) {
            btn.addEventListener("click", function() {
                var id = parseInt(this.getAttribute("data-id"));
                deleteUser(id);
            });
        });
    }

    function filterAdminUsers() {
        if (typeof usersData === 'undefined') return;
        var query = userSearchInput ? userSearchInput.value.toLowerCase().trim() : "";
        var filtered = usersData.filter(function(u) {
            return u.name.toLowerCase().includes(query) ||
                   u.email.toLowerCase().includes(query) ||
                   u.role.toLowerCase().includes(query) ||
                   (u.department && u.department.toLowerCase().includes(query));
        });
        renderAdminUsers(filtered);
    }

    function editUser(id) {
        var u = usersData.find(user => user.id === id);
        if (!u) return;

        var newName = prompt("Edit User Name:", u.name);
        if (newName === null) return;
        if (!newName.trim()) { alert("Name cannot be empty."); return; }

        var newRole = prompt("Edit Role (Student / Faculty / Admin):", u.role);
        if (newRole === null) return;

        var newDept = prompt("Edit Department (e.g. CSE, ECE, ME):", u.department || "");
        if (newDept === null) return;

        u.name = newName.trim();
        if (["Student", "Faculty", "Admin"].includes(newRole.trim())) {
            u.role = newRole.trim();
        }
        u.department = newDept.trim();

        // Persist to LocalStorage
        saveUsers(usersData);

        alert("User updated successfully!");
        filterAdminUsers();
    }

    function deleteUser(id) {
        var uIndex = usersData.findIndex(u => u.id === id);
        if (uIndex === -1) return;

        if (confirm("Are you sure you want to remove user '" + usersData[uIndex].name + "'?")) {
            usersData.splice(uIndex, 1);

            saveUsers(usersData);

            alert("User removed successfully!");
            filterAdminUsers();
        }
    }

    if (addUserBtn) {
        addUserBtn.addEventListener("click", function() {
            var name = prompt("Enter Full Name:");
            if (!name || !name.trim()) return;

            var email = prompt("Enter Email (e.g. user@campus.edu):");
            if (!email || !email.trim()) return;

            var role = prompt("Enter Role (Student / Faculty / Admin):", "Student");
            if (!role || !role.trim()) return;

            var dept = prompt("Enter Department (e.g. CSE):", "CSE");

            var newUser = {
                id: usersData.length > 0 ? Math.max(...usersData.map(u => u.id)) + 1 : 1,
                name: name.trim(),
                email: email.trim(),
                role: role.trim(),
                department: dept ? dept.trim() : "CSE"
            };

            usersData.push(newUser);

            saveUsers(usersData);

            alert("New user '" + newUser.name + "' added successfully!");
            filterAdminUsers();
        });
    }

    if (usersTbody && typeof usersData !== 'undefined') {
        renderAdminUsers(usersData);
        if (userSearchInput) {
            userSearchInput.addEventListener("input", filterAdminUsers);
        }
    }
});