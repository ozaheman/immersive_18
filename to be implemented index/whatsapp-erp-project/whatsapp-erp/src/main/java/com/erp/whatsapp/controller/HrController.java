package com.erp.whatsapp.controller;

import com.erp.whatsapp.model.HrDocument;
import com.erp.whatsapp.model.HrStaff;
import com.erp.whatsapp.model.Letter;
import com.erp.whatsapp.repository.HrDocumentRepository;
import com.erp.whatsapp.repository.HrStaffRepository;
import com.erp.whatsapp.repository.LetterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/hr")
@CrossOrigin(origins = "*") // Allows local SPA access
@RequiredArgsConstructor
public class HrController {

    private final HrStaffRepository hrStaffRepository;
    private final HrDocumentRepository hrDocumentRepository;
    private final LetterRepository letterRepository;

    // --- Staff Endpoints ---
    @GetMapping("/staff")
    public ResponseEntity<List<HrStaff>> getAllStaff() {
        return ResponseEntity.ok(hrStaffRepository.findAll());
    }

    @PostMapping("/staff")
    public ResponseEntity<HrStaff> saveStaff(@RequestBody HrStaff staff) {
        return ResponseEntity.ok(hrStaffRepository.save(staff));
    }

    // --- Document Endpoints ---
    @GetMapping("/documents/{employeeId}")
    public ResponseEntity<List<HrDocument>> getDocumentsByStaff(@PathVariable String employeeId) {
        return ResponseEntity.ok(hrDocumentRepository.findByEmployeeId(employeeId));
    }

    @GetMapping("/documents/expiring")
    public ResponseEntity<List<HrDocument>> getExpiringDocuments() {
        // Find docs expiring in the next 30 days
        LocalDate threshold = LocalDate.now().plusDays(30);
        return ResponseEntity.ok(hrDocumentRepository.findByExpiryDateBefore(threshold));
    }

    @PostMapping("/documents")
    public ResponseEntity<HrDocument> saveDocument(@RequestBody HrDocument doc) {
        return ResponseEntity.ok(hrDocumentRepository.save(doc));
    }

    // --- Letters Endpoints ---
    @GetMapping("/letters/{jobNo}")
    public ResponseEntity<List<Letter>> getLettersByProject(@PathVariable String jobNo) {
        return ResponseEntity.ok(letterRepository.findByJobNo(jobNo));
    }

    @PostMapping("/letters")
    public ResponseEntity<Letter> saveLetter(@RequestBody Letter letter) {
        return ResponseEntity.ok(letterRepository.save(letter));
    }
}
