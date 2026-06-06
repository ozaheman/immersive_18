package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.BoqItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BoqItemRepository extends JpaRepository<BoqItem, Long> {
    List<BoqItem> findByJobNo(String jobNo);
}
