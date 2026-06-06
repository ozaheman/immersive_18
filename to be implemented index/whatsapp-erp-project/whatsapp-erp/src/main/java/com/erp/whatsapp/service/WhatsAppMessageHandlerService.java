package com.erp.whatsapp.service;

import com.erp.whatsapp.dto.WhatsAppSendDto;
import com.erp.whatsapp.dto.WhatsAppWebhookDto;
import com.erp.whatsapp.model.*;
import com.erp.whatsapp.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Processes all inbound WhatsApp messages.
 * Performs ERP lookups, keyword routing, and auto-replies.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WhatsAppMessageHandlerService {

    private final CustomerRepository customerRepo;
    private final SalesOrderRepository orderRepo;
    private final WhatsAppMessageRepository messageRepo;
    private final ProductRepository productRepo;
    private final WhatsAppApiService apiService;
    private final InvoiceService invoiceService;
    private final ProjectService projectService;

    // ─── Entry point for all inbound messages ────────────────────────────────

    @Transactional
    public void handleInbound(WhatsAppWebhookDto.Message message, String senderName) {
        String phone = normalizePhone(message.getFrom());
        String text = extractText(message);

        log.info("Inbound WhatsApp from {} ({}): {}", phone, senderName, text);

        // 1. Persist the message
        WhatsAppMessage saved = persistInbound(message, phone, text, senderName);

        // 2. Mark as read
        apiService.markAsRead(message.getId());

        // 3. Look up or auto-register customer
        Customer customer = resolveCustomer(phone, senderName);
        saved.setCustomer(customer);
        messageRepo.save(saved);

        // 4. Update last contact timestamp
        customer.setLastWhatsappMessage(LocalDateTime.now());
        customer.setWhatsappSessionActive(true);
        customerRepo.save(customer);

        // 5. Route by message type / keyword
        if ("interactive".equals(message.getType())) {
            handleInteractiveReply(customer, message);
        } else if ("document".equals(message.getType()) || "image".equals(message.getType())) {
            handleMediaMessage(customer, message);
        } else {
            handleTextRouting(customer, text);
        }
    }

    // ─── Keyword routing ─────────────────────────────────────────────────────

    private void handleTextRouting(Customer customer, String text) {
        if (text == null) {
            sendWelcome(customer);
            return;
        }
        String lower = text.trim().toLowerCase();

        if (isGreeting(lower)) {
            sendWelcome(customer);
        } else if (lower.contains("order") && (lower.contains("status") || lower.contains("track"))) {
            handleOrderStatus(customer);
        } else if (lower.contains("invoice") || lower.contains("bill")) {
            handleInvoiceRequest(customer);
        } else if (lower.contains("pay") && (lower.contains("link") || lower.contains("how"))) {
            handlePaymentLink(customer);
        } else if (lower.contains("stock") || lower.contains("availability") || lower.contains("available")) {
            handleStockQuery(customer, text);
        } else if (lower.contains("catalogue") || lower.contains("catalog") || lower.contains("products") || lower.contains("price")) {
            handleCatalogueRequest(customer);
        } else if (lower.contains("rfi") || lower.contains("submittal")) {
            handleSiteQuery(customer, text);
        } else if (lower.contains("project") || lower.contains("progress")) {
            handleProjectQuery(customer, text);
        } else if (lower.contains("help") || lower.equals("menu") || lower.equals("hi") || lower.equals("hello")) {
            sendMainMenu(customer);
        } else if (lower.contains("agent") || lower.contains("human") || lower.contains("support")) {
            handleAgentRequest(customer);
        } else if (lower.matches("^\\d+$")) {
            // User might be replying with a number for a menu option
            handleMenuSelection(customer, Integer.parseInt(lower));
        } else {
            // Default: show menu
            sendMainMenu(customer);
        }
    }

    // ─── Order Status ─────────────────────────────────────────────────────────

    private void handleOrderStatus(Customer customer) {
        List<SalesOrder> orders = orderRepo.findByCustomerIdOrderByCreatedAtDesc(customer.getId());

        if (orders.isEmpty()) {
            apiService.sendTextMessage(customer.getPhone(),
                "Hi " + customer.getName() + "! We couldn't find any orders linked to your account. " +
                "Please contact us or create your first order. 📦");
            return;
        }

        SalesOrder latest = orders.get(0);
        String statusEmoji = getStatusEmoji(latest.getStatus());

        String reply = String.format(
            "📦 *Order Update for %s*\n\n" +
            "Order #: *%s*\n" +
            "Status: %s %s\n" +
            "Payment: %s\n" +
            "Total: *%s %.2f*\n" +
            "Date: %s",
            customer.getName(),
            latest.getOrderNumber(),
            statusEmoji, formatStatus(latest.getStatus()),
            formatPaymentStatus(latest.getPaymentStatus()),
            latest.getCurrency(), latest.getTotalAmount(),
            latest.getOrderDate()
        );

        if (latest.getTrackingNumber() != null) {
            reply += "\n🚚 Tracking: *" + latest.getTrackingNumber() + "*";
            if (latest.getCourierName() != null) reply += " (" + latest.getCourierName() + ")";
        }

        apiService.sendTextMessage(customer.getPhone(), reply);

        // Offer more options if there are multiple orders
        if (orders.size() > 1) {
            apiService.sendInteractiveButtons(
                customer.getPhone(),
                "More Options",
                "Would you like to see all your orders or need any other help?",
                "ERP Customer Portal",
                List.of(
                    new WhatsAppSendDto.InteractiveButton("all_orders", "All Orders"),
                    new WhatsAppSendDto.InteractiveButton("invoice_req", "Get Invoice"),
                    new WhatsAppSendDto.InteractiveButton("main_menu", "Main Menu")
                )
            );
        }
    }

    // ─── Project Query ────────────────────────────────────────────────────────

    private void handleProjectQuery(Customer customer) {
         // Placeholder for full logic
         apiService.sendTextMessage(customer.getPhone(),
             "🏗️ *Project Updates*\nWe are currently fetching the latest schedule and progress " +
             "for your projects from the UrbanAxis Site Dashboard. Please reply with your Project ID / Job No if known.");
    }
    
    private void handleProjectQuery(Customer customer, String text) {
         // Identify if a job number was passed
         handleProjectQuery(customer);
    }
    
    // ─── Site Queries (RFI, RFM) ────────────────────────────────────────────────────────

    private void handleSiteQuery(Customer customer, String text) {
         // Placeholder for full logic
         apiService.sendTextMessage(customer.getPhone(),
             "👷 *Site Management*\nIt looks like you're querying about RFIs or Submittals. " +
             "Please reply with the exact RFI Number or Job Number.");
    }

    // ─── Invoice Request ──────────────────────────────────────────────────────

    private void handleInvoiceRequest(Customer customer) {
        Optional<SalesOrder> latestOrder = orderRepo.findFirstByCustomerIdOrderByCreatedAtDesc(customer.getId());

        if (latestOrder.isEmpty()) {
            apiService.sendTextMessage(customer.getPhone(),
                "No orders found to generate an invoice. Please place an order first.");
            return;
        }

        apiService.sendTextMessage(customer.getPhone(),
            "🧾 Generating your invoice... Please wait a moment.");

        try {
            String invoiceUrl = invoiceService.generateAndUploadInvoice(latestOrder.get());
            String invoiceNumber = "INV-" + latestOrder.get().getOrderNumber().replace("ORD-", "");

            apiService.sendDocument(
                customer.getPhone(),
                invoiceUrl,
                invoiceNumber + ".pdf",
                "Your invoice " + invoiceNumber + " for order " + latestOrder.get().getOrderNumber() +
                ". Total: " + latestOrder.get().getCurrency() + " " + latestOrder.get().getTotalAmount()
            );
        } catch (Exception e) {
            log.error("Failed to generate invoice for customer {}: {}", customer.getId(), e.getMessage());
            apiService.sendTextMessage(customer.getPhone(),
                "Sorry, we couldn't generate your invoice right now. Our team will send it to you shortly.");
        }
    }

    // ─── Payment Link ─────────────────────────────────────────────────────────

    private void handlePaymentLink(Customer customer) {
        Optional<SalesOrder> latestOrder = orderRepo.findFirstByCustomerIdOrderByCreatedAtDesc(customer.getId());

        if (latestOrder.isPresent() && latestOrder.get().getPaymentStatus() != SalesOrder.PaymentStatus.PAID) {
            SalesOrder order = latestOrder.get();
            // In production, generate a real payment gateway link
            String paymentLink = "https://pay.yourcompany.com/" + order.getOrderNumber().toLowerCase();

            String message = String.format(
                "💳 *Payment for Order %s*\n\nAmount Due: *%s %.2f*\n\nClick the link below to pay securely:\n%s\n\n_Link valid for 24 hours._",
                order.getOrderNumber(), order.getCurrency(), order.getTotalAmount(), paymentLink
            );
            apiService.sendTextMessage(customer.getPhone(), message);
        } else {
            apiService.sendTextMessage(customer.getPhone(),
                "✅ Your account is all clear — no outstanding payments. Thank you!");
        }
    }

    // ─── Stock Query ──────────────────────────────────────────────────────────

    private void handleStockQuery(Customer customer, String text) {
        // Try to extract product name from message
        List<Product> products = productRepo.findByStatus(Product.ProductStatus.ACTIVE);

        StringBuilder reply = new StringBuilder("📋 *Current Stock Availability:*\n\n");
        int count = 0;
        for (Product p : products) {
            if (count >= 10) break; // limit to 10 items
            String available = p.getAvailableStock() > 0
                ? "✅ " + p.getAvailableStock() + " " + p.getUnit() + " available"
                : "❌ Out of stock";
            reply.append(String.format("• *%s* (%s)\n  %s | %s %.2f\n\n",
                p.getName(), p.getSku(), available, "AED", p.getPrice()));
            count++;
        }

        if (count == 0) {
            reply.append("No products found. Please contact us for availability.");
        }

        apiService.sendTextMessage(customer.getPhone(), reply.toString());
    }

    // ─── Catalogue Request ────────────────────────────────────────────────────

    private void handleCatalogueRequest(Customer customer) {
        // In production, link to your actual catalogue PDF or web catalogue
        String catalogueUrl = "https://yourcompany.com/catalogue-2024.pdf";
        apiService.sendDocument(customer.getPhone(), catalogueUrl,
            "Product-Catalogue-2024.pdf",
            "📋 Our latest product catalogue with full pricing. Contact us to place an order!");
    }

    // ─── Welcome & Menu ───────────────────────────────────────────────────────

    private void sendWelcome(Customer customer) {
        String greeting = "👋 Hello *" + customer.getName() + "*! Welcome to our customer support.\n\n";
        apiService.sendTextMessage(customer.getPhone(), greeting);
        sendMainMenu(customer);
    }

    private void sendMainMenu(Customer customer) {
        apiService.sendInteractiveButtons(
            customer.getPhone(),
            "📋 How can we help you?",
            "Please choose an option below:",
            "Powered by ERP System",
            List.of(
                new WhatsAppSendDto.InteractiveButton("order_status", "📦 Order Status"),
                new WhatsAppSendDto.InteractiveButton("invoice_req", "🧾 Get Invoice"),
                new WhatsAppSendDto.InteractiveButton("talk_agent", "👤 Talk to Agent")
            )
        );
    }

    // ─── Interactive Reply Handler ─────────────────────────────────────────────

    private void handleInteractiveReply(Customer customer, WhatsAppWebhookDto.Message message) {
        String buttonId = null;
        if (message.getInteractive() != null && message.getInteractive().getButtonReply() != null) {
            buttonId = message.getInteractive().getButtonReply().getId();
        }
        if (buttonId == null) return;

        switch (buttonId) {
            case "order_status" -> handleOrderStatus(customer);
            case "invoice_req"  -> handleInvoiceRequest(customer);
            case "all_orders"   -> handleAllOrders(customer);
            case "talk_agent"   -> handleAgentRequest(customer);
            case "main_menu"    -> sendMainMenu(customer);
            default             -> sendMainMenu(customer);
        }
    }

    // ─── All Orders ───────────────────────────────────────────────────────────

    private void handleAllOrders(Customer customer) {
        List<SalesOrder> orders = orderRepo.findByCustomerIdOrderByCreatedAtDesc(customer.getId());
        if (orders.isEmpty()) {
            apiService.sendTextMessage(customer.getPhone(), "No orders found on your account.");
            return;
        }
        StringBuilder sb = new StringBuilder("📦 *Your Orders:*\n\n");
        for (SalesOrder o : orders) {
            sb.append(String.format("%s *%s* — %s %s (%.2f)\n",
                getStatusEmoji(o.getStatus()), o.getOrderNumber(),
                formatStatus(o.getStatus()), o.getCurrency(), o.getTotalAmount()));
        }
        apiService.sendTextMessage(customer.getPhone(), sb.toString());
    }

    // ─── Agent Request ────────────────────────────────────────────────────────

    private void handleAgentRequest(Customer customer) {
        apiService.sendTextMessage(customer.getPhone(),
            "👤 Connecting you with a customer support agent...\n\n" +
            "Our team is available Sun-Thu, 9am–6pm GST.\n" +
            "Average response time: *under 15 minutes*.\n\n" +
            "While you wait, feel free to check your order status or invoice above.");
        log.info("Agent requested by customer: {} ({})", customer.getName(), customer.getPhone());
        // In production: notify agents via webhook, email, or Slack integration
    }

    // ─── Media Message ────────────────────────────────────────────────────────

    private void handleMediaMessage(Customer customer, WhatsAppWebhookDto.Message message) {
        apiService.sendTextMessage(customer.getPhone(),
            "📎 Thanks for sending the file! Our team will review it and get back to you shortly.");
        log.info("Media message received from customer: {}", customer.getPhone());
    }

    // ─── Menu Selection by Number ─────────────────────────────────────────────

    private void handleMenuSelection(Customer customer, int option) {
        switch (option) {
            case 1 -> handleOrderStatus(customer);
            case 2 -> handleInvoiceRequest(customer);
            case 3 -> handlePaymentLink(customer);
            case 4 -> handleStockQuery(customer, "");
            default -> sendMainMenu(customer);
        }
    }

    // ─── Customer Resolution ──────────────────────────────────────────────────

    private Customer resolveCustomer(String phone, String name) {
        return customerRepo.findByPhone(phone).orElseGet(() -> {
            log.info("Auto-registering new customer from WhatsApp: {} ({})", name, phone);
            Customer c = new Customer();
            c.setPhone(phone);
            c.setName(name != null ? name : "Unknown");
            c.setCustomerCode("CUST-WA-" + System.currentTimeMillis());
            c.setWhatsappOptedIn(true);
            c.setStatus(Customer.CustomerStatus.PROSPECT);
            return customerRepo.save(c);
        });
    }

    // ─── Persist Inbound ──────────────────────────────────────────────────────

    private WhatsAppMessage persistInbound(WhatsAppWebhookDto.Message message, String phone, String text, String senderName) {
        WhatsAppMessage msg = new WhatsAppMessage();
        msg.setWaMessageId(message.getId());
        msg.setFromPhone(phone);
        msg.setDirection(WhatsAppMessage.Direction.INBOUND);
        msg.setContent(text);
        msg.setStatus(WhatsAppMessage.MessageStatus.DELIVERED);
        msg.setCreatedAt(LocalDateTime.now());

        switch (message.getType()) {
            case "text"      -> msg.setType(WhatsAppMessage.MessageType.TEXT);
            case "image"     -> msg.setType(WhatsAppMessage.MessageType.IMAGE);
            case "document"  -> msg.setType(WhatsAppMessage.MessageType.DOCUMENT);
            case "audio"     -> msg.setType(WhatsAppMessage.MessageType.AUDIO);
            case "video"     -> msg.setType(WhatsAppMessage.MessageType.VIDEO);
            case "interactive" -> msg.setType(WhatsAppMessage.MessageType.INTERACTIVE);
            default          -> msg.setType(WhatsAppMessage.MessageType.TEXT);
        }

        return messageRepo.save(msg);
    }

    // ─── Utility ──────────────────────────────────────────────────────────────

    private String extractText(WhatsAppWebhookDto.Message message) {
        if (message.getText() != null) return message.getText().getBody();
        if (message.getInteractive() != null && message.getInteractive().getButtonReply() != null)
            return message.getInteractive().getButtonReply().getTitle();
        if (message.getInteractive() != null && message.getInteractive().getListReply() != null)
            return message.getInteractive().getListReply().getTitle();
        return null;
    }

    private String normalizePhone(String phone) {
        // Ensure E.164 format with leading +
        if (phone != null && !phone.startsWith("+")) return "+" + phone;
        return phone;
    }

    private boolean isGreeting(String text) {
        return text.matches("(hi|hello|hey|salaam|marhaba|good morning|good afternoon|good evening|start|begin).*");
    }

    private String getStatusEmoji(SalesOrder.OrderStatus status) {
        return switch (status) {
            case DRAFT       -> "📝";
            case CONFIRMED   -> "✅";
            case PROCESSING  -> "⚙️";
            case SHIPPED     -> "🚚";
            case DELIVERED   -> "📦";
            case CANCELLED   -> "❌";
            case RETURNED    -> "🔄";
        };
    }

    private String formatStatus(SalesOrder.OrderStatus status) {
        return status.name().charAt(0) + status.name().substring(1).toLowerCase();
    }

    private String formatPaymentStatus(SalesOrder.PaymentStatus status) {
        return switch (status) {
            case PAID    -> "✅ Paid";
            case PENDING -> "⏳ Pending";
            case PARTIAL -> "🔶 Partial";
            case OVERDUE -> "🔴 Overdue";
            default      -> status.name();
        };
    }
}
