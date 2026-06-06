package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.Letter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LetterRepository extends JpaRepository<Letter, String> {
    List<Letter> findByJobNo(String jobNo);
}
