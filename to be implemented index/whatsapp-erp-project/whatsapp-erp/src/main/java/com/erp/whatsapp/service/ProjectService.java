package com.erp.whatsapp.service;

import com.erp.whatsapp.model.Project;
import com.erp.whatsapp.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProjectService {
    
    private final ProjectRepository projectRepository;

    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    public Optional<Project> getProjectByJobNo(String jobNo) {
        return projectRepository.findById(jobNo);
    }

    public Project saveProject(Project project) {
        return projectRepository.save(project);
    }

    public void deleteProject(String jobNo) {
        projectRepository.deleteById(jobNo);
    }

    public List<Project> getProjectsByStatus(String status) {
        return projectRepository.findByProjectStatus(status);
    }
}
