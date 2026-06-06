package com.erp.whatsapp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class WhatsAppErpApplication {
    public static void main(String[] args) {
        SpringApplication.run(WhatsAppErpApplication.class, args);
    }
}
