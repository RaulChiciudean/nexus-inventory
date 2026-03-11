package org.example.inventorymanager.controller;

import org.example.inventorymanager.model.Category;
import org.example.inventorymanager.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("api/categories")
public class CategoryController {

    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @PostMapping
    public void addCategory(@RequestBody Category category){
        categoryRepository.save(category);
    }
}