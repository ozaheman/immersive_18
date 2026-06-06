package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.HrStaff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HrStaffRepository extends JpaRepository<HrStaff, String> {
    List<HrStaff> findByDepartment(String department);
}
