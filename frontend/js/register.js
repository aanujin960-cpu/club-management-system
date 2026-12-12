
const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const errorMessage = document.getElementById("errorMessage");

    errorMessage.textContent = "";

    if (password !== confirmPassword) {
        errorMessage.textContent = "Нууц үг таарахгүй байна.";
        return;
    }

    if (password.length < 8) {
        errorMessage.textContent =
            "Нууц үг хамгийн багадаа 8 тэмдэгттэй байна.";
        return;
    }

    try {
        await apiRequest("/auth/register", "POST", {
            name,
            email,
            password
        });

        alert("Амжилттай бүртгүүллээ!");

        window.location.href = "login.html";

    } catch (error) {
        errorMessage.textContent = error.message;
    }
});
