package com.erp.whatsapp.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "sales_orders")
@Data
@NoArgsConstructor
public class SalesOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String orderNumber; // e.g. ORD-2024-8841

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Enumerated(EnumType.STRING)
    private OrderStatus status = OrderStatus.DRAFT;

    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    @Enumerated(EnumType.STRING)
    private FulfillmentStatus fulfillmentStatus = FulfillmentStatus.PENDING;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private List<OrderItem> items;

    private Double subtotal = 0.0;
    private Double taxAmount = 0.0;
    private Double discount = 0.0;
    private Double totalAmount = 0.0;

    private String currency = "AED";
    private String notes;

    @Column(name = "order_date")
    private LocalDate orderDate = LocalDate.now();

    @Column(name = "delivery_date")
    private LocalDate deliveryDate;

    @Column(name = "delivery_address")
    private String deliveryAddress;

    // Tracking
    private String trackingNumber;
    private String courierName;

    // WhatsApp integration
    @Column(name = "whatsapp_notified")
    private boolean whatsappNotified = false;

    @Column(name = "created_from_whatsapp")
    private boolean createdFromWhatsapp = false;

    @Column(name = "whatsapp_chat_id")
    private String whatsappChatId;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public enum OrderStatus {
        DRAFT, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED, RETURNED
    }

    public enum PaymentStatus {
        PENDING, PARTIAL, PAID, REFUNDED, OVERDUE
    }

    public enum FulfillmentStatus {
        PENDING, PICKING, PACKED, DISPATCHED, DELIVERED, FAILED
    }
}
