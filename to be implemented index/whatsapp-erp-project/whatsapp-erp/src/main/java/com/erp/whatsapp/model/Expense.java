package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "expenses")
@Data
public class Expense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String category; // Office, Material, Payroll
    private String description;
    private LocalDate dateIncurred;
    private Double amount;
    private String paymentMethod;
    private String status; // Paid, Pending
    private String jobNo; // Optional, might be tied to a specific project
}
