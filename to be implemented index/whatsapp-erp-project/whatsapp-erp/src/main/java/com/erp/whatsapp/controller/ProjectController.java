package com.erp.whatsapp.controller;

import com.erp.whatsapp.model.Project;
import com.erp.whatsapp.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "*") // Allow SPA to connect easily
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public ResponseEntity<List<Project>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    @GetMapping("/{jobNo}")
    public ResponseEntity<Project> getProject(@PathVariable String jobNo) {
        return projectService.getProjectByJobNo(jobNo)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Project> createOrUpdateProject(@RequestBody Project project) {
        return ResponseEntity.ok(projectService.saveProject(project));
    }

    @DeleteMapping("/{jobNo}")
    public ResponseEntity<Void> deleteProject(@PathVariable String jobNo) {
        projectService.deleteProject(jobNo);
        return ResponseEntity.noContent().build();
    }
}
