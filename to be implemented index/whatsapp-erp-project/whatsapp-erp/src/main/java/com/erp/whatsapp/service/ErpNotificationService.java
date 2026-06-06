package com.erp.whatsapp.service;

import com.erp.whatsapp.model.Customer;
import com.erp.whatsapp.model.SalesOrder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Triggered by ERP business events to notify customers via WhatsApp.
 * Call these methods from your ERP event handlers or REST endpoints.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ErpNotificationService {

    private final WhatsAppApiService apiService;

    // ─── Order Events ─────────────────────────────────────────────────────────

    public void notifyOrderConfirmed(SalesOrder order) {
        Customer c = order.getCustomer();
        if (!isNotifiable(c)) return;

        String msg = String.format(
            "✅ *Order Confirmed!*\n\n" +
            "Hi %s, your order has been confirmed.\n\n" +
            "📋 Order #: *%s*\n" +
            "💰 Total: *%s %.2f*\n" +
            "📅 Expected Delivery: *%s*\n\n" +
            "We'll notify you when it ships. Thank you for your order! 🙏",
            c.getName(), order.getOrderNumber(),
            order.getCurrency(), order.getTotalAmount(),
            order.getDeliveryDate() != null ? order.getDeliveryDate().toString() : "TBD"
        );

        apiService.sendTextMessage(c.getPhone(), msg);
        log.info("Order confirmation sent to {}", c.getPhone());
    }

    public void notifyOrderShipped(SalesOrder order) {
        Customer c = order.getCustomer();
        if (!isNotifiable(c)) return;

        String msg = String.format(
            "🚚 *Your Order Has Shipped!*\n\n" +
            "Hi %s, great news — your order is on its way!\n\n" +
            "📦 Order #: *%s*\n" +
            "🏷️ Courier: *%s*\n" +
            "📍 Tracking #: *%s*\n\n" +
            "Expected delivery: *%s*\n\n" +
            "Reply *STATUS* anytime to check your order. 📲",
            c.getName(), order.getOrderNumber(),
            order.getCourierName() != null ? order.getCourierName() : "Our Delivery Partner",
            order.getTrackingNumber() != null ? order.getTrackingNumber() : "Will be updated shortly",
            order.getDeliveryDate() != null ? order.getDeliveryDate() : "2-3 business days"
        );

        apiService.sendTextMessage(c.getPhone(), msg);
    }

    public void notifyOrderDelivered(SalesOrder order) {
        Customer c = order.getCustomer();
        if (!isNotifiable(c)) return;

        String msg = String.format(
            "📦 *Order Delivered!*\n\n" +
            "Hi %s, your order *%s* has been delivered. We hope you love it!\n\n" +
            "⭐ How was your experience? Reply with a number:\n" +
            "1️⃣ Excellent\n2️⃣ Good\n3️⃣ Average\n4️⃣ Poor\n\n" +
            "Thank you for choosing us! 🙏",
            c.getName(), order.getOrderNumber()
        );

        apiService.sendTextMessage(c.getPhone(), msg);
    }

    public void notifyOrderCancelled(SalesOrder order, String reason) {
        Customer c = order.getCustomer();
        if (!isNotifiable(c)) return;

        String msg = String.format(
            "❌ *Order Cancelled*\n\n" +
            "Hi %s, unfortunately your order *%s* has been cancelled.\n\n" +
            "Reason: %s\n\n" +
            "If a payment was made, a refund will be processed within 5-7 business days.\n" +
            "For queries, reply *HELP* or contact us at %s.",
            c.getName(), order.getOrderNumber(),
            reason != null ? reason : "As per your request",
            "support@yourcompany.com"
        );

        apiService.sendTextMessage(c.getPhone(), msg);
    }

    // ─── Payment Events ───────────────────────────────────────────────────────

    public void notifyPaymentReceived(SalesOrder order, double amount) {
        Customer c = order.getCustomer();
        if (!isNotifiable(c)) return;

        String msg = String.format(
            "💳 *Payment Received*\n\n" +
            "Hi %s, we've received your payment.\n\n" +
            "✅ Amount: *%s %.2f*\n" +
            "📋 Order #: *%s*\n" +
            "🧾 Invoice will be sent shortly.\n\n" +
            "Thank you! 🙏",
            c.getName(), order.getCurrency(), amount, order.getOrderNumber()
        );

        apiService.sendTextMessage(c.getPhone(), msg);
    }

    public void notifyPaymentOverdue(SalesOrder order) {
        Customer c = order.getCustomer();
        if (!isNotifiable(c)) return;

        String msg = String.format(
            "⚠️ *Payment Reminder*\n\n" +
            "Hi %s, this is a friendly reminder that payment for order *%s* is overdue.\n\n" +
            "💰 Amount Due: *%s %.2f*\n\n" +
            "Please reply *PAY* to receive a payment link, or contact our accounts team.\n" +
            "📧 accounts@yourcompany.com",
            c.getName(), order.getOrderNumber(),
            order.getCurrency(), order.getTotalAmount()
        );

        apiService.sendTextMessage(c.getPhone(), msg);
    }

    // ─── Inventory Events ─────────────────────────────────────────────────────

    public void notifyLowStock(String productName, String sku, int currentStock) {
        // Internal notification — log or notify procurement team
        log.warn("LOW STOCK ALERT: {} (SKU: {}) — only {} units remaining.", productName, sku, currentStock);
        // Could send to internal WhatsApp group or Slack
    }

    // ─── Custom Broadcast ─────────────────────────────────────────────────────

    public void sendCustomMessage(Customer customer, String message) {
        if (!isNotifiable(customer)) return;
        apiService.sendTextMessage(customer.getPhone(), message);
        log.info("Custom message sent to {}", customer.getPhone());
    }

    // ─── Utility ──────────────────────────────────────────────────────────────

    private boolean isNotifiable(Customer customer) {
        if (customer == null) return false;
        if (customer.getPhone() == null || customer.getPhone().isBlank()) return false;
        if (!customer.isWhatsappOptedIn()) {
            log.warn("Customer {} has not opted in to WhatsApp notifications.", customer.getId());
            return false;
        }
        if (customer.getStatus() == Customer.CustomerStatus.BLOCKED) return false;
        return true;
    }
}
