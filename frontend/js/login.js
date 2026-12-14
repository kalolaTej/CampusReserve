document.addEventListener("DOMContentLoaded", function () {
    var loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            var email = document.getElementById("email").value.trim();
            var password = document.getElementById("password").value;
            var role = document.getElementById("role").value;

            if (!email || !password) {
                alert("Please enter your email and password.");
                return;
            }

            try {
                var response = await apiPost("/auth/login", {
                    email: email,
                    password: password,
                    role: role
                });

                setAuthSession(response.data);
                var loggedRole = response.data.user.role;

                if (loggedRole === "student") {
                    window.location.href = "dashboard.html";
                } else if (loggedRole === "faculty") {
                    window.location.href = "dashboard-faculty.html";
                } else if (loggedRole === "admin") {
                    window.location.href = "dashboard-admin.html";
                }
            } catch (error) {
                alert(error.message || "Login failed. Please try again.");
            }
        });
    }
});
