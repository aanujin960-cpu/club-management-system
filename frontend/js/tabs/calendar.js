
// ===== Calendar API =====

let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth();
let calendarEvents = [];
let editingEventId = null;

function calendarPath() {
    return `/clubs/${Auth.getClubId()}/events`;
}

function pad(n) {
    return String(n).padStart(2, "0");
}

function dateStr(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function eventDate(value) {
    return String(value).slice(0, 10);
}

async function loadCalendar() {
    try {
        const result = await apiRequest(calendarPath());

        calendarEvents = result.events;

        renderCalendar();

    } catch (error) {
        alert(error.message);
    }
}

function renderCalendar() {
    const grid = document.getElementById("calGrid");

    if (!grid) return;

    document.getElementById("calMonthLabel").textContent =
        `${calYear} оны ${calMonth + 1}-р сар`;

    grid.replaceChildren();

    const first =
        (new Date(calYear, calMonth, 1).getDay() + 6) % 7;

    const days =
        new Date(calYear, calMonth + 1, 0).getDate();

    const total = Math.ceil((first + days) / 7) * 7;

    const today = dateStr(new Date());

    for (let i = 0; i < total; i++) {
        const date = new Date(
            calYear,
            calMonth,
            i - first + 1
        );

        const ds = dateStr(date);

        const cell = document.createElement("div");

        cell.className =
            "h-24 p-2 rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden";

        if (date.getMonth() !== calMonth) {
            cell.classList.add("opacity-40");
        }

        if (ds === today) {
            cell.classList.add("border-blue-500");
        }

        const number = document.createElement("span");

        number.textContent = date.getDate();

        cell.appendChild(number);

        calendarEvents
            .filter(event => eventDate(event.event_date) === ds)
            .forEach(event => {
                const chip = document.createElement("div");

                chip.className =
                    "mt-1 px-1 py-1 rounded text-[10px] bg-blue-500/20 text-blue-300 truncate";

                chip.textContent =
                    `${event.start_time?.slice(0, 5) || ""} ${event.title}`;

                chip.title = event.title;

                cell.appendChild(chip);
            });

        if (currentRole === "leader") {
            cell.classList.add("cursor-pointer");

            cell.onclick = () => openScheduleModal(ds);
        }

        grid.appendChild(cell);
    }

    renderScheduleLists();
}

function renderScheduleLists() {
    const list = document.getElementById("mySchedList");

    if (!list) return;

    list.replaceChildren();

    if (!calendarEvents.length) {
        list.textContent = "Одоогоор хуваарь байхгүй.";
    }

    calendarEvents.forEach(event => {
        const row = document.createElement("div");

        row.className =
            "p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3";

        const info = document.createElement("div");

        const title = document.createElement("h4");

        title.className = "font-semibold text-white";
        title.textContent = event.title;

        const detail = document.createElement("p");

        detail.className = "text-xs text-slate-400";

        detail.textContent = [
            eventDate(event.event_date),
            event.start_time?.slice(0, 5),
            event.location
        ].filter(Boolean).join(" • ");

        info.append(title, detail);
        row.appendChild(info);

        if (currentRole === "leader") {
            const actions = document.createElement("div");

            actions.className = "flex gap-2";

            const edit = document.createElement("button");

            edit.textContent = "Засах";
            edit.className = "text-xs text-blue-400";
            edit.onclick = () => editSchedule(event);

            const remove = document.createElement("button");

            remove.textContent = "Устгах";
            remove.className = "text-xs text-rose-400";
            remove.onclick = () => deleteSchedule(event.id);

            actions.append(edit, remove);
            row.appendChild(actions);
        }

        list.appendChild(row);
    });

    const otherList = document.getElementById("memberSchedList");

    if (otherList) {
        otherList.parentElement.classList.add("hidden");
    }
}

function changeMonth(delta) {
    const date = new Date(calYear, calMonth + delta, 1);

    calYear = date.getFullYear();
    calMonth = date.getMonth();

    renderCalendar();
}

function openScheduleModal(ds) {
    if (currentRole !== "leader") return;

    editingEventId = null;

    document.querySelector("#scheduleModal form").reset();

    document.getElementById("schDate").value =
        ds || dateStr(new Date());

    openModal("scheduleModal");
}

function editSchedule(event) {
    if (currentRole !== "leader") return;

    editingEventId = event.id;

    document.getElementById("schTitle").value = event.title;

    document.getElementById("schDate").value =
        eventDate(event.event_date);

    document.getElementById("schTime").value =
        event.start_time?.slice(0, 5) || "";

    openModal("scheduleModal");
}

async function submitSchedule(e) {
    e.preventDefault();

    if (currentRole !== "leader") return;

    const old = calendarEvents.find(
        event => event.id === editingEventId
    );

    const data = {
        title: document.getElementById("schTitle").value.trim(),
        event_date: document.getElementById("schDate").value,
        start_time: document.getElementById("schTime").value || null,
        description: old?.description || null,
        end_time: old?.end_time?.slice(0, 5) || null,
        location: old?.location || null
    };

    try {
        if (editingEventId !== null) {
            await apiRequest(
                `${calendarPath()}/${editingEventId}`,
                "PUT",
                data
            );
        } else {
            await apiRequest(calendarPath(), "POST", data);
        }

        const [year, month] = data.event_date.split("-").map(Number);

        calYear = year;
        calMonth = month - 1;

        closeModal("scheduleModal");

        e.target.reset();
        editingEventId = null;

        await loadCalendar();

        if (typeof loadAttendance === "function") {
            await loadAttendance();
        }

    } catch (error) {
        alert(error.message);
    }
}

async function deleteSchedule(id) {
    if (currentRole !== "leader") return;

    if (!confirm("Хуваарь болон холбоотой ирцийг устгах уу?")) return;

    try {
        await apiRequest(
            `${calendarPath()}/${id}`,
            "DELETE"
        );

        await loadCalendar();

        if (typeof loadAttendance === "function") {
            await loadAttendance();
        }

    } catch (error) {
        alert(error.message);
    }
}

onAppReady(loadCalendar);
