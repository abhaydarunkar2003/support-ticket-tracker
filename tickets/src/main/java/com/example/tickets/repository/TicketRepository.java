package com.example.tickets.repository;

import java.util.List;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;
import com.example.tickets.model.Ticket;

public interface TicketRepository extends CrudRepository<Ticket, Integer> {

    @Query("""
        SELECT * FROM tickets
        WHERE (:status IS NULL OR :status = '' OR status = :status)
          AND (:category IS NULL OR :category = '' OR category = :category)
          AND (:priority IS NULL OR :priority = '' OR priority = :priority)
        ORDER BY id DESC
        """)
    List<Ticket> findWithFilters(
            @Param("status") String status,
            @Param("category") String category,
            @Param("priority") String priority
    );
}