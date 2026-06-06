package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "boq_items")
@Data
public class BoqItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String jobNo;
    private String itemCode;
    private String description;
    private String unit;
    
    private Double quantity;
    private Double unitRate;
    private Double totalAmount;
    
    private String variationStatus; // Approved, Pending, N/A
}
