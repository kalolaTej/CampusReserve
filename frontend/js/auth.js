function getUser() {
    var user = getStoredUser();
    var token = getAuthToken();

    return {
        _id: user ? user._id : null,
        name: (user && user.name) ? user.name : (localStorage.getItem("cr_user_name") || ""),
        email: (user && user.email) ? user.email : "",
        role: (user && user.role) ? user.role : (localStorage.getItem("cr_user_role") || ""),
        department: (user && user.department) ? user.department : "",
        phone: (user && user.phone) ? user.phone : "",
        notificationPreferences: (user && user.notificationPreferences) ? user.notificationPreferences : { emailNotifications: true, smsAlerts: false },
        isLoggedIn: Boolean(token && user)
    };
}

function redirectToDashboard(role) {
    var path = window.location.pathname;
    var prefix = "";
    if (path.indexOf("/pages/admin/") !== -1) {
        prefix = "../";
    } else if (path.indexOf("/pages/") === -1) {
        prefix = "pages/";
    }

    if (role === "admin") {
        window.location.href = prefix + "dashboard-admin.html";
    } else if (role === "faculty") {
        window.location.href = prefix + "dashboard-faculty.html";
    } else {
        window.location.href = prefix + "dashboard.html";
    }
}

async function checkAuthStatus() {
    var user = getUser();
    var path = window.location.pathname;
    var isPublic =
        path.endsWith("index.html") ||
        path.endsWith("login.html") ||
        path.endsWith("register.html") ||
        path === "/" ||
        path.endsWith("/");

    if (!isPublic && !user.isLoggedIn) {
        window.location.href = getLoginPageUrl();
        return;
    }

    if (!isPublic) {
        try {
            var res = await apiGet("/auth/me");
            if (res && res.data) {
                setAuthSession({ user: res.data });
                if (typeof updateUserDisplay === "function") {
                    updateUserDisplay();
                }

                var role = res.data.role;
                var isAdminPage =
                    path.indexOf("dashboard-admin.html") !== -1 ||
                    path.indexOf("admin-resources.html") !== -1 ||
                    path.indexOf("admin-users.html") !== -1 ||
                    path.indexOf("reports.html") !== -1;

                if (isAdminPage && role !== "admin") {
                    redirectToDashboard(role);
                    return;
                }

                if (path.indexOf("dashboard-faculty.html") !== -1 && role !== "faculty" && role !== "admin") {
                    redirectToDashboard(role);
                }
            }
        } catch (error) {
        }
    }
}

async function logoutUser() {
    try {
        if (getAuthToken()) {
            await apiPost("/auth/logout", {});
        }
    } catch (error) {
    }
    clearAuthSession();
    window.location.href = getLoginPageUrl();
}

document.addEventListener("DOMContentLoaded", function () {
    checkAuthStatus();
});
