package com.erp.whatsapp.controller;

import com.erp.whatsapp.model.Expense;
import com.erp.whatsapp.model.Invoice;
import com.erp.whatsapp.model.PaymentCertificate;
import com.erp.whatsapp.repository.ExpenseRepository;
import com.erp.whatsapp.repository.InvoiceRepository;
import com.erp.whatsapp.repository.PaymentCertificateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/finance")
@CrossOrigin(origins = "*") // Allows the local SPA to connect
@RequiredArgsConstructor
public class FinancialController {

    private final InvoiceRepository invoiceRepository;
    private final PaymentCertificateRepository paymentCertificateRepository;
    private final ExpenseRepository expenseRepository;

    // --- Invoices ---
    @GetMapping("/invoices")
    public ResponseEntity<List<Invoice>> getAllInvoices() {
        return ResponseEntity.ok(invoiceRepository.findAll());
    }

    @PostMapping("/invoices")
    public ResponseEntity<Invoice> saveInvoice(@RequestBody Invoice invoice) {
        return ResponseEntity.ok(invoiceRepository.save(invoice));
    }

    // --- Payment Certificates ---
    @GetMapping("/certificates")
    public ResponseEntity<List<PaymentCertificate>> getAllCertificates() {
        return ResponseEntity.ok(paymentCertificateRepository.findAll());
    }

    @PostMapping("/certificates")
    public ResponseEntity<PaymentCertificate> saveCertificate(@RequestBody PaymentCertificate cert) {
        return ResponseEntity.ok(paymentCertificateRepository.save(cert));
    }

    // --- Expenses ---
    @GetMapping("/expenses")
    public ResponseEntity<List<Expense>> getAllExpenses() {
        return ResponseEntity.ok(expenseRepository.findAll());
    }

    @PostMapping("/expenses")
    public ResponseEntity<Expense> saveExpense(@RequestBody Expense expense) {
        return ResponseEntity.ok(expenseRepository.save(expense));
    }
}
