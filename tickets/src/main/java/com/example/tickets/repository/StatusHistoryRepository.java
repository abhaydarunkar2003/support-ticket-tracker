package com.example.tickets.repository;

import java.util.List;
import org.springframework.data.repository.CrudRepository;
import com.example.tickets.model.StatusHistory;

public interface StatusHistoryRepository extends CrudRepository<StatusHistory, Integer> {
    List<StatusHistory> findByTicketIdOrderByChangedAtAsc(Integer ticketId);
}