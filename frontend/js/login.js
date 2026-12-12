
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const errorMessage = document.getElementById("errorMessage");

    errorMessage.textContent = "";

    try {
        const result = await apiRequest(
            "/auth/login",
            "POST",
            { email, password }
        );

        Auth.setToken(result.token);

        sessionStorage.removeItem("clubId");
        sessionStorage.removeItem("role");

        window.location.href = "clubs.html";

    } catch (error) {
        errorMessage.textContent = error.message;
    }
});
