
function enterClub(club) {
    sessionStorage.setItem("clubId", club.id);
    sessionStorage.setItem("role", club.role);

    window.location.href =
        club.role === "leader"
            ? "leader.html"
            : "member.html";
}

function createClubCard(club, membership, application) {
    const card = document.createElement("div");

    card.className =
        "glass-card bg-slate-900 border border-slate-800 p-6 rounded-2xl";

    const title = document.createElement("h3");

    title.className = "text-xl font-bold mb-3";
    title.textContent = club.name;

    const description = document.createElement("p");

    description.className = "text-slate-400 text-sm mb-5";
    description.textContent =
        club.description || "Клубын танилцуулга байхгүй.";

    const button = document.createElement("button");

    button.className =
        "w-full bg-blue-600 rounded-xl py-3 font-semibold";

    card.append(title, description);

    if (membership) {
        const role = document.createElement("p");

        role.className = "text-amber-400 text-sm mb-4";

        role.textContent =
            membership.role === "leader"
                ? "Ахлагчийн эрх"
                : "Гишүүний эрх";

        card.appendChild(role);

        button.textContent = "Клуб руу орох";
        button.onclick = () => enterClub(membership);

    } else if (application?.status === "pending") {

        button.textContent = "Шийдвэр хүлээж байна";
        button.disabled = true;
        button.className =
            "w-full bg-amber-500/20 text-amber-400 rounded-xl py-3";

        const cancel = document.createElement("button");

        cancel.textContent = "Хүсэлт цуцлах";
        cancel.className = "text-rose-400 text-sm mt-3";

        cancel.onclick = () =>
            cancelApplication(club.id, application.id);

        card.append(button, cancel);

        return card;

    } else {
        button.textContent = "Элсэх хүсэлт илгээх";
        button.onclick = () => applyToClub(club.id);
    }

    card.appendChild(button);

    return card;
}

async function loadClubs() {
    if (!Auth.getToken()) {
        Auth.logout();
        return;
    }

    const myContainer = document.getElementById("myClubs");
    const availableContainer = document.getElementById("availableClubs");
    const errorBox = document.getElementById("clubError");

    errorBox.textContent = "";

    try {
        const [profile, all, mine] = await Promise.all([
            apiRequest("/profile"),
            apiRequest("/clubs"),
            apiRequest("/profile/clubs")
        ]);

        document.getElementById("welcomeName").textContent =
            `Сайн байна уу, ${profile.user.name}!`;

        myContainer.replaceChildren();
        availableContainer.replaceChildren();

        for (const club of all.clubs) {
            const membership = mine.clubs.find(
                c => c.id === club.id
            );

            if (membership) {
                myContainer.appendChild(
                    createClubCard(club, membership, null)
                );

            } else {
                const result = await apiRequest(
                    `/clubs/${club.id}/applications/my`
                );

                const pending = result.applications.find(
                    a => a.status === "pending"
                );

                availableContainer.appendChild(
                    createClubCard(club, null, pending)
                );
            }
        }

        if (!myContainer.children.length) {
            myContainer.textContent =
                "Та одоогоор клубт элсээгүй байна.";
        }

        if (!availableContainer.children.length) {
            availableContainer.textContent =
                "Өөр клуб байхгүй байна.";
        }

    } catch (error) {
        errorBox.textContent = error.message;
    }
}

async function applyToClub(clubId) {
    const reason = prompt(
        "Та яагаад энэ клубт элсэхийг хүсэж байна вэ?"
    );

    if (reason === null || !reason.trim()) return;

    try {
        await apiRequest(
            `/clubs/${clubId}/applications`,
            "POST",
            { reason: reason.trim() }
        );

        alert("Хүсэлт амжилттай илгээгдлээ.");

        await loadClubs();

    } catch (error) {
        alert(error.message);
    }
}

async function cancelApplication(clubId, applicationId) {
    if (!confirm("Хүсэлтээ цуцлах уу?")) return;

    try {
        await apiRequest(
            `/clubs/${clubId}/applications/${applicationId}`,
            "DELETE"
        );

        await loadClubs();

    } catch (error) {
        alert(error.message);
    }
}

document.addEventListener("DOMContentLoaded", loadClubs);
