package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, String> {
    List<Project> findByProjectStatus(String projectStatus);
}
