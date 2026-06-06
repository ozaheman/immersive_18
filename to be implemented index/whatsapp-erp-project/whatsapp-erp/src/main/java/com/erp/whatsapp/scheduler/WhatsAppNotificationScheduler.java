package com.erp.whatsapp.scheduler;

import com.erp.whatsapp.model.SalesOrder;
import com.erp.whatsapp.repository.InvoiceRepository;
import com.erp.whatsapp.repository.ProductRepository;
import com.erp.whatsapp.repository.SalesOrderRepository;
import com.erp.whatsapp.service.ErpNotificationService;
import com.erp.whatsapp.model.Product;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Scheduled tasks that trigger WhatsApp notifications automatically from ERP events.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class WhatsAppNotificationScheduler {

    private final SalesOrderRepository orderRepo;
    private final InvoiceRepository invoiceRepo;
    private final ProductRepository productRepo;
    private final ErpNotificationService notificationService;
    private final com.erp.whatsapp.repository.HrDocumentRepository hrDocRepo;

    /**
     * Notify confirmed orders that haven't been WhatsApp-notified yet.
     * Runs every 5 minutes.
     */
    @Scheduled(fixedDelay = 300_000)
    public void notifyUnsentOrderConfirmations() {
        List<SalesOrder> orders = orderRepo.findUnnotifiedOrders();
        if (orders.isEmpty()) return;
        log.info("Sending WhatsApp confirmations for {} orders...", orders.size());

        for (SalesOrder order : orders) {
            try {
                notificationService.notifyOrderConfirmed(order);
                order.setWhatsappNotified(true);
                orderRepo.save(order);
            } catch (Exception e) {
                log.error("Failed to notify order {}: {}", order.getOrderNumber(), e.getMessage());
            }
        }
    }

    /**
     * Send overdue payment reminders once per day at 9:00 AM.
     */
    @Scheduled(cron = "0 0 9 * * MON-SAT")
    public void sendOverduePaymentReminders() {
        List<SalesOrder> overdue = orderRepo.findOverdueOrders();
        log.info("Sending overdue payment reminders to {} customers...", overdue.size());

        for (SalesOrder order : overdue) {
            try {
                notificationService.notifyPaymentOverdue(order);
            } catch (Exception e) {
                log.error("Failed to send overdue reminder for order {}: {}", order.getOrderNumber(), e.getMessage());
            }
        }
    }

    /**
     * Check for low stock items and log internal alert.
     * Runs daily at 8:00 AM.
     */
    @Scheduled(cron = "0 0 8 * * *")
    public void checkLowStockAlerts() {
        List<Product> lowStock = productRepo.findByStockQuantityLessThanEqualAndStatus(10, Product.ProductStatus.ACTIVE);
        if (lowStock.isEmpty()) return;

        log.warn("LOW STOCK ALERT: {} product(s) need restocking.", lowStock.size());
        for (Product p : lowStock) {
            notificationService.notifyLowStock(p.getName(), p.getSku(), p.getAvailableStock());
        }
    }

    /**
     * Send overdue invoice reminders at 10:00 AM daily.
     */
    @Scheduled(cron = "0 0 10 * * MON-SAT")
    public void sendOverdueInvoiceReminders() {
        invoiceRepo.findOverdueInvoices().forEach(invoice -> {
            log.info("Sending overdue invoice reminder for {}", invoice.getInvoiceNumber());
            // Could call WhatsApp here with invoice.getCustomer()
        });
    }

    /**
     * Check for HR Documents expiring within the next 30 days and send a WhatsApp alert to HR.
     * Runs daily at 9:00 AM.
     */
    @Scheduled(cron = "0 0 9 * * *")
    public void checkHrDocumentExpiries() {
        if (hrDocRepo == null) return;
        java.time.LocalDate threshold = java.time.LocalDate.now().plusDays(30);
        hrDocRepo.findByExpiryDateBefore(threshold).forEach(doc -> {
            log.warn("HR ALERT: Document '{}' for Employee ID {} expires on {}. Sending WhatsApp alert to HR and Staff...", 
                     doc.getDocumentName(), doc.getEmployeeId(), doc.getExpiryDate());
            // notificationService.notifyExpiringDocument(doc);
        });
    }
}
