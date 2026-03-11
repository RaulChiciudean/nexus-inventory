package org.example.inventorymanager.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Entity
@Data
public class Product {
    private double price;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "The name is mandatory")
    private String name;

    private String description;

    @Min(value = 0, message = "the stock can't be negative")
    private Integer quantity;

    @Min(value = 0, message = "the minimum level has to be negative")
    private Integer minStockLevel;

    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;

}
