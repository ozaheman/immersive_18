package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.HrDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface HrDocumentRepository extends JpaRepository<HrDocument, Long> {
    List<HrDocument> findByEmployeeId(String employeeId);
    List<HrDocument> findByExpiryDateBefore(LocalDate date);
}
