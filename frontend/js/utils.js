document.addEventListener("DOMContentLoaded",function(){
    var btn=document.getElementById("menu-toggle");
    var sidebar=document.getElementById("sidebar");
    if (!btn || !sidebar) return;

    var overlay=document.createElement("div");
    overlay.id="sidebar-overlay";
    overlay.style.display="none";
    overlay.style.position="fixed";
    overlay.style.top="0";
    overlay.style.left="0";
    overlay.style.width="100%";
    overlay.style.height="100%";
    overlay.style.background="rgba(0,0,0,0.4)";
    overlay.style.zIndex="98";
    document.body.appendChild(overlay);

    btn.addEventListener("click", function(){
        var isMobile=window.innerWidth<=768;

        if (isMobile){
            if (sidebar.style.left==="0px"){
                sidebar.style.left="-250px";
                overlay.style.display="none";
            } 
            else{
                sidebar.style.left="0px";
                overlay.style.display="block";
            }
        } 
        else{
            var mainContent=document.querySelector(".main-content");
            if(sidebar.style.left==="-250px"){
                sidebar.style.left="0px";
                if(mainContent) mainContent.style.marginLeft="250px";
            } 
            else{
                sidebar.style.left="-250px";
                if(mainContent) mainContent.style.marginLeft="0px";
            }
        }
    });

    overlay.addEventListener("click", function(){
        sidebar.style.left = "-250px";
        overlay.style.display = "none";
    });

    var logoutBtn=document.getElementById("logout-btn");
    if(logoutBtn){
        logoutBtn.addEventListener("click", function(e){
            e.preventDefault();
            if (typeof logoutUser === "function") {
                logoutUser();
            } else {
                localStorage.removeItem("cr_user_name");
                localStorage.removeItem("cr_user_role");
                localStorage.removeItem("cr_is_logged_in");
                window.location.href = "login.html";
            }
        });
    }

    var profileForm = document.getElementById("profile-form");
    if (profileForm) {
        profileForm.addEventListener("submit", function(e){
            e.preventDefault();
            var nameInp = document.getElementById("profile-name");
            var emailInp = document.getElementById("profile-email");
            var deptInp = document.getElementById("profile-dept");
            var phoneInp = document.getElementById("profile-phone");

            if (nameInp && nameInp.value.trim()) {
                localStorage.setItem("cr_user_name", nameInp.value.trim());
            }
            if (emailInp && emailInp.value.trim()) {
                localStorage.setItem("cr_email", emailInp.value.trim());
            }
            if (deptInp) {
                localStorage.setItem("cr_department", deptInp.value.trim());
            }
            if (phoneInp) {
                localStorage.setItem("cr_phone", phoneInp.value.trim());
            }

            updateUserDisplay();
            alert("Profile updated successfully!");
        });
    }

    updateUserDisplay();
});

function updateUserDisplay(){
    var userName = localStorage.getItem("cr_user_name") || "Tej Kalola";
    var userRole = localStorage.getItem("cr_user_role") || "Student";
    var userDept = localStorage.getItem("cr_department") || "Computer Science";
    var userPhone = localStorage.getItem("cr_phone") || "";

    var formattedRole = userRole.charAt(0).toUpperCase() + userRole.slice(1);
    var displayName = userName;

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
    if (welcomeHeading && welcomeHeading.textContent.indexOf("Welcome,") !== -1) {
        welcomeHeading.textContent = "Welcome, " + displayName + "!";
    }

    var profileCard = document.querySelector(".card.text-center");
    if (profileCard && profileCard.querySelector("h2")) {
        var pHeading = profileCard.querySelector("h2");
        if (pHeading) pHeading.textContent = displayName;
        var pSub = profileCard.querySelector("p");
        if (pSub) pSub.textContent = userDept + " (" + formattedRole + ")";
        var pBadge = profileCard.querySelector(".badge");
        if (pBadge) pBadge.textContent = formattedRole + " Account";
        var pImg = profileCard.querySelector("img");
        if (pImg) pImg.src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(displayName) + "&background=2563EB&color=fff&size=128";
    }

    var nameInp = document.getElementById("profile-name");
    var emailInp = document.getElementById("profile-email");
    var deptInp = document.getElementById("profile-dept");
    var phoneInp = document.getElementById("profile-phone");

    if (nameInp && !nameInp.value) nameInp.value = displayName;
    var savedEmail = localStorage.getItem("cr_email");
    if (emailInp && savedEmail && !emailInp.value) emailInp.value = savedEmail;
    if (deptInp && !deptInp.value) deptInp.value = userDept;
    if (phoneInp && !phoneInp.value && userPhone) phoneInp.value = userPhone;
}
