# 🚀 Nexus Inventory Management System
![App Dashboard](screenshots/dashboard1.png)
![App Dashboard](screenshots/dashboard2.png)

A modern, full-stack inventory tracking application built with **Spring Boot 3**, **Java 17**, and **Vanilla JavaScript**.

## ✨ Key Features
- **Real-time Dashboard:** Instantly monitor total product count, low stock alerts, and total inventory value.
- **Live Search Functionality:** Filter products by name in real-time without page reloads using a custom REST API endpoint.
- **Smart Stock Alerts:** Visual indicators (colors and badges) for items that are out of stock or below the minimum threshold.
- **Complete CRUD Operations:** Add, edit, and delete inventory items through a clean, intuitive modal interface.
- **Data Export:** Generate and download a CSV report of the current inventory with one click.
- **Robust Backend:** Built with a clean architecture (Controller-Service-Repository pattern).

## 🛠️ Technology Stack
- **Backend:** Java 17, Spring Boot 3, Spring Data JPA, H2 In-Memory Database.
- **Frontend:** Modern HTML5, CSS3 (Custom Variables & Flexbox), Vanilla JavaScript (ES6+).
- **Tools:** Maven, IntelliJ IDEA, Git.

## 📸 Project Structure
- `ProductController.java`: Handles HTTP requests and search logic.
- `InventoryService.java`: Contains business logic for stock management.
- `ProductRepository.java`: Manages database interaction using Spring Data JPA.
- `app.js`: Core frontend logic and API integration.

## 🚀 How to Run
1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/nexus-inventory.git](https://github.com/your-username/nexus-inventory.git)