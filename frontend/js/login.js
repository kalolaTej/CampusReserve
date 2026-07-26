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
            saveUser(email, role);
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
