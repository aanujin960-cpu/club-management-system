
// ===== Applications API =====

function applicationPath() {
    return `/clubs/${Auth.getClubId()}/applications`;
}

async function loadApplications() {
    const table = document.getElementById("applicationsTable");

    if (!table) return;

    table.replaceChildren();

    try {
        const [result, clubResult] = await Promise.all([
            apiRequest(applicationPath()),
            apiRequest(`/clubs/${Auth.getClubId()}`)
        ]);

        const clubName = clubResult.club.name;

        if (!result.applications.length) {
            const cell = table.insertRow().insertCell();

            cell.colSpan = 5;
            cell.className = "p-4 text-slate-400";
            cell.textContent = "Одоогоор хүсэлт байхгүй.";
            return;
        }

        result.applications.forEach(application => {
            const row = document.createElement("tr");

            row.className =
                "hover:bg-slate-800/30 transition";

            const values = [
                application.name,
                clubName,
                new Date(application.created_at)
                    .toLocaleDateString("mn-MN"),
                application.reason
            ];

            values.forEach(value => {
                const cell = document.createElement("td");

                cell.className = "p-4 text-slate-300";
                cell.textContent = value;

                row.appendChild(cell);
            });

            const actions = document.createElement("td");

            actions.className = "p-4 text-center";

            if (application.status === "pending") {
                const approve = document.createElement("button");

                approve.textContent = "Зөвшөөрөх";

                approve.className =
                    "px-3 py-1 bg-emerald-600/20 text-emerald-400 rounded-lg mr-2";

                approve.onclick = () =>
                    updateApplication(application.id, "approved");

                const reject = document.createElement("button");

                reject.textContent = "Татгалзах";

                reject.className =
                    "px-3 py-1 bg-rose-600/20 text-rose-400 rounded-lg";

                reject.onclick = () =>
                    updateApplication(application.id, "rejected");

                actions.append(approve, reject);

            } else {
                actions.textContent =
                    application.status === "approved"
                        ? "Зөвшөөрсөн"
                        : "Татгалзсан";

                actions.classList.add(
                    application.status === "approved"
                        ? "text-emerald-400"
                        : "text-rose-400"
                );
            }

            row.appendChild(actions);
            table.appendChild(row);
        });

    } catch (error) {
        const cell = table.insertRow().insertCell();
        cell.colSpan = 5;
        cell.textContent = error.message;
    }
}

async function updateApplication(id, status) {
    const message = status === "approved"
        ? "Хүсэлтийг зөвшөөрөх үү?"
        : "Хүсэлтээс татгалзах уу?";

    if (!confirm(message)) return;

    try {
        await apiRequest(
            `${applicationPath()}/${id}`,
            "PUT",
            { status }
        );

        await loadApplications();

        if (typeof loadMembers === "function") {
            await loadMembers();
        }

        if (typeof loadAttendance === "function") {
            await loadAttendance();
        }

    } catch (error) {
        alert(error.message);
    }
}

onAppReady(loadApplications);
