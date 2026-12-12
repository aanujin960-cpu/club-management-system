
// ===== Profile API =====

async function loadProfile() {
    const nameInput = document.getElementById("profileName");

    if (!nameInput) return;

    try {
        const [result, clubResult] = await Promise.all([
            apiRequest("/profile"),
            apiRequest("/profile/clubs")
        ]);

        const user = result.user;

        nameInput.value = user.name;

        document.getElementById("profileEmail").value =
            user.email;

        document.getElementById("profileDisplayName")
            .textContent = user.name;

        const club = clubResult.clubs.find(
            c => String(c.id) === Auth.getClubId()
        );

        document.getElementById("profileClub")
            .textContent = club?.name || "Клубгүй";

        document.getElementById("profileRole")
            .textContent =
                club?.role === "leader"
                    ? "Ахлагч"
                    : club?.role === "member"
                        ? "Гишүүн"
                        : "—";

        document.getElementById("profileJoined")
            .textContent = club?.joined_at
                ? new Date(club.joined_at)
                    .toLocaleDateString("mn-MN")
                : "—";

    } catch (error) {
        alert(error.message);
    }
}

// Хувийн мэдээлэл хадгалах
async function saveProfile(e) {
    e.preventDefault();

    const name =
        document.getElementById("profileName").value.trim();

    const email =
        document.getElementById("profileEmail").value.trim();

    try {
        await apiRequest(
            "/profile",
            "PUT",
            { name, email }
        );

        alert("Мэдээлэл амжилттай шинэчлэгдлээ.");

        await loadProfile();

    } catch (error) {
        alert(error.message);
    }
}

// Нууц үг солих
async function changePassword(e) {
    e.preventDefault();

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmNewPassword").value;

    if (newPassword !== confirmPassword) {
        alert("Шинэ нууц үг таарахгүй байна.");
        return;
    }

    if (newPassword.length < 8) {
        alert("Нууц үг хамгийн багадаа 8 тэмдэгттэй байна.");
        return;
    }

    try {
        await apiRequest(
            "/profile/password",
            "PUT",
            {
                currentPassword,
                newPassword
            }
        );

        e.target.reset();

        alert("Нууц үг амжилттай солигдлоо.");

        Auth.logout();

    } catch (error) {
        alert(error.message);
    }
}

onAppReady(loadProfile);
