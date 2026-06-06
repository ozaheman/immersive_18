package com.erp.whatsapp.controller;

import com.erp.whatsapp.model.*;
import com.erp.whatsapp.repository.*;
import com.erp.whatsapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * ERP REST API — Customer management endpoints.
 */
@RestController
@RequestMapping("/erp/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerRepository customerRepo;
    private final WhatsAppMessageRepository messageRepo;
    private final WhatsAppApiService waService;

    @GetMapping
    public ResponseEntity<List<Customer>> getAllCustomers() {
        return ResponseEntity.ok(customerRepo.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Customer> getCustomer(@PathVariable Long id) {
        return customerRepo.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Customer> createCustomer(@RequestBody Customer customer) {
        if (customer.getCustomerCode() == null)
            customer.setCustomerCode("CUST-" + System.currentTimeMillis());
        return ResponseEntity.ok(customerRepo.save(customer));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Customer> updateCustomer(@PathVariable Long id, @RequestBody Customer update) {
        return customerRepo.findById(id).map(c -> {
            c.setName(update.getName());
            c.setEmail(update.getEmail());
            c.setPhone(update.getPhone());
            c.setCompany(update.getCompany());
            c.setAddress(update.getAddress());
            c.setStatus(update.getStatus());
            c.setWhatsappOptedIn(update.isWhatsappOptedIn());
            return ResponseEntity.ok(customerRepo.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/messages")
    public ResponseEntity<List<WhatsAppMessage>> getCustomerMessages(@PathVariable Long id) {
        return ResponseEntity.ok(messageRepo.findByCustomerIdOrderByCreatedAtDesc(id));
    }

    /** Send a manual WhatsApp message to a customer from the ERP dashboard */
    @PostMapping("/{id}/send-whatsapp")
    public ResponseEntity<Map<String, String>> sendWhatsApp(
        @PathVariable Long id,
        @RequestBody Map<String, String> body
    ) {
        return customerRepo.findById(id).map(c -> {
            String message = body.get("message");
            if (message == null || message.isBlank())
                return ResponseEntity.badRequest().<Map<String, String>>body(Map.of("error", "Message is required"));
            String msgId = waService.sendTextMessage(c.getPhone(), message);
            return ResponseEntity.ok(Map.of("status", "sent", "messageId", msgId != null ? msgId : "unknown"));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomer(@PathVariable Long id) {
        customerRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
