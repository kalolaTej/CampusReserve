document.addEventListener("DOMContentLoaded", function () {
    var registerForm = document.getElementById("register-form");

    if (registerForm) {
        registerForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            var name = document.getElementById("fullname").value.trim();
            var email = document.getElementById("email").value.trim();
            var pass = document.getElementById("password").value;
            var confirmPass = document.getElementById("confirm-password").value;
            var role = document.getElementById("role").value;

            if (!name || !email) {
                alert("Please fill in all fields.");
                return;
            }
            if (pass !== confirmPass) {
                alert("Passwords do not match!");
                return;
            }
            if (pass.length < 6) {
                alert("Password must be at least 6 characters.");
                return;
            }

            try {
                await apiPost("/auth/register", {
                    name: name,
                    email: email,
                    password: pass,
                    role: role
                });

                alert("Registration successful! Please login with your credentials.");
                window.location.href = "login.html";
            } catch (error) {
                alert(error.message || "Registration failed. Please try again.");
            }
        });
    }
});
