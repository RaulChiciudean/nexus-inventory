package org.example.inventorymanager.controller;

import jakarta.validation.Valid;
import org.apache.coyote.Response;
import org.example.inventorymanager.model.Product;
import org.example.inventorymanager.repository.ProductRepository;
import org.example.inventorymanager.service.InventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    @Autowired
    private InventoryService inventoryService;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public List<Product> getAll(){
        return productRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@Valid @RequestBody Product product){
        Product savedProduct = productRepository.save(product);

        return ResponseEntity.status(201).body(savedProduct);
    }

    @PatchMapping("/{id}/sell")
    public ResponseEntity<?> sellProduct(@PathVariable Long id, @RequestParam int quantity){
        try{
            Product updateProduct = inventoryService.sellProduct(id, quantity);
            return ResponseEntity.ok(updateProduct);
        } catch (RuntimeException e){
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/search")
    public List<Product> getSearchProducts(@RequestParam String name) {
        return inventoryService.searchProducts(name);
    }

    @DeleteMapping("{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id){
        if(productRepository.existsById(id)){
            productRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @PatchMapping("/{id}/restock")
    public ResponseEntity<?> restockProduct(@PathVariable Long id, @RequestParam int quantity) {
        try {
            Product updatedProduct = inventoryService.addStock(id, quantity);
            return ResponseEntity.ok(updatedProduct);
        } catch (RuntimeException e) {
            // AM SCOS (Product) casting-ul care dădea eroarea 500
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product details){
        Product updated = inventoryService.updateProduct(id, details);
        return ResponseEntity.ok(updated);
    }
}
