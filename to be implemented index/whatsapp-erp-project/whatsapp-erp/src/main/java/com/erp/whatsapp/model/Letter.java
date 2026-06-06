package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "letters")
@Data
public class Letter {

    @Id
    private String letterRef;

    private String jobNo;
    private String subject;
    private String recipient;
    private String sender;
    
    private LocalDate dateSent;
    private String type; // Incoming, Outgoing, Internal Memo
    
    private String body;
    private String pdfUrl; // Cloud file link
}
