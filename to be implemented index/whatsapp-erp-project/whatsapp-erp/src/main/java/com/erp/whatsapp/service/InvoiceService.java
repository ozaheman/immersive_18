package com.erp.whatsapp.service;

import com.erp.whatsapp.model.Invoice;
import com.erp.whatsapp.model.OrderItem;
import com.erp.whatsapp.model.SalesOrder;
import com.erp.whatsapp.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import java.util.UUID;

/**
 * Generates PDF invoices and stores them for WhatsApp delivery.
 * Uses simple HTML-to-text approach; swap iText7 library for rich PDFs in production.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class InvoiceService {

    @Value("${erp.file.upload.dir}")
    private String uploadDir;

    @Value("${erp.company.name}")
    private String companyName;

    @Value("${erp.company.address}")
    private String companyAddress;

    @Value("${erp.company.phone}")
    private String companyPhone;

    @Value("${erp.company.email}")
    private String companyEmail;

    private final InvoiceRepository invoiceRepo;

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd MMM yyyy");

    // ─── Generate Invoice from Order ──────────────────────────────────────────

    public Invoice createInvoice(SalesOrder order) {
        // Check if invoice already exists for this order
        Optional<Invoice> existing = invoiceRepo.findByInvoiceNumber("INV-" + order.getOrderNumber().replace("ORD-", ""));
        if (existing.isPresent()) return existing.get();

        Invoice invoice = new Invoice();
        invoice.setInvoiceNumber("INV-" + order.getOrderNumber().replace("ORD-", ""));
        invoice.setOrder(order);
        invoice.setCustomer(order.getCustomer());
        invoice.setSubtotal(order.getSubtotal());
        invoice.setTaxAmount(order.getTaxAmount());
        invoice.setDiscount(order.getDiscount());
        invoice.setTotalAmount(order.getTotalAmount());
        invoice.setCurrency(order.getCurrency());
        invoice.setIssueDate(LocalDate.now());
        invoice.setDueDate(LocalDate.now().plusDays(30));
        invoice.setStatus(Invoice.InvoiceStatus.SENT);

        return invoiceRepo.save(invoice);
    }

    // ─── Generate PDF and return public URL ───────────────────────────────────

    public String generateAndUploadInvoice(SalesOrder order) throws Exception {
        Invoice invoice = createInvoice(order);

        // Create upload directory
        Path dir = Paths.get(uploadDir);
        if (!Files.exists(dir)) Files.createDirectories(dir);

        String filename = invoice.getInvoiceNumber() + "-" + UUID.randomUUID().toString().substring(0, 8) + ".txt";
        Path filePath = dir.resolve(filename);

        // Generate invoice content (plain text; replace with iText7 for production PDF)
        String content = buildInvoiceText(invoice, order);
        Files.writeString(filePath, content);

        // Update invoice with path
        invoice.setPdfPath(filePath.toString());
        invoiceRepo.save(invoice);

        // In production: upload to S3/Azure Blob/GCS and return the public URL
        // For now, return a simulated public URL
        String publicUrl = "https://yourcompany.com/invoices/" + filename;
        log.info("Invoice generated: {} -> {}", invoice.getInvoiceNumber(), publicUrl);
        return publicUrl;
    }

    // ─── Build Invoice Text Content ───────────────────────────────────────────

    private String buildInvoiceText(Invoice invoice, SalesOrder order) {
        StringBuilder sb = new StringBuilder();
        String line = "=".repeat(60);
        String dashes = "-".repeat(60);

        sb.append(line).append("\n");
        sb.append("                    TAX INVOICE\n");
        sb.append(line).append("\n\n");

        sb.append("FROM:\n");
        sb.append(companyName).append("\n");
        sb.append(companyAddress).append("\n");
        sb.append("Tel: ").append(companyPhone).append("\n");
        sb.append("Email: ").append(companyEmail).append("\n\n");

        sb.append("TO:\n");
        sb.append(order.getCustomer().getName()).append("\n");
        if (order.getCustomer().getCompany() != null) sb.append(order.getCustomer().getCompany()).append("\n");
        if (order.getCustomer().getAddress() != null) sb.append(order.getCustomer().getAddress()).append("\n");
        sb.append("Tel: ").append(order.getCustomer().getPhone()).append("\n");
        sb.append("Email: ").append(order.getCustomer().getEmail() != null ? order.getCustomer().getEmail() : "N/A").append("\n\n");

        sb.append(dashes).append("\n");
        sb.append(String.format("Invoice No  : %s\n", invoice.getInvoiceNumber()));
        sb.append(String.format("Order No    : %s\n", order.getOrderNumber()));
        sb.append(String.format("Issue Date  : %s\n", invoice.getIssueDate().format(DATE_FORMAT)));
        sb.append(String.format("Due Date    : %s\n", invoice.getDueDate().format(DATE_FORMAT)));
        sb.append(dashes).append("\n\n");

        // Items table header
        sb.append(String.format("%-5s %-25s %-6s %-10s %-10s\n", "#", "Description", "Qty", "Unit Price", "Total"));
        sb.append(dashes).append("\n");

        if (order.getItems() != null) {
            int i = 1;
            for (OrderItem item : order.getItems()) {
                String name = item.getProduct() != null ? item.getProduct().getName()
                    : (item.getDescription() != null ? item.getDescription() : "Item");
                sb.append(String.format("%-5d %-25s %-6d %-10.2f %-10.2f\n",
                    i++,
                    name.length() > 25 ? name.substring(0, 22) + "..." : name,
                    item.getQuantity(),
                    item.getUnitPrice(),
                    item.getLineTotal()));
            }
        }

        sb.append(dashes).append("\n");
        sb.append(String.format("%-48s %s %.2f\n", "Subtotal:", invoice.getCurrency(), invoice.getSubtotal()));
        sb.append(String.format("%-48s %s %.2f\n", "VAT (5%):", invoice.getCurrency(), invoice.getTaxAmount()));
        if (invoice.getDiscount() > 0) {
            sb.append(String.format("%-48s %s -%.2f\n", "Discount:", invoice.getCurrency(), invoice.getDiscount()));
        }
        sb.append(dashes).append("\n");
        sb.append(String.format("%-48s %s %.2f\n", "TOTAL DUE:", invoice.getCurrency(), invoice.getTotalAmount()));
        sb.append(line).append("\n\n");

        sb.append("Payment Terms: Due within 30 days of invoice date.\n");
        sb.append("Bank Transfer: IBAN AE07 0331 2345 6789 0123 456\n");
        sb.append("               Bank: Emirates NBD | SWIFT: EBILAEAD\n\n");
        sb.append("Thank you for your business!\n");
        sb.append(line).append("\n");

        return sb.toString();
    }

    // ─── Mark invoice as paid ─────────────────────────────────────────────────

    public void markPaid(String invoiceNumber) {
        invoiceRepo.findByInvoiceNumber(invoiceNumber).ifPresent(inv -> {
            inv.setStatus(Invoice.InvoiceStatus.PAID);
            inv.setPaidDate(LocalDate.now());
            invoiceRepo.save(inv);
            log.info("Invoice {} marked as paid", invoiceNumber);
        });
    }
}
