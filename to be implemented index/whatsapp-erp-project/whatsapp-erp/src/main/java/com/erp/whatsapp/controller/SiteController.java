package com.erp.whatsapp.controller;

import com.erp.whatsapp.model.BoqItem;
import com.erp.whatsapp.model.MaterialApproval;
import com.erp.whatsapp.model.Rfi;
import com.erp.whatsapp.model.Schedule;
import com.erp.whatsapp.repository.BoqItemRepository;
import com.erp.whatsapp.repository.MaterialApprovalRepository;
import com.erp.whatsapp.repository.RfiRepository;
import com.erp.whatsapp.repository.ScheduleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/site")
@CrossOrigin(origins = "*") // Allows local SPA access
@RequiredArgsConstructor
public class SiteController {

    private final RfiRepository rfiRepository;
    private final ScheduleRepository scheduleRepository;
    private final BoqItemRepository boqItemRepository;
    private final MaterialApprovalRepository materialApprovalRepository;

    // --- RFI Endpoints ---
    @GetMapping("/rfis/{jobNo}")
    public ResponseEntity<List<Rfi>> getRfisByProject(@PathVariable String jobNo) {
        return ResponseEntity.ok(rfiRepository.findByJobNo(jobNo));
    }

    @PostMapping("/rfis")
    public ResponseEntity<Rfi> saveRfi(@RequestBody Rfi rfi) {
        return ResponseEntity.ok(rfiRepository.save(rfi));
    }

    // --- Schedule Endpoints ---
    @GetMapping("/schedules/{jobNo}")
    public ResponseEntity<List<Schedule>> getSchedulesByProject(@PathVariable String jobNo) {
        return ResponseEntity.ok(scheduleRepository.findByJobNo(jobNo));
    }

    @PostMapping("/schedules")
    public ResponseEntity<Schedule> saveSchedule(@RequestBody Schedule schedule) {
        return ResponseEntity.ok(scheduleRepository.save(schedule));
    }

    // --- BOQ Endpoints ---
    @GetMapping("/boq/{jobNo}")
    public ResponseEntity<List<BoqItem>> getBoqByProject(@PathVariable String jobNo) {
        return ResponseEntity.ok(boqItemRepository.findByJobNo(jobNo));
    }

    @PostMapping("/boq")
    public ResponseEntity<BoqItem> saveBoqItem(@RequestBody BoqItem item) {
        return ResponseEntity.ok(boqItemRepository.save(item));
    }

    // --- Material Approvals ---
    @GetMapping("/materials/{jobNo}")
    public ResponseEntity<List<MaterialApproval>> getMaterialsByProject(@PathVariable String jobNo) {
        return ResponseEntity.ok(materialApprovalRepository.findByJobNo(jobNo));
    }

    @PostMapping("/materials")
    public ResponseEntity<MaterialApproval> saveMaterialApproval(@RequestBody MaterialApproval approval) {
        return ResponseEntity.ok(materialApprovalRepository.save(approval));
    }
}
