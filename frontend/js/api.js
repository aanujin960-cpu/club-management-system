
const API_URL = "/api";

const Auth = {
    getToken() {
        return sessionStorage.getItem("token");
    },

    setToken(token) {
        sessionStorage.setItem("token", token);
    },

    getClubId() {
        return sessionStorage.getItem("clubId");
    },

    logout() {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("clubId");
        sessionStorage.removeItem("role");

        window.location.href = "login.html";
    }
};

async function apiRequest(endpoint, method = "GET", data = null) {
    const headers = {
        "Content-Type": "application/json"
    };

    const token = Auth.getToken();

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const options = {
        method,
        headers
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(
        API_URL + endpoint,
        options
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Request failed"
        );
    }

    return result;
}
