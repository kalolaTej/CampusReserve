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
            window.location.href = "login.html";
        });
    }

});
