package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.SalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {
    Optional<SalesOrder> findByOrderNumber(String orderNumber);
    List<SalesOrder> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    Optional<SalesOrder> findFirstByCustomerIdOrderByCreatedAtDesc(Long customerId);

    @Query("SELECT o FROM SalesOrder o WHERE o.paymentStatus = 'OVERDUE'")
    List<SalesOrder> findOverdueOrders();

    @Query("SELECT o FROM SalesOrder o WHERE o.whatsappNotified = false AND o.status = 'CONFIRMED'")
    List<SalesOrder> findUnnotifiedOrders();
}
