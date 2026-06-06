package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.PaymentCertificate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentCertificateRepository extends JpaRepository<PaymentCertificate, String> {
    List<PaymentCertificate> findByJobNo(String jobNo);
}
