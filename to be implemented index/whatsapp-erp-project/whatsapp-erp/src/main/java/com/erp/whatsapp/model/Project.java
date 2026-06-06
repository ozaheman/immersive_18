package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "projects")
@Data
public class Project {

    @Id
    private String jobNo;

    private String clientName;
    private String projectDescription;
    private String plotNo;
    private String projectStatus;
    private String assignedDepartment;
    
    // Cloud Integration references
    private String driveFolderId;
    private String oneDriveFolderId;
    
    // Financials
    private Double projectValue;
    private Double builtUpArea;
    private LocalDate agreementDate;
    
    // Optional metrics
    private Double projectProgress; // e.g. 0-100
}
