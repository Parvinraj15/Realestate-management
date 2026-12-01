package com.example.realestatebackend.service;

import com.example.realestatebackend.dto.CategoryDto;
import com.example.realestatebackend.exception.BadRequestException;
import com.example.realestatebackend.exception.ResourceNotFoundException;
import com.example.realestatebackend.model.PropertyCategory;
import com.example.realestatebackend.repository.PropertyCategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final PropertyCategoryRepository categoryRepository;

    public CategoryService(PropertyCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryDto> listAll() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryDto(c.getId(), c.getName(), c.getDescription(), c.getIcon()))
                .toList();
    }

    @Transactional
    public CategoryDto create(CategoryDto dto) {
        if (categoryRepository.existsByNameIgnoreCase(dto.name().trim())) {
            throw new BadRequestException("Category already exists");
        }
        PropertyCategory category = new PropertyCategory(
                dto.name().trim(),
                dto.description() != null ? dto.description().trim() : null,
                dto.icon() != null ? dto.icon().trim() : "building"
        );
        PropertyCategory saved = categoryRepository.save(category);
        return new CategoryDto(saved.getId(), saved.getName(), saved.getDescription(), saved.getIcon());
    }

    @Transactional
    public CategoryDto update(Long id, CategoryDto dto) {
        PropertyCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        category.setName(dto.name().trim());
        category.setDescription(dto.description() != null ? dto.description().trim() : null);
        if (dto.icon() != null && !dto.icon().isBlank()) {
            category.setIcon(dto.icon().trim());
        }
        PropertyCategory saved = categoryRepository.save(category);
        return new CategoryDto(saved.getId(), saved.getName(), saved.getDescription(), saved.getIcon());
    }

    @Transactional
    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Category not found");
        }
        categoryRepository.deleteById(id);
    }
}
