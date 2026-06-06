package com.erp.whatsapp.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "customers")
@Data
@NoArgsConstructor
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String customerCode; // e.g. CUST-10044

    @Column(nullable = false)
    private String name;

    @Column(unique = true)
    private String phone; // WhatsApp phone number in E.164 format: +971501234567

    @Column(unique = true)
    private String email;

    private String company;
    private String address;
    private String city;
    private String country;

    @Enumerated(EnumType.STRING)
    private CustomerStatus status = CustomerStatus.ACTIVE;

    @Column(name = "whatsapp_opted_in")
    private boolean whatsappOptedIn = false;

    @Column(name = "whatsapp_session_active")
    private boolean whatsappSessionActive = false;

    @Column(name = "last_whatsapp_message")
    private LocalDateTime lastWhatsappMessage;

    @Column(name = "credit_limit")
    private Double creditLimit = 0.0;

    @Column(name = "outstanding_balance")
    private Double outstandingBalance = 0.0;

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<SalesOrder> orders;

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<WhatsAppMessage> messages;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public enum CustomerStatus {
        ACTIVE, INACTIVE, BLOCKED, PROSPECT
    }
}
