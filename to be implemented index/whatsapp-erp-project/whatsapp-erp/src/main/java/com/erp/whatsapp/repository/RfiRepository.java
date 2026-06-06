package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.Rfi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RfiRepository extends JpaRepository<Rfi, String> {
    List<Rfi> findByJobNo(String jobNo);
    List<Rfi> findByStatus(String status);
}
