package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.MaterialApproval;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaterialApprovalRepository extends JpaRepository<MaterialApproval, String> {
    List<MaterialApproval> findByJobNo(String jobNo);
}
