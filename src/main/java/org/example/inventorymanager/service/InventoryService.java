package org.example.inventorymanager.service;

import org.example.inventorymanager.model.Product;
import org.example.inventorymanager.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InventoryService {
    @Autowired
    private ProductRepository productRepository;

    @Transactional
    public Product sellProduct(Long productId, int quantityToSell) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + productId));

        if (product.getQuantity() < quantityToSell) {
            throw new RuntimeException("Insufficient stock for: " + product.getName());
        }

        product.setQuantity(product.getQuantity() - quantityToSell);

        return productRepository.save(product);
    }

    public Product addStock(Long id, int amount){
        Product product = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        product.setQuantity(product.getQuantity() + amount);
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product details) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        // Actualizăm doar câmpurile care vin din formularul de editare
        product.setName(details.getName());
        product.setDescription(details.getDescription());
        product.setPrice(details.getPrice()); // Adăugat prețul!

        // IMPORTANT: Actualizăm categoria DOAR dacă am primit una nouă
        // În felul acesta, dacă trimiți null din JS, păstrăm categoria veche în baza de date
        if (details.getCategory() != null && details.getCategory().getId() != null) {
            product.setCategory(details.getCategory());
        }

        // Nu atingem cantitatea aici pentru a evita resetarea stocului la 0 din greșeală
        return productRepository.save(product);
    }

    public List<Product> searchProducts(String name) {
        return productRepository.findByNameContainingIgnoreCase(name);
    }
}