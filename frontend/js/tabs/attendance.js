
// ===== Attendance API =====

const ATTENDANCE_LABELS = {
    present: "Ирсэн",
    absent: "Тасалсан",
    late: "Хоцорсон",
    excused: "Чөлөөтэй"
};

let attendanceRows = [];
let attendanceClubName = "";
let attendanceEvents = [];

function attendancePath() {
    return `/clubs/${Auth.getClubId()}/attendance`;
}

function attendanceCell(row, value) {
    const cell = document.createElement("td");

    cell.className = "p-4 text-slate-300";
    cell.textContent = value ?? "—";

    row.appendChild(cell);

    return cell;
}

async function loadAttendance() {
    const table = document.getElementById("attendanceTableBody");

    if (!table) return;

    try {
        const clubResult = await apiRequest(
            `/clubs/${Auth.getClubId()}`
        );

        attendanceClubName = clubResult.club.name;

        if (currentRole === "leader") {
            const result = await apiRequest(
                `/clubs/${Auth.getClubId()}/events`
            );

            attendanceEvents = result.events;

            const select = document.getElementById("attendanceEvent");
            const previous = select.value;

            select.replaceChildren(
                new Option("Арга хэмжээ сонгох", "")
            );

            attendanceEvents.forEach(event => {
                select.add(
                    new Option(
                        `${event.title} — ${String(event.event_date).slice(0, 10)}`,
                        event.id
                    )
                );
            });

            if (attendanceEvents.some(e => String(e.id) === previous)) {
                select.value = previous;
            } else if (attendanceEvents.length) {
                select.value = attendanceEvents[0].id;
            }

            await loadEventAttendance();

        } else {
            await loadMyAttendance();
        }

    } catch (error) {
        alert(error.message);
    }
}

async function loadEventAttendance() {
    const table = document.getElementById("attendanceTableBody");

    const eventId =
        document.getElementById("attendanceEvent").value;

    table.replaceChildren();

    attendanceRows = [];

    if (!eventId) return;

    try {
        const result = await apiRequest(
            `${attendancePath()}/event/${eventId}`
        );

        attendanceRows = result.attendance;

        const event = attendanceEvents.find(
            e => String(e.id) === eventId
        );

        attendanceRows.forEach(member => {
            const row = document.createElement("tr");

            attendanceCell(row, member.member_name);
            attendanceCell(row, attendanceClubName);
            attendanceCell(row, String(event.event_date).slice(0, 10));
            attendanceCell(row, "—");

            const statusCell = attendanceCell(row, "");

            const select = document.createElement("select");

            select.className =
                "bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs";

            select.add(
                new Option("Бүртгээгүй", "")
            );

            Object.entries(ATTENDANCE_LABELS)
                .forEach(([value, label]) => {
                    select.add(new Option(label, value));
                });

            select.value = member.status || "";

            statusCell.appendChild(select);

            const actionCell = attendanceCell(row, "");

            const button = document.createElement("button");

            button.textContent = "Хадгалах";

            button.className =
                "px-3 py-2 bg-blue-600 text-white rounded-lg";

            button.onclick = async () => {
                if (!select.value) return;

                button.disabled = true;

                try {
                    await saveAttendance(
                        member,
                        select.value,
                        Number(eventId)
                    );

                    button.textContent = "Хадгалсан";

                } catch (error) {
                    alert(error.message);
                } finally {
                    button.disabled = false;
                }
            };

            actionCell.appendChild(button);

            table.appendChild(row);
        });

    } catch (error) {
        alert(error.message);
    }
}

async function saveAttendance(member, status, eventId) {
    if (member.attendance_id) {
        await apiRequest(
            `${attendancePath()}/${member.attendance_id}`,
            "PUT",
            { status }
        );
    } else {
        const result = await apiRequest(
            attendancePath(),
            "POST",
            {
                eventId,
                memberId: member.member_id,
                status
            }
        );

        member.attendance_id = result.id;
    }

    member.status = status;
}

async function markAllPresent() {
    if (currentRole !== "leader") return;

    const eventId = Number(
        document.getElementById("attendanceEvent").value
    );

    if (!eventId) return;

    if (!confirm("Бүх гишүүнийг ирснээр бүртгэх үү?")) return;

    const rows = [...attendanceRows];

    try {
        for (const member of rows) {
            await saveAttendance(member, "present", eventId);
        }
    } catch (error) {
        alert(error.message);
    } finally {
        await loadEventAttendance();
    }
}

async function loadMyAttendance() {
    const table = document.getElementById("attendanceTableBody");

    table.replaceChildren();

    try {
        const [result, profile] = await Promise.all([
            apiRequest(`${attendancePath()}/my`),
            apiRequest("/profile")
        ]);

        const records = result.attendance;

        const counted = records.filter(
            r => r.status !== "excused"
        );

        const attended = counted.filter(
            r => ["present", "late"].includes(r.status)
        ).length;

        const percent = counted.length
            ? Math.round(attended / counted.length * 100) + "%"
            : "—";

        records.forEach(record => {
            const row = document.createElement("tr");

            attendanceCell(row, profile.user.name);
            attendanceCell(row, attendanceClubName);
            attendanceCell(row, String(record.event_date).slice(0, 10));
            attendanceCell(row, percent);

            const status = attendanceCell(
                row,
                ATTENDANCE_LABELS[record.status]
            );

            if (record.status === "present") {
                status.classList.add("text-emerald-400");
            } else if (record.status === "absent") {
                status.classList.add("text-rose-400");
            } else {
                status.classList.add("text-amber-400");
            }

            table.appendChild(row);
        });

    } catch (error) {
        alert(error.message);
    }
}

onAppReady(loadAttendance);
