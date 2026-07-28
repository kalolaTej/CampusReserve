function saveUser(name,role){
    localStorage.setItem("cr_user_name",name);
    localStorage.setItem("cr_user_role",role);
    localStorage.setItem("cr_is_logged_in","true");
}

function saveCredentials(email,password){
    localStorage.setItem("cr_email",email);
    localStorage.setItem("cr_password",btoa(password));
}

function validateCredentials(email, password){
    var savedEmail=localStorage.getItem("cr_email");
    var savedPassword=localStorage.getItem("cr_password");
    var checkPass = savedPassword ? (savedPassword === btoa(password) || savedPassword === password) : false;
    return email === savedEmail && checkPass;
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
    var path=window.location.pathname;
    var isPublic=path.endsWith("index.html") || path.endsWith("login.html") || path.endsWith("register.html") || path === "/" || path.endsWith("/");
    if (!isPublic && !user.isLoggedIn) {
        var prefix = path.includes("/pages/") ? "" : (path.includes("/admin/") ? "../" : "pages/");
        window.location.href = prefix + "login.html";
    }
}

function logoutUser() {
    localStorage.removeItem("cr_user_name");
    localStorage.removeItem("cr_user_role");
    localStorage.removeItem("cr_is_logged_in");
    var path=window.location.pathname;
    var prefix = path.includes("/admin/") ? "../" : "";
    window.location.href=prefix + "login.html";
}

document.addEventListener("DOMContentLoaded", function(){
    checkAuthStatus();
});
