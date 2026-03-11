package org.example.inventorymanager.model;

import org.example.inventorymanager.repository.CategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initCategories(CategoryRepository repository){
        return args -> {
            if(repository.count() == 0){
                Category c1 = new Category(); c1.setName("Electronics");
                Category c2 = new Category(); c2.setName("Furniture");
                Category c3 = new Category(); c3.setName("Stationary");
                repository.saveAll(List.of(c1,c2,c3));
                System.out.println("Standard categories initialized!");
            }
        };
    }
}
