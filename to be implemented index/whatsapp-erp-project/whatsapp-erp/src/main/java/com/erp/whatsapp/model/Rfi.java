package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "rfis")
@Data
public class Rfi {

    @Id
    private String rfiNo;

    private String jobNo;
    private String subject;
    private String discipline; // Architecture, Structure, MEP
    private String raisedBy;
    private LocalDate raisedDate;
    
    private String status; // Open, Closed, Under Review
    private String response;
    
    private LocalDate responseDate;
    private String respondedBy;

    private String pdfUrl;
}
