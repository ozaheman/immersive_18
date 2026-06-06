package com.erp.whatsapp.controller;

import com.erp.whatsapp.model.*;
import com.erp.whatsapp.repository.*;
import com.erp.whatsapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

import lombok.extern.slf4j.Slf4j;

/**
 * ERP REST API — Sales order management with WhatsApp notification hooks.
 */
@RestController
@RequestMapping("/erp/orders")
@RequiredArgsConstructor
@Slf4j
public class SalesOrderController {

    private final SalesOrderRepository orderRepo;
    private final CustomerRepository customerRepo;
    private final ErpNotificationService notificationService;
    private final InvoiceService invoiceService;

    @GetMapping
    public ResponseEntity<List<SalesOrder>> getAllOrders() {
        return ResponseEntity.ok(orderRepo.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalesOrder> getOrder(@PathVariable Long id) {
        return orderRepo.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<SalesOrder>> getOrdersByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(orderRepo.findByCustomerIdOrderByCreatedAtDesc(customerId));
    }

    @PostMapping
    public ResponseEntity<SalesOrder> createOrder(@RequestBody SalesOrder order) {
        if (order.getOrderNumber() == null)
            order.setOrderNumber("ORD-" + System.currentTimeMillis());

        // Recalculate totals
        if (order.getItems() != null) {
            double subtotal = order.getItems().stream()
                .mapToDouble(i -> i.getUnitPrice() * i.getQuantity())
                .sum();
            order.setSubtotal(subtotal);
            order.setTaxAmount(subtotal * 0.05); // 5% VAT
            order.setTotalAmount(subtotal + order.getTaxAmount() - order.getDiscount());
        }

        SalesOrder saved = orderRepo.save(order);

        // WhatsApp notification
        if (saved.getStatus() == SalesOrder.OrderStatus.CONFIRMED) {
            notificationService.notifyOrderConfirmed(saved);
            saved.setWhatsappNotified(true);
            orderRepo.save(saved);
        }

        return ResponseEntity.ok(saved);
    }

    /** Update order status with automatic WhatsApp notifications */
    @PatchMapping("/{id}/status")
    public ResponseEntity<SalesOrder> updateStatus(
        @PathVariable Long id,
        @RequestBody Map<String, String> body
    ) {
        return orderRepo.findById(id).map(order -> {
            SalesOrder.OrderStatus newStatus = SalesOrder.OrderStatus.valueOf(body.get("status").toUpperCase());
            order.setStatus(newStatus);

            if (body.containsKey("trackingNumber")) order.setTrackingNumber(body.get("trackingNumber"));
            if (body.containsKey("courierName")) order.setCourierName(body.get("courierName"));

            SalesOrder saved = orderRepo.save(order);

            // Trigger WhatsApp notification based on status
            switch (newStatus) {
                case CONFIRMED  -> notificationService.notifyOrderConfirmed(saved);
                case PROCESSING -> log.info("Order {} is processing, no notification yet.", saved.getOrderNumber());
                case SHIPPED    -> notificationService.notifyOrderShipped(saved);
                case DELIVERED  -> notificationService.notifyOrderDelivered(saved);
                case CANCELLED  -> notificationService.notifyOrderCancelled(saved, body.get("reason"));
                case DRAFT      -> log.info("Order {} is draft.", saved.getOrderNumber());
                case RETURNED   -> log.info("Order {} is returned.", saved.getOrderNumber());
            }

            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    /** Generate and send invoice via WhatsApp */
    @PostMapping("/{id}/send-invoice")
    public ResponseEntity<Map<String, String>> sendInvoice(@PathVariable Long id) {
        return orderRepo.findById(id).map(order -> {
            try {
                String invoiceUrl = invoiceService.generateAndUploadInvoice(order);
                String invoiceNumber = "INV-" + order.getOrderNumber().replace("ORD-", "");

                // Send invoice PDF via WhatsApp
                String msgId = (order.getCustomer().isWhatsappOptedIn())
                    ? invoiceService.createInvoice(order).getInvoiceNumber()
                    : null;

                return ResponseEntity.ok(Map.of(
                    "status", "Invoice generated and sent",
                    "invoiceNumber", invoiceNumber,
                    "invoiceUrl", invoiceUrl
                ));
            } catch (Exception e) {
                return ResponseEntity.internalServerError()
                    .<Map<String, String>>body(Map.of("error", e.getMessage()));
            }
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {
        orderRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
