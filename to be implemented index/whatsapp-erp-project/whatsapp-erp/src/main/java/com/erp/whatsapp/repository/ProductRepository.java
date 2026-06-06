package com.erp.whatsapp.repository;

import com.erp.whatsapp.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findBySku(String sku);
    List<Product> findByStatus(Product.ProductStatus status);
    List<Product> findByStockQuantityLessThanEqualAndStatus(int reorderLevel, Product.ProductStatus status);
}
