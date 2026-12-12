
// ===== Reports API =====

function reportPath() {
    return `/clubs/${Auth.getClubId()}/reports`;
}

function reportToday() {
    const d = new Date();

    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0")
    ].join("-");
}

async function loadReports() {
    const list = document.getElementById("reportsList");

    if (!list) return;

    list.replaceChildren();

    try {
        const result = await apiRequest(reportPath());

        if (!result.reports.length) {
            list.textContent = "Одоогоор тайлан байхгүй.";
            return;
        }

        result.reports.forEach(report => {
            const card = document.createElement("div");

            card.className =
                "glass-card p-6 rounded-2xl border border-slate-800";

            const title = document.createElement("h3");

            title.className = "text-lg font-bold text-white";
            title.textContent = report.title;

            const date = document.createElement("p");

            date.className = "text-xs text-slate-400 mt-2";
            date.textContent =
                String(report.report_date).slice(0, 10);

            const content = document.createElement("p");

            content.className =
                "text-sm text-slate-300 mt-4 whitespace-pre-wrap";

            content.textContent = report.content;

            const author = document.createElement("p");

            author.className = "text-xs text-slate-400 mt-4";
            author.textContent =
                `Бэлтгэсэн: ${report.author_name}`;

            card.append(title, date, content, author);

            if (currentRole === "leader") {
                const actions = document.createElement("div");

                actions.className = "flex gap-4 mt-4";

                const edit = document.createElement("button");

                edit.className = "text-blue-400 text-sm";
                edit.textContent = "Засах";

                edit.onclick = () => editReport(report);

                const remove = document.createElement("button");

                remove.className = "text-rose-400 text-sm";
                remove.textContent = "Устгах";

                remove.onclick = () => deleteReport(report.id);

                actions.append(edit, remove);
                card.appendChild(actions);
            }

            list.appendChild(card);
        });

    } catch (error) {
        list.textContent = error.message;
    }
}

// Тайлан нэмэх
async function submitReport(e) {
    e.preventDefault();

    const data = {
        title: document.getElementById("reportTitle")
            .value.trim(),

        content: document.getElementById("reportContent")
            .value.trim(),

        report_date:
            document.getElementById("reportDate").value
            || reportToday()
    };

    try {
        await apiRequest(reportPath(), "POST", data);

        closeModal("reportModal");
        e.target.reset();

        await loadReports();

    } catch (error) {
        alert(error.message);
    }
}

// Тайлан засах
async function editReport(report) {
    const title = prompt(
        "Тайлангийн гарчиг:",
        report.title
    );

    if (title === null || !title.trim()) return;

    const content = prompt(
        "Тайлангийн агуулга:",
        report.content
    );

    if (content === null || !content.trim()) return;

    try {
        await apiRequest(
            `${reportPath()}/${report.id}`,
            "PUT",
            {
                title: title.trim(),
                content: content.trim(),
                report_date:
                    String(report.report_date).slice(0, 10)
            }
        );

        await loadReports();

    } catch (error) {
        alert(error.message);
    }
}

// Тайлан устгах
async function deleteReport(id) {
    if (!confirm("Тайланг устгах уу?")) return;

    try {
        await apiRequest(
            `${reportPath()}/${id}`,
            "DELETE"
        );

        await loadReports();

    } catch (error) {
        alert(error.message);
    }
}

onAppReady(loadReports);
