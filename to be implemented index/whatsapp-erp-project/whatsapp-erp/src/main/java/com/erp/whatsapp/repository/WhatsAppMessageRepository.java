package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.WhatsAppMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface WhatsAppMessageRepository extends JpaRepository<WhatsAppMessage, Long> {
    List<WhatsAppMessage> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    Optional<WhatsAppMessage> findByWaMessageId(String waMessageId);
    List<WhatsAppMessage> findByFromPhoneOrderByCreatedAtDesc(String phone);
}
