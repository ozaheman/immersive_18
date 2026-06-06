package com.erp.whatsapp.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "whatsapp_messages")
@Data
@NoArgsConstructor
public class WhatsAppMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "wa_message_id", unique = true)
    private String waMessageId; // WhatsApp's own message ID

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @Column(nullable = false)
    private String fromPhone;

    @Column(nullable = false)
    private String toPhone;

    @Enumerated(EnumType.STRING)
    private Direction direction; // INBOUND or OUTBOUND

    @Enumerated(EnumType.STRING)
    private MessageType type = MessageType.TEXT;

    @Column(columnDefinition = "TEXT")
    private String content;

    private String mediaUrl;
    private String mediaCaption;
    private String templateName;

    @Enumerated(EnumType.STRING)
    private MessageStatus status = MessageStatus.SENT;

    // ERP context
    @Column(name = "erp_action_taken")
    private String erpActionTaken; // e.g. "ORDER_LOOKUP", "INVOICE_SENT"

    @Column(name = "linked_order_id")
    private Long linkedOrderId;

    @Column(name = "linked_invoice_id")
    private Long linkedInvoiceId;

    @Column(name = "agent_id")
    private Long agentId; // ERP user who sent the message

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Direction {
        INBOUND, OUTBOUND
    }

    public enum MessageType {
        TEXT, IMAGE, DOCUMENT, AUDIO, VIDEO, LOCATION, TEMPLATE, INTERACTIVE
    }

    public enum MessageStatus {
        SENT, DELIVERED, READ, FAILED
    }
}
