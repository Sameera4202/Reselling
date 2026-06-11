import React, { useState } from "react";
import { Folder, FileText, Database, Shield, Cpu, BookOpen, KeyRound, Server, Copy, Check } from "lucide-react";

export const PortfolioArtifacts: React.FC = () => {
  const [activeArtifact, setActiveArtifact] = useState<'sql' | 'springboot' | 'security' | 'properties' | 'readme'>('readme');
  const [copied, setCopied] = useState(false);

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const codeBlocks = {
    readme: `# CampusMart - Full Stack Classifieds Suite Codebase
State-only sandbox fully simulated locally on Port 3000, packages configured for independent hosting.

## 📂 Deliverables Included:
- Complete MySQL Relational Schema (Foreign Constraints, Automatic Timestamp mappings)
- Microservice Java Spring Boot core API
- JPA Relational Models mapped dynamically to databases
- Spring Security featuring JWT Request intercepts
- Application configurations properties bundles

## 🛠️ Local compilation prerequisites:
1. Setup MySQL database instance: \`CREATE DATABASE campusmart_db;\`
2. Configure \`application.properties\` password credentials fields.
3. Establish maven lifecycle compilation:
   mvn clean install
   mvn spring-boot:run
`,
    sql: `-- CampusMart classified SQL Tables structure
CREATE DATABASE IF NOT EXISTS campusmart_db;
USE campusmart_db;

-- Users Registry
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
    college VARCHAR(150) NOT NULL,
    department VARCHAR(100),
    year VARCHAR(50),
    avatar_url VARCHAR(255),
    verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Active Products List
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    product_condition VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    seller_id VARCHAR(50) NOT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    views INT DEFAULT 0,
    likes INT DEFAULT 0,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Multi Images Support
CREATE TABLE IF NOT EXISTS product_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id VARCHAR(50) NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- P2P Inbox Threads
CREATE TABLE IF NOT EXISTS messages (
    id VARCHAR(50) PRIMARY KEY,
    product_id VARCHAR(50) NOT NULL,
    buyer_id VARCHAR(50) NOT NULL,
    seller_id VARCHAR(50) NOT NULL,
    sender_id VARCHAR(50) NOT NULL,
    message_text TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);`,

    springboot: `package com.campusmart.platform.controller;

import com.campusmart.platform.model.Product;
import com.campusmart.platform.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/public")
    public ResponseEntity<List<Product>> getProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String sort) {
        return ResponseEntity.ok(productService.searchAndFilterProducts(search, category, sort));
    }

    @GetMapping("/public/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable String id) {
        return ResponseEntity.ok(productService.getProductAndIncrementViews(id));
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        return ResponseEntity.ok(productService.saveProduct(product));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(
            @PathVariable String id, 
            @RequestBody Product productData) {
        return ResponseEntity.ok(productService.updateProduct(id, productData));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProduct(@PathVariable String id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok("Product deleted successfully");
    }
}`,

    security: `package com.campusmart.platform.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class WebSecurityConfig {

    private final JwtRequestFilter jwtRequestFilter;
    private final CustomUserDetailsService userDetailsService;

    public WebSecurityConfig(JwtRequestFilter jwtRequestFilter, CustomUserDetailsService userDetailsService) {
        this.jwtRequestFilter = jwtRequestFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/products/public/**").permitAll()
                .anyRequest().authenticated()
            )
            .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
            
        http.addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}`,

    properties: `# ==========================================
# SPRING BOOT SERVER CORE CONFIGURATION
# ==========================================
server.port=8080

# MySQL Connection Details
spring.datasource.url=jdbc:mysql://localhost:3306/campusmart_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=your_database_root_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA/Hibernate Dialect mappings
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# JWT token properties specs
jwt.secret=campusmartSecretSuperTokenVeryLongPrivateKeyToEnsureFullSHA256SecureStandard
jwt.expiration=86400000`
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 animate-fade-in">
      
      {/* Title */}
      <div className="border-b pb-4 mb-6 border-zinc-200 dark:border-zinc-850">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-1.5">
          <BookOpen className="text-indigo-600 dark:text-indigo-400" size={28} />
          Portfolio Suite View Drawer
        </h1>
        <p className="text-xs text-zinc-500 mt-1">Copy and paste highly structured, final-year project files, Spring controllers, and MySQL schema creation scripts directly from this drawer.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Artifact selector menu */}
        <div className="space-y-1.5">
          <button
            onClick={() => setActiveArtifact('readme')}
            className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
              activeArtifact === 'readme'
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/15"
                : "text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
            }`}
          >
            <Folder size={14} /> Guidebook README
          </button>

          <button
            onClick={() => setActiveArtifact('sql')}
            className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
              activeArtifact === 'sql'
                ? "bg-indigo-650 text-white shadow-md shadow-indigo-500/15"
                : "text-zinc-680 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
            }`}
          >
            <Database size={14} /> MySQL Database Schema
          </button>

          <button
            onClick={() => setActiveArtifact('springboot')}
            className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
              activeArtifact === 'springboot'
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/15"
                : "text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
            }`}
          >
            <Server size={14} /> Spring Boot Controller API
          </button>

          <button
            onClick={() => setActiveArtifact('security')}
            className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
              activeArtifact === 'security'
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/15"
                : "text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
            }`}
          >
            <Shield size={14} /> Security Config & JWT Filter
          </button>

          <button
            onClick={() => setActiveArtifact('properties')}
            className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
              activeArtifact === 'properties'
                ? "bg-indigo-650 text-white shadow-md shadow-indigo-500/15"
                : "text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
            }`}
          >
            <Cpu size={14} /> Config properties
          </button>

          {/* Download note block */}
          <div className="p-3.5 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 text-[10px] text-zinc-505 leading-relaxed">
            Note: All these codebase reference files are also physically persisted and saved inside the <b className="text-indigo-650">/portfolio/...</b> workspace folder in your AI Studio project directory. You can download or export them directly via Settings menu!
          </div>
        </div>

        {/* Code display pane (3 cols) */}
        <div className="lg:col-span-3 border border-zinc-200 dark:border-zinc-800 bg-zinc-950 rounded-3xl overflow-hidden shadow-2xl relative flex flex-col h-[525px]">
          
          {/* Header toolbar */}
          <div className="bg-zinc-900/60 border-b border-zinc-850 px-5 py-3 flex items-center justify-between text-xs text-zinc-450 font-semibold font-mono">
            <span>{
              activeArtifact === 'readme' ? 'portfolio/README.md'
              : activeArtifact === 'sql' ? 'portfolio/database/schema.sql'
              : activeArtifact === 'springboot' ? 'portfolio/backend/src/ProductController.java'
              : activeArtifact === 'security' ? 'portfolio/backend/src/WebSecurityConfig.java'
              : 'portfolio/backend/src/application.properties'
            }</span>

            <button
              onClick={() => handleCopyCode(codeBlocks[activeArtifact])}
              className="flex items-center gap-1 py-1.5 px-2.5 rounded bg-zinc-850 hover:bg-zinc-801 text-[10px] font-bold text-white transition-all cursor-pointer shadow-sm border border-zinc-800"
            >
              {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              {copied ? "Copied" : "Copy Code"}
            </button>
          </div>

          {/* Scrolling code block */}
          <pre className="flex-1 overflow-auto p-5 text-[11px] font-mono text-zinc-300 leading-relaxed no-scrollbar select-text text-left">
            <code>{codeBlocks[activeArtifact]}</code>
          </pre>

        </div>

      </div>

    </div>
  );
};
