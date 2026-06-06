package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "hr_documents")
@Data
public class HrDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String employeeId;
    private String documentType; // Passport, Visa, Emirates ID, Contract
    private String documentName;
    
    private LocalDate issueDate;
    private LocalDate expiryDate;
    
    private String driveFileId; // Reference to cloud storage
    
    private String status; // Valid, Expiring Soon, Expired
}
