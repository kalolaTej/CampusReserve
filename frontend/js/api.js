// use port 8000 for live server, else same-origin /api
var isLocalhost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
var API_BASE_URL = (isLocalhost && window.location.port !== "8000")
    ? "http://localhost:8000/api"
    : "/api";

function getAuthToken() {
    return localStorage.getItem("cr_access_token") || "";
}

function getStoredUser() {
    var data = localStorage.getItem("cr_user");
    if (!data) return null;
    try {
        return JSON.parse(data);
    } catch (error) {
        return null;
    }
}

function setAuthSession(data) {
    if (!data) return;
    if (data.accessToken) {
        localStorage.setItem("cr_access_token", data.accessToken);
    }
    if (data.refreshToken) {
        localStorage.setItem("cr_refresh_token", data.refreshToken);
    }
    if (data.user) {
        localStorage.setItem("cr_user", JSON.stringify(data.user));
        localStorage.setItem("cr_user_name", data.user.name || "");
        localStorage.setItem("cr_user_role", data.user.role || "student");
        localStorage.setItem("cr_is_logged_in", "true");
    }
}

function clearAuthSession() {
    localStorage.removeItem("cr_access_token");
    localStorage.removeItem("cr_refresh_token");
    localStorage.removeItem("cr_user");
    localStorage.removeItem("cr_user_name");
    localStorage.removeItem("cr_user_role");
    localStorage.removeItem("cr_is_logged_in");
}

function getLoginPageUrl() {
    var path = window.location.pathname;
    if (path.indexOf("/pages/admin/") !== -1) return "../login.html";
    if (path.indexOf("/pages/") !== -1) return "login.html";
    return "pages/login.html";
}

async function sendRequest(endpoint, method, bodyData) {
    var headers = {
        "Content-Type": "application/json"
    };

    var token = getAuthToken();
    if (token) {
        headers["Authorization"] = "Bearer " + token;
    }

    var options = {
        method: method,
        headers: headers,
        credentials: "include"
    };

    if (bodyData && method !== "GET") {
        options.body = JSON.stringify(bodyData);
    }

    var response = await fetch(API_BASE_URL + endpoint, options);

    if (response.status === 401 && endpoint.indexOf("/auth/login") === -1) {
        clearAuthSession();
        var path = window.location.pathname;
        var isPublicPage = path.endsWith("login.html") || path.endsWith("register.html") || path.endsWith("index.html") || path === "/";
        if (!isPublicPage) {
            window.location.href = getLoginPageUrl();
        }
        throw new Error("Session expired. Please login again.");
    }

    var jsonData = null;
    try {
        jsonData = await response.json();
    } catch (e) {
        jsonData = null;
    }

    if (!response.ok) {
        var msg = (jsonData && jsonData.message) ? jsonData.message : "Something went wrong";
        throw new Error(msg);
    }

    return jsonData;
}

function apiGet(endpoint) {
    return sendRequest(endpoint, "GET");
}

function apiPost(endpoint, bodyData) {
    return sendRequest(endpoint, "POST", bodyData || {});
}

function apiPut(endpoint, bodyData) {
    return sendRequest(endpoint, "PUT", bodyData || {});
}

function apiDelete(endpoint) {
    return sendRequest(endpoint, "DELETE");
}
