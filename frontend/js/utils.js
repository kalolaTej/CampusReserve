document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("menu-toggle");
    var sidebar = document.getElementById("sidebar");
    if (btn && sidebar) {
        var overlay = document.createElement("div");
        overlay.id = "sidebar-overlay";
        overlay.style.display = "none";
        overlay.style.position = "fixed";
        overlay.style.top = "0";
        overlay.style.left = "0";
        overlay.style.width = "100%";
        overlay.style.height = "100%";
        overlay.style.background = "rgba(0,0,0,0.4)";
        overlay.style.zIndex = "98";
        document.body.appendChild(overlay);

        btn.addEventListener("click", function () {
            var isMobile = window.innerWidth <= 768;

            if (isMobile) {
                if (sidebar.style.left === "0px") {
                    sidebar.style.left = "-250px";
                    overlay.style.display = "none";
                } else {
                    sidebar.style.left = "0px";
                    overlay.style.display = "block";
                }
            } else {
                var mainContent = document.querySelector(".main-content");
                if (sidebar.style.left === "-250px") {
                    sidebar.style.left = "0px";
                    if (mainContent) mainContent.style.marginLeft = "250px";
                } else {
                    sidebar.style.left = "-250px";
                    if (mainContent) mainContent.style.marginLeft = "0px";
                }
            }
        });

        overlay.addEventListener("click", function () {
            sidebar.style.left = "-250px";
            overlay.style.display = "none";
        });
    }

    var logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (e) {
            e.preventDefault();
            if (typeof logoutUser === "function") {
                logoutUser();
            }
        });
    }

    var navSearch = document.querySelector(".top-navbar .search-bar input");
    if (navSearch && !navSearch.id) {
        navSearch.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                var text = navSearch.value.trim();
                var prefix = window.location.pathname.indexOf("/pages/admin/") !== -1 ? "../" : "";
                window.location.href = prefix + "rooms.html" + (text ? "?search=" + encodeURIComponent(text) : "");
            }
        });
    }

    var profileForm = document.getElementById("profile-form");
    if (profileForm) {
        loadUserProfileForm();
        profileForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            var nameInp = document.getElementById("profile-name");
            var deptInp = document.getElementById("profile-dept");
            var phoneInp = document.getElementById("profile-phone");

            try {
                var res = await apiPut("/users/profile", {
                    name: nameInp ? nameInp.value.trim() : "",
                    department: deptInp ? deptInp.value.trim() : "",
                    phone: phoneInp ? phoneInp.value.trim() : ""
                });
                if (res && res.data) {
                    setAuthSession({ user: res.data });
                    updateUserDisplay();
                }
                alert("Profile updated successfully!");
            } catch (error) {
                alert(error.message || "Failed to update profile");
            }
        });
    }

    setupSettingsPage();
    setupNotificationBell();
    updateUserDisplay();
});

async function loadUserProfileForm() {
    if (!getAuthToken()) return;
    try {
        var res = await apiGet("/users/profile");
        if (res && res.data) {
            setAuthSession({ user: res.data });
            updateUserDisplay();

            var nameInp = document.getElementById("profile-name");
            var emailInp = document.getElementById("profile-email");
            var deptInp = document.getElementById("profile-dept");
            var phoneInp = document.getElementById("profile-phone");

            if (nameInp) nameInp.value = res.data.name || "";
            if (emailInp) {
                emailInp.value = res.data.email || "";
                emailInp.readOnly = true;
            }
            if (deptInp) deptInp.value = res.data.department || "";
            if (phoneInp) phoneInp.value = res.data.phone || "";
        }
    } catch (error) {
    }
}

async function setupSettingsPage() {
    if (window.location.pathname.indexOf("settings.html") === -1) return;

    var user = getUser();
    var emailCheckbox = document.getElementById("pref-email-notifications");
    var smsCheckbox = document.getElementById("pref-sms-alerts");

    if (user && user.notificationPreferences) {
        if (emailCheckbox) emailCheckbox.checked = Boolean(user.notificationPreferences.emailNotifications);
        if (smsCheckbox) smsCheckbox.checked = Boolean(user.notificationPreferences.smsAlerts);
    }

    async function savePreferences() {
        try {
            var res = await apiPut("/users/profile", {
                notificationPreferences: {
                    emailNotifications: emailCheckbox ? emailCheckbox.checked : true,
                    smsAlerts: smsCheckbox ? smsCheckbox.checked : false
                }
            });
            if (res && res.data) {
                setAuthSession({ user: res.data });
            }
        } catch (error) {
            alert(error.message || "Failed to save notification preferences");
        }
    }

    if (emailCheckbox) emailCheckbox.addEventListener("change", savePreferences);
    if (smsCheckbox) smsCheckbox.addEventListener("change", savePreferences);

    var passwordForm = document.getElementById("password-form");
    if (passwordForm) {
        passwordForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            var currentPassword = document.getElementById("current-password").value;
            var newPassword = document.getElementById("new-password").value;
            var confirmNewPassword = document.getElementById("confirm-new-password").value;

            if (!currentPassword || !newPassword) {
                alert("Please fill in your current and new password.");
                return;
            }
            if (newPassword !== confirmNewPassword) {
                alert("New passwords do not match!");
                return;
            }
            if (newPassword.length < 6) {
                alert("New password must be at least 6 characters.");
                return;
            }

            try {
                await apiPut("/auth/change-password", {
                    currentPassword: currentPassword,
                    newPassword: newPassword
                });
                passwordForm.reset();
                alert("Password updated successfully!");
            } catch (error) {
                alert(error.message || "Failed to update password");
            }
        });
    }

    var deleteBtn = document.getElementById("delete-account-btn");
    if (deleteBtn) {
        deleteBtn.addEventListener("click", async function () {
            if (!confirm("Are you sure you want to permanently delete your account?")) return;
            try {
                await apiDelete("/users/profile");
                clearAuthSession();
                alert("Account deleted successfully.");
                window.location.href = "login.html";
            } catch (error) {
                alert(error.message || "Failed to delete account");
            }
        });
    }

    // admin settings card
    var adminSettingsCard = document.getElementById("admin-system-settings-card");
    if (adminSettingsCard && user && user.role === "admin") {
        adminSettingsCard.style.display = "block";
        try {
            var res = await apiGet("/settings");
            var s = res.data;
            if (s) {
                document.getElementById("setting-college-name").value = s.collegeName || "";
                document.getElementById("setting-max-advance").value = s.bookingRules.maxAdvanceDays;
                document.getElementById("setting-min-duration").value = s.bookingRules.minDurationMinutes;
                document.getElementById("setting-max-duration").value = s.bookingRules.maxDurationMinutes;
                document.getElementById("setting-open-time").value = s.operatingHours.startTime;
                document.getElementById("setting-close-time").value = s.operatingHours.endTime;
                document.getElementById("setting-require-approval").checked = s.bookingRules.requireApproval;
            }
        } catch (error) {
        }

        var adminForm = document.getElementById("admin-settings-form");
        if (adminForm) {
            adminForm.addEventListener("submit", async function (e) {
                e.preventDefault();
                try {
                    await apiPut("/settings", {
                        collegeName: document.getElementById("setting-college-name").value.trim(),
                        bookingRules: {
                            maxAdvanceDays: Number(document.getElementById("setting-max-advance").value),
                            minDurationMinutes: Number(document.getElementById("setting-min-duration").value),
                            maxDurationMinutes: Number(document.getElementById("setting-max-duration").value),
                            requireApproval: document.getElementById("setting-require-approval").checked
                        },
                        operatingHours: {
                            startTime: document.getElementById("setting-open-time").value,
                            endTime: document.getElementById("setting-close-time").value
                        }
                    });
                    alert("System booking settings updated successfully!");
                } catch (error) {
                    alert(error.message || "Failed to update system settings");
                }
            });
        }
    }
}

async function setupNotificationBell() {
    var bell = document.querySelector(".notification-bell");
    if (!bell || !getAuthToken()) return;

    var badge = bell.querySelector(".badge");
    var dropdown = document.createElement("div");
    dropdown.id = "notification-dropdown";
    dropdown.style.display = "none";
    dropdown.style.position = "absolute";
    dropdown.style.right = "0";
    dropdown.style.top = "38px";
    dropdown.style.width = "320px";
    dropdown.style.maxHeight = "360px";
    dropdown.style.overflowY = "auto";
    dropdown.style.background = "#ffffff";
    dropdown.style.border = "1px solid #E2E8F0";
    dropdown.style.borderRadius = "10px";
    dropdown.style.boxShadow = "0 10px 25px rgba(0,0,0,0.1)";
    dropdown.style.zIndex = "999";
    dropdown.style.padding = "12px";
    bell.appendChild(dropdown);

    async function loadNotifications() {
        try {
            var res = await apiGet("/notifications");
            var data = res.data || {};
            var list = data.notifications || [];
            var unreadCount = data.unreadCount || 0;

            if (badge) {
                badge.textContent = unreadCount;
            }

            if (list.length === 0) {
                dropdown.innerHTML = '<div style="font-size:0.85rem; color:#64748b; text-align:center; padding:15px;">No notifications yet.</div>';
                return;
            }

            var html = '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid #E2E8F0;">';
            html += '<strong style="font-size:0.9rem; color:#0F172A;">Notifications</strong>';
            html += '<button id="mark-all-read-btn" type="button" style="background:none; border:none; color:#2563EB; font-size:0.75rem; cursor:pointer;">Mark all read</button>';
            html += '</div>';

            for (var i = 0; i < list.length; i++) {
                var item = list[i];
                var bgColor = item.isRead ? "#ffffff" : "#eff6ff";
                html += '<div class="notif-item" data-id="' + item._id + '" style="padding:8px; border-radius:6px; margin-bottom:6px; background:' + bgColor + '; cursor:pointer; border:1px solid #f1f5f9;">';
                html += '<div style="font-size:0.82rem; font-weight:600; color:#0F172A;">' + item.title + '</div>';
                html += '<div style="font-size:0.78rem; color:#475569; margin-top:2px;">' + item.message + '</div>';
                html += '</div>';
            }

            dropdown.innerHTML = html;

            var markAllBtn = document.getElementById("mark-all-read-btn");
            if (markAllBtn) {
                markAllBtn.addEventListener("click", async function (e) {
                    e.stopPropagation();
                    await apiPut("/notifications/read-all", {});
                    loadNotifications();
                });
            }

            var items = dropdown.querySelectorAll(".notif-item");
            for (var j = 0; j < items.length; j++) {
                items[j].addEventListener("click", async function (e) {
                    e.stopPropagation();
                    var id = this.getAttribute("data-id");
                    await apiPut("/notifications/" + id + "/read", {});
                    loadNotifications();
                });
            }
        } catch (error) {
        }
    }

    bell.addEventListener("click", function (e) {
        e.stopPropagation();
        if (dropdown.style.display === "none") {
            dropdown.style.display = "block";
            loadNotifications();
        } else {
            dropdown.style.display = "none";
        }
    });

    document.addEventListener("click", function () {
        dropdown.style.display = "none";
    });

    loadNotifications();
}

function updateUserDisplay() {
    var user = getUser();
    if (!user || !user.name) return;

    var displayName = user.name;
    var userRole = user.role || "student";
    var userDept = user.department || "";
    var formattedRole = userRole.charAt(0).toUpperCase() + userRole.slice(1);

    var userProfileEl = document.querySelector(".user-profile");
    if (userProfileEl) {
        var spanEl = userProfileEl.querySelector("span");
        if (spanEl) {
            spanEl.textContent = displayName + " (" + formattedRole + ")";
        }
        var imgEl = userProfileEl.querySelector("img");
        if (imgEl) {
            imgEl.src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(displayName) + "&background=2563EB&color=fff";
            imgEl.alt = displayName;
        }
    }

    var welcomeHeading = document.querySelector(".page-content h2.mb-3");
    if (welcomeHeading && welcomeHeading.textContent.indexOf("Welcome") !== -1) {
        welcomeHeading.textContent = "Welcome, " + displayName + "!";
    }

    var profileCard = document.querySelector(".card.text-center");
    if (profileCard && profileCard.querySelector("h2")) {
        var pHeading = profileCard.querySelector("h2");
        if (pHeading) pHeading.textContent = displayName;
        var pSub = profileCard.querySelector("p");
        if (pSub) pSub.textContent = (userDept ? userDept + " - " : "") + formattedRole;
        var pBadge = profileCard.querySelector(".badge");
        if (pBadge) pBadge.textContent = formattedRole + " Account";
        var pImg = profileCard.querySelector("img");
        if (pImg) pImg.src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(displayName) + "&background=2563EB&color=fff&size=128";
    }

    var dashLinks = document.querySelectorAll('.sidebar-menu a[href="dashboard.html"]');
    var targetDash = "dashboard.html";
    if (userRole === "admin") {
        targetDash = "dashboard-admin.html";
    } else if (userRole === "faculty") {
        targetDash = "dashboard-faculty.html";
    }
    for (var i = 0; i < dashLinks.length; i++) {
        dashLinks[i].setAttribute("href", targetDash);
    }
}
