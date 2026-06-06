package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "material_approvals")
@Data
public class MaterialApproval {

    @Id
    private String referenceNo;

    private String jobNo;
    private String materialDescription;
    private String supplier;
    private String manufacturer;
    
    private LocalDate submissionDate;
    private String status; // Approved, Approved with comments, Rejected
    private LocalDate actionDate;
    
    private String comments;
    private String driveFileId;
}
