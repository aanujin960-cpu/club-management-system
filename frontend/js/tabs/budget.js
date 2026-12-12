
// ===== Budget API =====

const fmtMNT = n =>
    Number(n).toLocaleString("en-US") + "₮";

function budgetPath() {
    return `/clubs/${Auth.getClubId()}/budget`;
}

function budgetToday() {
    const d = new Date();

    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0")
    ].join("-");
}

async function loadBudget() {
    const table = document.getElementById("expenseTableBody");

    if (!table) return;

    try {
        const [result, summaryResult] = await Promise.all([
            apiRequest(budgetPath()),
            apiRequest(`${budgetPath()}/summary`)
        ]);

        const summary = summaryResult.summary;

        const income = Number(summary.total_income);
        const expense = Number(summary.total_expense);
        const balance = Number(summary.balance);

        const percent = income > 0
            ? Math.round(expense / income * 100)
            : expense > 0 ? 100 : 0;

        document.getElementById("budgetTotal")
            .textContent = fmtMNT(income);

        document.getElementById("budgetUsed")
            .textContent = fmtMNT(expense);

        const left = document.getElementById("budgetLeft");

        left.textContent = fmtMNT(balance);

        left.className =
            "text-2xl font-bold mt-1 " +
            (balance < 0
                ? "text-rose-400"
                : "text-emerald-400");

        document.getElementById("budgetPercent")
            .textContent = income === 0 && expense > 0
                ? "—"
                : percent + "%";

        const bar = document.getElementById("budgetBar");

        bar.style.width =
            Math.min(100, percent) + "%";

        bar.className =
            "h-2.5 rounded-full transition-all " +
            (percent >= 90
                ? "bg-rose-500"
                : percent >= 70
                    ? "bg-amber-500"
                    : "bg-blue-500");

        table.replaceChildren();

        result.transactions.forEach(transaction => {
            const row = document.createElement("tr");

            row.className =
                "hover:bg-slate-800/30 transition";

            const values = [
                String(transaction.transaction_date)
                    .slice(0, 10),

                transaction.title,

                transaction.type === "income"
                    ? "Орлого"
                    : transaction.description || "Зарлага",

                (transaction.type === "income" ? "+" : "-")
                    + fmtMNT(transaction.amount)
            ];

            values.forEach((value, index) => {
                const cell = document.createElement("td");

                cell.className = "p-4 text-slate-300";
                cell.textContent = value;

                if (index === 3) {
                    cell.className =
                        "p-4 text-right font-semibold " +
                        (transaction.type === "income"
                            ? "text-emerald-400"
                            : "text-rose-400");
                }

                row.appendChild(cell);
            });

            const actions = document.createElement("td");

            actions.className = "p-4 text-center";

            const edit = document.createElement("button");

            edit.textContent = "Засах";
            edit.className = "text-blue-400 mr-3";

            edit.onclick = () =>
                editTransaction(transaction);

            const remove = document.createElement("button");

            remove.textContent = "Устгах";
            remove.className = "text-rose-400";

            remove.onclick = () =>
                deleteTransaction(transaction.id);

            actions.append(edit, remove);

            row.appendChild(actions);
            table.appendChild(row);
        });

    } catch (error) {
        alert(error.message);
    }
}

// Орлого нэмэх
async function submitIncome(e) {
    e.preventDefault();

    const data = {
        title: document.getElementById("incomeName")
            .value.trim(),

        type: "income",

        amount: document.getElementById("incomeAmount")
            .value,

        description: null,

        transaction_date: budgetToday()
    };

    try {
        await apiRequest(budgetPath(), "POST", data);

        closeModal("incomeModal");
        e.target.reset();

        await loadBudget();

    } catch (error) {
        alert(error.message);
    }
}

// Зарлага нэмэх
async function submitExpense(e) {
    e.preventDefault();

    const data = {
        title: document.getElementById("expName")
            .value.trim(),

        type: "expense",

        amount: document.getElementById("expAmount")
            .value,

        description: document.getElementById("expCategory")
            .value,

        transaction_date: budgetToday()
    };

    try {
        await apiRequest(budgetPath(), "POST", data);

        closeModal("expenseModal");
        e.target.reset();

        await loadBudget();

    } catch (error) {
        alert(error.message);
    }
}

// Гүйлгээ засах
async function editTransaction(transaction) {
    const title = prompt(
        "Гүйлгээний нэр:",
        transaction.title
    );

    if (title === null || !title.trim()) return;

    const amount = prompt(
        "Гүйлгээний дүн:",
        transaction.amount
    );

    if (amount === null || !(Number(amount) > 0)) return;

    try {
        await apiRequest(
            `${budgetPath()}/${transaction.id}`,
            "PUT",
            {
                title: title.trim(),
                amount,
                type: transaction.type,
                description: transaction.description,
                transaction_date:
                    String(transaction.transaction_date)
                        .slice(0, 10)
            }
        );

        await loadBudget();

    } catch (error) {
        alert(error.message);
    }
}

// Гүйлгээ устгах
async function deleteTransaction(id) {
    if (!confirm("Энэ гүйлгээг устгах уу?")) return;

    try {
        await apiRequest(
            `${budgetPath()}/${id}`,
            "DELETE"
        );

        await loadBudget();

    } catch (error) {
        alert(error.message);
    }
}

onAppReady(loadBudget);
