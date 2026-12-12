
// ===== Гишүүдийн мэдээлэл =====

async function loadMembers() {
    const table = document.getElementById("membersTableBody");

    if (!table) return;

    table.replaceChildren();

    try {
        const clubId = Auth.getClubId();

        const [result, clubResult] = await Promise.all([
            apiRequest(`/clubs/${clubId}/members`),
            apiRequest(`/clubs/${clubId}`)
        ]);

        const clubName = clubResult.club.name;

        const filter = document.getElementById("memberClubFilter");

        if (filter) {
            filter.replaceChildren(
                new Option("Бүх гишүүд", ""),
                new Option(clubName, clubName)
            );
        }

        result.members.forEach(member => {
            const row = document.createElement("tr");

            row.className =
                "member-row hover:bg-slate-800/30 transition";

            const joinedDate = member.joined_at
                ? new Date(member.joined_at)
                    .toLocaleDateString("mn-MN")
                : "—";

            const values = [
                member.name,
                clubName,
                member.role === "leader" ? "Ахлагч" : "Гишүүн",
                member.email || "—",
                member.phone || "—",
                joinedDate,
                "—"
            ];

            values.forEach((value, index) => {
                const cell = document.createElement("td");

                cell.className = "p-4 text-slate-300";
                cell.textContent = value;

                if (index === 0) {
                    cell.className =
                        "p-4 font-semibold text-white member-name";
                }

                if (index === 1) {
                    cell.classList.add("member-club");
                }

                if (index === 2) {
                    cell.classList.add(
                        member.role === "leader"
                            ? "text-amber-400"
                            : "text-blue-400"
                    );
                }

                row.appendChild(cell);
            });

            table.appendChild(row);
        });

        filterMembers();

    } catch (error) {
        table.textContent = "";
        const row = table.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 7;
        cell.className = "p-4 text-rose-400";
        cell.textContent = error.message;
    }
}

// Гишүүдийг нэр болон клубээр хайх
function filterMembers() {
    const search = document.getElementById("memberSearch");
    const filter = document.getElementById("memberClubFilter");

    if (!search || !filter) return;

    const q = search.value.trim().toLowerCase();
    const club = filter.value;

    let visible = 0;

    document.querySelectorAll(
        "#membersTableBody .member-row"
    ).forEach(row => {
        const name = row.querySelector(".member-name")
            .textContent.toLowerCase();

        const rowClub = row.querySelector(".member-club")
            .textContent;

        const show =
            name.includes(q) &&
            (!club || rowClub === club);

        row.classList.toggle("hidden", !show);

        if (show) visible++;
    });

    document.getElementById("memberEmpty")
        ?.classList.toggle("hidden", visible > 0);
}

onAppReady(loadMembers);
