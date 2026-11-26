package com.example.tickets.service;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.tickets.model.StatusHistory;
import com.example.tickets.model.Ticket;
import com.example.tickets.repository.StatusHistoryRepository;
import com.example.tickets.repository.TicketRepository;

@Service
public class TicketService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("Open", "In Progress", "Resolved");
    private static final Set<String> ALLOWED_PRIORITIES = Set.of("Low", "Medium", "High");

    private final TicketRepository ticketRepository;
    private final StatusHistoryRepository statusHistoryRepository;

    public TicketService(TicketRepository ticketRepository, StatusHistoryRepository statusHistoryRepository) {
        this.ticketRepository = ticketRepository;
        this.statusHistoryRepository = statusHistoryRepository;
    }

    public List<Ticket> getTickets(String status, String category, String priority) {
        return ticketRepository.findWithFilters(status, category, priority);
    }

    public Optional<Ticket> getTicketById(Integer id) {
        return ticketRepository.findById(id);
    }

    @Transactional
    public Ticket createTicket(Ticket ticket) {
        if (ticket.getSubject() == null || ticket.getSubject().isBlank()) {
            throw new IllegalArgumentException("Subject is required");
        }
        if (ticket.getDescription() == null || ticket.getDescription().isBlank()) {
            throw new IllegalArgumentException("Description is required");
        }
        if (ticket.getCategory() == null || ticket.getCategory().isBlank()) {
            throw new IllegalArgumentException("Category is required");
        }

        String priority = (ticket.getPriority() == null || ticket.getPriority().isBlank())
                ? "Medium"
                : ticket.getPriority();
        if (!ALLOWED_PRIORITIES.contains(priority)) {
            throw new IllegalArgumentException("Invalid priority. Allowed: Low, Medium, High");
        }

        String status = (ticket.getStatus() == null || ticket.getStatus().isBlank())
                ? "Open"
                : ticket.getStatus();
        if (!ALLOWED_STATUSES.contains(status)) {
            throw new IllegalArgumentException("Invalid status. Allowed: Open, In Progress, Resolved");
        }

        ticket.setPriority(priority);
        ticket.setStatus(status);
        ticket.setCreatedAt(LocalDateTime.now());

        Ticket saved = ticketRepository.save(ticket);

        StatusHistory history = new StatusHistory();
        history.setTicketId(saved.getId());
        history.setPreviousStatus(null);
        history.setNewStatus(saved.getStatus());
        history.setChangedAt(LocalDateTime.now());
        statusHistoryRepository.save(history);

        return saved;
    }

    @Transactional
    public Optional<Ticket> updateStatus(Integer id, String newStatus) {
        if (newStatus == null || !ALLOWED_STATUSES.contains(newStatus)) {
            throw new IllegalArgumentException("Invalid status. Allowed: Open, In Progress, Resolved");
        }

        Optional<Ticket> optionalTicket = ticketRepository.findById(id);
        if (optionalTicket.isEmpty()) {
            return Optional.empty();
        }

        Ticket ticket = optionalTicket.get();
        String oldStatus = ticket.getStatus();
        ticket.setStatus(newStatus);
        Ticket updated = ticketRepository.save(ticket);

        StatusHistory history = new StatusHistory();
        history.setTicketId(updated.getId());
        history.setPreviousStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setChangedAt(LocalDateTime.now());
        statusHistoryRepository.save(history);

        return Optional.of(updated);
    }

    public List<StatusHistory> getHistoryByTicketId(Integer ticketId) {
        return statusHistoryRepository.findByTicketIdOrderByChangedAtAsc(ticketId);
    }

    public Map<String, Integer> getDashboardSummary() {
        int total = 0;
        int open = 0;
        int inProgress = 0;
        int resolved = 0;

        for (Ticket t : ticketRepository.findAll()) {
            total++;
            if ("Open".equals(t.getStatus())) {
                open++;
            } else if ("In Progress".equals(t.getStatus())) {
                inProgress++;
            } else if ("Resolved".equals(t.getStatus())) {
                resolved++;
            }
        }

        Map<String, Integer> summary = new LinkedHashMap<>();
        summary.put("total", total);
        summary.put("open", open);
        summary.put("inProgress", inProgress);
        summary.put("resolved", resolved);
        return summary;
    }

    public boolean deleteTicket(Integer id) {
        if (!ticketRepository.existsById(id)) {
            return false;
        }
        ticketRepository.deleteById(id);
        return true;
    }
}