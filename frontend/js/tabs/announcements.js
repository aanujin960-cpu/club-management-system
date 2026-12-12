
// ===== Зарлал =====

function announcementPath() {
    return `/clubs/${Auth.getClubId()}/announcements`;
}

function createAnnouncementElement(tag, className, text) {
    const element = document.createElement(tag);

    element.className = className;
    element.textContent = text;

    return element;
}

// Database-аас зарлал авах
async function loadAnnouncements() {
    const list = document.getElementById("announcementsList");

    if (!list) return;

    list.replaceChildren();

    try {
        const result = await apiRequest(announcementPath());

        if (result.announcements.length === 0) {
            list.textContent = "Одоогоор зарлал байхгүй байна.";
            return;
        }

        result.announcements.forEach(announcement => {
            const card = document.createElement("div");

            card.className =
                "glass-card p-6 rounded-2xl border border-slate-800";

            const header = document.createElement("div");

            header.className =
                "flex items-center justify-between";

            const date = new Date(
                announcement.created_at
            ).toLocaleString("mn-MN");

            header.appendChild(
                createAnnouncementElement(
                    "span",
                    "text-xs text-slate-400",
                    date
                )
            );

            if (announcement.priority === "important") {
                header.appendChild(
                    createAnnouncementElement(
                        "span",
                        "text-xs text-rose-400 font-bold",
                        "Онцлох"
                    )
                );
            }

            card.appendChild(header);

            card.appendChild(
                createAnnouncementElement(
                    "h3",
                    "text-lg font-bold text-white mt-3",
                    announcement.title
                )
            );

            card.appendChild(
                createAnnouncementElement(
                    "p",
                    "text-slate-300 text-xs mt-2 whitespace-pre-wrap",
                    announcement.content
                )
            );

            const footer = document.createElement("div");

            footer.className =
                "mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs";

            footer.appendChild(
                createAnnouncementElement(
                    "span",
                    "text-slate-400",
                    `Нийтэлсэн: ${announcement.author_name}`
                )
            );

            if (sessionStorage.getItem("role") === "leader") {
                const actions = document.createElement("div");

                actions.className = "flex gap-3";

                const editButton = createAnnouncementElement(
                    "button",
                    "text-blue-400 hover:underline",
                    "Засах"
                );

                editButton.onclick = () =>
                    editAnnouncement(announcement);

                const deleteButton = createAnnouncementElement(
                    "button",
                    "text-rose-400 hover:underline",
                    "Устгах"
                );

                deleteButton.onclick = () =>
                    deleteAnnouncement(announcement.id);

                actions.append(editButton, deleteButton);
                footer.appendChild(actions);
            }

            card.appendChild(footer);
            list.appendChild(card);
        });

    } catch (error) {
        list.textContent = error.message;
    }
}

// Зарлал нэмэх
async function submitAnnouncement(e) {
    e.preventDefault();

    const title = document.getElementById("annTitle")
        .value.trim();

    const content = document.getElementById("annContent")
        .value.trim();

    const priority = document.getElementById("annPriority")
        ?.value || "normal";

    try {
        await apiRequest(
            announcementPath(),
            "POST",
            { title, content, priority }
        );

        closeModal("announcementModal");
        e.target.reset();

        await loadAnnouncements();

    } catch (error) {
        alert(error.message);
    }
}

// Зарлал засах
async function editAnnouncement(announcement) {
    const title = prompt(
        "Зарын гарчиг:",
        announcement.title
    );

    if (title === null || !title.trim()) return;

    const content = prompt(
        "Зарын агуулга:",
        announcement.content
    );

    if (content === null || !content.trim()) return;

    try {
        await apiRequest(
            `${announcementPath()}/${announcement.id}`,
            "PUT",
            {
                title: title.trim(),
                content: content.trim(),
                priority: announcement.priority
            }
        );

        await loadAnnouncements();

    } catch (error) {
        alert(error.message);
    }
}

// Зарлал устгах
async function deleteAnnouncement(id) {
    if (!confirm("Энэ зарлалыг устгах уу?")) return;

    try {
        await apiRequest(
            `${announcementPath()}/${id}`,
            "DELETE"
        );

        await loadAnnouncements();

    } catch (error) {
        alert(error.message);
    }
}

onAppReady(loadAnnouncements);
