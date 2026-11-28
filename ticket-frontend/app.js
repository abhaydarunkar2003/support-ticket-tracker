const API = "http://localhost:8080";
let selectedTicketId = null;

function showBanner(type, text) {
  const el = document.getElementById("banner");
  el.className = "msg " + type;
  el.textContent = text;
}

function clearBanner() {
  const el = document.getElementById("banner");
  el.className = "msg";
  el.textContent = "";
}

async function parseError(res) {
  try {
    const data = await res.json();
    return data.error || ("Request failed with status " + res.status);
  } catch {
    return "Request failed with status " + res.status;
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function loadDashboard() {
  const statusEl = document.getElementById("dashboard-status");
  statusEl.textContent = "Loading dashboard summary...";

  try {
    const res = await fetch(`${API}/dashboard`);
    if (!res.ok) throw new Error(await parseError(res));
    const data = await res.json();

    document.getElementById("count-total").textContent = data.total ?? 0;
    document.getElementById("count-open").textContent = data.open ?? 0;
    document.getElementById("count-progress").textContent = data.inProgress ?? 0;
    document.getElementById("count-resolved").textContent = data.resolved ?? 0;
    statusEl.textContent = "";
  } catch (err) {
    statusEl.textContent = "Failed to load dashboard.";
    showBanner("error", err.message);
  }
}

async function loadTickets() {
  const tbody = document.getElementById("tickets-body");
  tbody.innerHTML = `<tr><td colspan="7">Loading tickets...</td></tr>`;
  clearBanner();

  const params = new URLSearchParams();
  const status = document.getElementById("filter-status").value;
  const category = document.getElementById("filter-category").value.trim();
  const priority = document.getElementById("filter-priority").value;

  if (status) params.append("status", status);
  if (category) params.append("category", category);
  if (priority) params.append("priority", priority);

  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const res = await fetch(`${API}/tickets${query}`);
    if (!res.ok) throw new Error(await parseError(res));
    const tickets = await res.json();

    if (!tickets.length) {
      tbody.innerHTML = `<tr><td colspan="7">No tickets found.</td></tr>`;
      return;
    }

    tbody.innerHTML = tickets
      .map(
        (t) => `
          <tr>
            <td>${t.id}</td>
            <td>${escapeHtml(t.subject)}</td>
            <td>${escapeHtml(t.category)}</td>
            <td>${escapeHtml(t.priority)}</td>
            <td>${escapeHtml(t.status)}</td>
            <td>${escapeHtml(t.createdAt || "")}</td>
            <td><button type="button" class="view-ticket-btn" data-id="${t.id}">View</button></td>
          </tr>
        `
      )
      .join("");

    document.querySelectorAll(".view-ticket-btn").forEach((btn) => {
      btn.addEventListener("click", () => openTicket(Number(btn.dataset.id)));
    });
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="7">Failed to load tickets.</td></tr>`;
    showBanner("error", err.message);
  }
}

function resetFilters() {
  document.getElementById("filter-status").value = "";
  document.getElementById("filter-category").value = "";
  document.getElementById("filter-priority").value = "";
  loadTickets();
}

async function handleCreateTicket(e) {
  e.preventDefault();
  clearBanner();
  showBanner("info", "Creating ticket...");

  const payload = {
    subject: document.getElementById("subject").value.trim(),
    description: document.getElementById("description").value.trim(),
    category: document.getElementById("category").value.trim(),
    priority: document.getElementById("priority").value,
  };

  try {
    const res = await fetch(`${API}/tickets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res));
    const created = await res.json();

    e.target.reset();
    document.getElementById("priority").value = "Medium";
    showBanner("success", `Ticket #${created.id} created.`);
    await Promise.all([loadDashboard(), loadTickets()]);
    await openTicket(created.id);
  } catch (err) {
    showBanner("error", err.message);
  }
}

async function openTicket(id) {
  selectedTicketId = id;
  const card = document.getElementById("details-card");
  const detailEl = document.getElementById("ticket-detail");
  const historyEl = document.getElementById("history-list");

  card.classList.remove("hidden");
  detailEl.innerHTML = "Loading ticket details...";
  historyEl.innerHTML = "Loading status history...";

  try {
    const [ticketRes, historyRes] = await Promise.all([
      fetch(`${API}/tickets/${id}`),
      fetch(`${API}/tickets/${id}/history`),
    ]);

    if (!ticketRes.ok) throw new Error(await parseError(ticketRes));
    const ticket = await ticketRes.json();

    detailEl.innerHTML = `
      <p><strong>ID:</strong> ${ticket.id}</p>
      <p><strong>Subject:</strong> ${escapeHtml(ticket.subject)}</p>
      <p><strong>Description:</strong> ${escapeHtml(ticket.description)}</p>
      <p><strong>Category:</strong> ${escapeHtml(ticket.category)}</p>
      <p><strong>Priority:</strong> ${escapeHtml(ticket.priority)}</p>
      <p><strong>Current Status:</strong> ${escapeHtml(ticket.status)}</p>
      <p><strong>Created At:</strong> ${escapeHtml(ticket.createdAt || "")}</p>
    `;
    document.getElementById("status-select").value = ticket.status;

    if (!historyRes.ok) throw new Error(await parseError(historyRes));
    const history = await historyRes.json();

    if (!history.length) {
      historyEl.innerHTML = `<div class="history-item">No status history found.</div>`;
    } else {
      historyEl.innerHTML = history
        .map(
          (h) => `
            <div class="history-item">
              ${escapeHtml(h.previousStatus || "None")} &rarr; <strong>${escapeHtml(h.newStatus)}</strong>
              (${escapeHtml(h.changedAt || "")})
            </div>
          `
        )
        .join("");
    }
  } catch (err) {
    detailEl.innerHTML = "Failed to load ticket details.";
    historyEl.innerHTML = "Failed to load status history.";
    showBanner("error", err.message);
  }
}

async function updateTicketStatus() {
  if (!selectedTicketId) return;
  clearBanner();
  showBanner("info", "Updating ticket status...");
  const newStatus = document.getElementById("status-select").value;

  try {
    const res = await fetch(`${API}/tickets/${selectedTicketId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (!res.ok) throw new Error(await parseError(res));

    showBanner("success", `Ticket #${selectedTicketId} status updated to ${newStatus}.`);
    await Promise.all([loadDashboard(), loadTickets(), openTicket(selectedTicketId)]);
  } catch (err) {
    showBanner("error", err.message);
  }
}

document.getElementById("create-form").addEventListener("submit", handleCreateTicket);
document.getElementById("apply-filters-btn").addEventListener("click", loadTickets);
document.getElementById("reset-filters-btn").addEventListener("click", resetFilters);
document.getElementById("save-status-btn").addEventListener("click", updateTicketStatus);

loadDashboard();
loadTickets();
