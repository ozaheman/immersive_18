package com.erp.whatsapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "hr_staff")
@Data
public class HrStaff {

    @Id
    private String employeeId;

    private String name;
    private String designation;
    private String department;
    
    private String email;
    private String phone;
    
    private LocalDate dateOfJoining;
    private Double basicSalary;
    private String status; // Active, Resigned, Terminated
    
    // Cloud storage mapping for HR folder
    private String driveFolderId;
}
