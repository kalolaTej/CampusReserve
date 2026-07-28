document.addEventListener("DOMContentLoaded",function(){
    var loginForm = document.getElementById("login-form");
    if(loginForm){
        loginForm.addEventListener("submit", function(e){
            e.preventDefault();
            var email=document.getElementById("email").value.trim();
            var password=document.getElementById("password").value;
            var role=document.getElementById("role").value;

            if(!email || !password){
                alert("Please enter your email and password.");
                return;
            }

            var savedEmail=localStorage.getItem("cr_email");

            if (!savedEmail || email!==savedEmail) {
                alert("No account found with this email. Please register first.");
                window.location.href = "register.html";
                return;
            }

            if (!validateCredentials(email, password)) {
                alert("Incorrect password. Please try again.");
                return;
            }

            var savedRole = localStorage.getItem("cr_user_role");
            if (savedRole && role.toLowerCase() !== savedRole.toLowerCase()) {
                var formattedRole = savedRole.charAt(0).toUpperCase() + savedRole.slice(1);
                alert("Incorrect role selected! This account is registered as " + formattedRole + ".");
                return;
            }

            var existingName = localStorage.getItem("cr_user_name");
            var displayName = (existingName && existingName.indexOf("@") === -1) ? existingName : email.split('@')[0];
            displayName = displayName.charAt(0).toUpperCase() + displayName.slice(1);
            saveUser(displayName, role);
            if(role==="student"){
                window.location.href = "dashboard.html";
            } 
            else if(role==="faculty"){
                window.location.href = "dashboard-faculty.html";
            } 
            else if(role==="admin"){
                window.location.href = "dashboard-admin.html";
            }
        });
    }
});
