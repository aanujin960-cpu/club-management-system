
// ===== Dashboard API =====

function setDashboardText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

function dashboardToday() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

function dashboardElement(tag, className, text) {
    const element = document.createElement(tag);

    element.className = className;
    element.textContent = text;

    return element;
}

// Dashboard-ийн үндсэн мэдээлэл
async function loadDashboard() {
    if (!document.getElementById("tab-home")) return;

    const clubId = Auth.getClubId();

    if (!clubId) return;

    const base = `/clubs/${clubId}`;

    setDashboardText("dashboardError", "");

    try {
        const [
            profile,
            club,
            members,
            announcements,
            events,
            attendance
        ] = await Promise.all([
            apiRequest("/profile"),
            apiRequest(base),
            apiRequest(`${base}/members`),
            apiRequest(`${base}/announcements`),
            apiRequest(`${base}/events`),
            apiRequest(`${base}/attendance/my`)
        ]);

        // Хэрэглэгч болон клуб
        setDashboardText(
            "dashUserName",
            profile.user.name
        );

        setDashboardText(
            "dashClubName",
            club.club.name
        );

        // Нийт гишүүд
        setDashboardText(
            "dashMemberCount",
            members.members.length
        );

        // Нийт зарлал
        setDashboardText(
            "dashAnnouncementCount",
            announcements.announcements.length
        );

        // Удахгүй болох арга хэмжээ
        const today = dashboardToday();

        const upcoming = events.events
            .filter(event =>
                String(event.event_date).slice(0, 10) >= today
            )
            .sort((a, b) =>
                String(a.event_date).localeCompare(
                    String(b.event_date)
                ) ||
                String(a.start_time || "").localeCompare(
                    String(b.start_time || "")
                )
            );

        setDashboardText(
            "dashEventCount",
            upcoming.length
        );

        // Хувийн ирц
        const records = attendance.attendance.filter(
            item => item.status !== "excused"
        );

        const attended = records.filter(
            item => ["present", "late"].includes(item.status)
        ).length;

        const percent = records.length
            ? Math.round(attended / records.length * 100)
            : 0;

        setDashboardText(
            "dashAttendance",
            records.length ? percent + "%" : "—"
        );

        const attendanceBar = document.getElementById(
            "dashAttendanceBar"
        );

        if (attendanceBar) {
            attendanceBar.style.width = percent + "%";
        }

        // Хуваарь болон зарлал
        renderDashboardEvents(upcoming);
        renderDashboardAnnouncements(
            announcements.announcements
        );

        // Зөвхөн ахлагчийн мэдээлэл
        if (currentRole === "leader") {
            const [budget, applications] = await Promise.all([
                apiRequest(`${base}/budget/summary`),
                apiRequest(`${base}/applications`)
            ]);

            const income = Number(
                budget.summary.total_income
            );

            const expense = Number(
                budget.summary.total_expense
            );

            const balance = Number(
                budget.summary.balance
            );

            setDashboardText(
                "dashBudget",
                balance.toLocaleString("en-US") + "₮"
            );

            setDashboardText(
                "dashIncome",
                income.toLocaleString("en-US") + "₮"
            );

            setDashboardText(
                "dashExpense",
                expense.toLocaleString("en-US") + "₮"
            );

            const pending = applications.applications.filter(
                item => item.status === "pending"
            );

            setDashboardText(
                "dashApplicationCount",
                pending.length
            );

            const budgetPercent = income > 0
                ? Math.round(expense / income * 100)
                : expense > 0 ? 100 : 0;

            setDashboardText(
                "dashBudgetPercent",
                income === 0 && expense > 0
                    ? "—"
                    : budgetPercent + "%"
            );

            const budgetBar = document.getElementById(
                "dashBudgetBar"
            );

            if (budgetBar) {
                budgetBar.style.width =
                    Math.min(100, budgetPercent) + "%";
            }
        }

    } catch (error) {
        console.error("Dashboard error:", error.message);

        setDashboardText(
            "dashboardError",
            "Мэдээлэл ачаалахад алдаа гарлаа: " +
            error.message
        );
    }
}

// Удахгүй болох арга хэмжээнүүд
function renderDashboardEvents(events) {
    const container = document.getElementById(
        "dashEventsList"
    );

    if (!container) return;

    container.replaceChildren();

    if (!events.length) {
        container.textContent =
            "Удахгүй болох арга хэмжээ байхгүй.";
        return;
    }

    events.slice(0, 5).forEach(event => {
        const row = document.createElement("div");

        row.className =
            "flex items-center gap-4 p-3 rounded-xl " +
            "bg-slate-900/60 border border-slate-800";

        const date = String(event.event_date).slice(0, 10);
        const parts = date.split("-");

        const dateBox = document.createElement("div");

        dateBox.className =
            "min-w-[55px] p-2 rounded-xl " +
            "bg-blue-500/10 text-center";

        const day = dashboardElement(
            "div",
            "text-xl font-bold text-blue-400",
            parts[2]
        );

        const month = dashboardElement(
            "div",
            "text-xs text-slate-400",
            Number(parts[1]) + "-р сар"
        );

        dateBox.append(day, month);

        const info = document.createElement("div");

        info.className = "flex-1";

        const title = dashboardElement(
            "h4",
            "font-semibold text-sm",
            event.title
        );

        const detail = dashboardElement(
            "p",
            "text-xs text-slate-400 mt-1",
            [
                event.start_time?.slice(0, 5),
                event.location
            ].filter(Boolean).join(" • ") || "—"
        );

        info.append(title, detail);
        row.append(dateBox, info);
        container.appendChild(row);
    });
}

// Сүүлийн зарлалууд
function renderDashboardAnnouncements(announcements) {
    const container = document.getElementById(
        "dashAnnouncementsList"
    );

    if (!container) return;

    container.replaceChildren();

    if (!announcements.length) {
        container.textContent =
            "Одоогоор зарлал байхгүй.";
        return;
    }

    announcements.slice(0, 5).forEach(announcement => {
        const card = document.createElement("div");

        card.className =
            "p-3 rounded-xl bg-slate-900/60 " +
            "border border-slate-800";

        const title = dashboardElement(
            "h4",
            "font-semibold text-sm",
            announcement.title
        );

        const content = dashboardElement(
            "p",
            "text-xs text-slate-400 mt-2",
            announcement.content.length > 100
                ? announcement.content.slice(0, 100) + "..."
                : announcement.content
        );

        const date = dashboardElement(
            "p",
            "text-xs text-slate-500 mt-2",
            new Date(announcement.created_at)
                .toLocaleDateString("mn-MN")
        );

        card.append(title, content, date);

        if (announcement.priority === "important") {
            const badge = dashboardElement(
                "span",
                "text-xs text-rose-400 font-semibold",
                "Онцлох зарлал"
            );

            card.appendChild(badge);
        }

        container.appendChild(card);
    });
}

onAppReady(loadDashboard);
