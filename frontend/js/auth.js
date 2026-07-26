function saveUser(name,role){
    localStorage.setItem("cr_user_name",name);
    localStorage.setItem("cr_user_role",role);
    localStorage.setItem("cr_is_logged_in","true");
}

function saveCredentials(email,password){
    console.log("Saving:", email, password);
    localStorage.setItem("cr_email",email);
    localStorage.setItem("cr_password",password);
}
function validateCredentials(email, password){
    var savedEmail=localStorage.getItem("cr_email");
    var savedPassword=localStorage.getItem("cr_password");
    console.log("Entered:", email, password);
    console.log("Stored :", savedEmail, savedPassword);

    return email === savedEmail && password === savedPassword;
}

function getUser(){
    return{
        name:localStorage.getItem("cr_user_name"),
        role:localStorage.getItem("cr_user_role"),
        isLoggedIn:localStorage.getItem("cr_is_logged_in")==="true"
    };
}

function checkAuthStatus(){
    var user=getUser();
    if (!user.isLoggedIn) {
        window.location.href="login.html";
    }
}
function logoutUser() {
    localStorage.removeItem("cr_user_name");
    localStorage.removeItem("cr_user_role");
    localStorage.removeItem("cr_is_logged_in");
    window.location.href="login.html";
}
document.addEventListener("DOMContentLoaded", function(){
    var logoutBtn=document.getElementById("logout-btn");
    if (logoutBtn){
        logoutBtn.addEventListener("click", function(e){
            e.preventDefault();
            logoutUser();
        });
    }
});
