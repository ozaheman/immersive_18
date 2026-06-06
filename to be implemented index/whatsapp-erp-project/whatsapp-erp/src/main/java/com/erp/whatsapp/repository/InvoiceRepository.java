package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, String> {
    // New ERP methods
    List<Invoice> findByJobNo(String jobNo);
    List<Invoice> findByStatus(Invoice.InvoiceStatus status);

    // Legacy methods
    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);
    
    @Query("SELECT i FROM Invoice i WHERE i.status = com.erp.whatsapp.model.Invoice.InvoiceStatus.OVERDUE")
    List<Invoice> findOverdueInvoices();
}
