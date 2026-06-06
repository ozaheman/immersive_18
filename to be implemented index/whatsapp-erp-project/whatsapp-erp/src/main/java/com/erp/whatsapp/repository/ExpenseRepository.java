package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByJobNo(String jobNo);
    List<Expense> findByCategory(String category);
}
