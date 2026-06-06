package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "invoices")
@Data
public class Invoice {

    @Id
    private String invoiceNumber;

    // --- Legacy e-Commerce Fields ---
    @ManyToOne
    private SalesOrder order;
    @ManyToOne
    private Customer customer;
    
    private Double discount;
    private String currency;
    private LocalDate issueDate;
    private LocalDate paidDate;
    private InvoiceStatus status;
    private String pdfPath;

    // --- New ERP Fields ---
    private String jobNo;
    private String clientName;
    private LocalDate invoiceDate;
    private LocalDate dueDate;
    private String type;
    
    private Double subtotal;
    private Double taxAmount; // Unifies both VAT and Tax
    private Double totalAmount;
    private Double paidAmount;
    private String pdfUrl;

    public enum InvoiceStatus {
        DRAFT, SENT, PAID, OVERDUE, CANCELLED
    }
}
