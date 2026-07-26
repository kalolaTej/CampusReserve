document.addEventListener("DOMContentLoaded", function(){
    var registerForm=document.getElementById("register-form");

    if (registerForm){
        registerForm.addEventListener("submit",function(e){
            e.preventDefault();
            var name=document.getElementById("fullname").value.trim();
            var email=document.getElementById("email").value.trim();
            var pass=document.getElementById("password").value;
            var confirmPass=document.getElementById("confirm-password").value;
            var role=document.getElementById("role").value;

            if (!name || !email){
                alert("Please fill in all fields.");
                return;
            }
            if (pass!==confirmPass){
                alert("Passwords do not match!");
                return;
            }
            if (pass.length<6){
                alert("Password must be at least 6 characters.");
                return;
            }
            saveCredentials(email,pass);
            saveUser(name,role);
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
