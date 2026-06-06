package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "payment_certificates")
@Data
public class PaymentCertificate {

    @Id
    private String certNo;

    private String jobNo;
    private String contractorName;
    private LocalDate certDate;
    
    private String status; // Pending, Approved, Paid
    
    private Double totalWorkDone;
    private Double previousCertified;
    private Double currentCertified;
    
    private Double retentionAmount;
    private Double netPayable;
    
    // Optional URL linking to the PDF document
    private String pdfUrl;
}
