package com.erp.whatsapp;

import com.erp.whatsapp.service.WhatsAppMessageHandlerService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WhatsAppWebhookTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private WhatsAppMessageHandlerService messageHandlerService;

    @Test
    void webhookVerification_ShouldReturnChallenge() throws Exception {
        mockMvc.perform(get("/webhook/whatsapp")
                .param("hub.mode", "subscribe")
                .param("hub.challenge", "test_challenge_123")
                .param("hub.verify_token", "YOUR_WEBHOOK_VERIFY_TOKEN"))
            .andExpect(status().isOk())
            .andExpect(content().string("test_challenge_123"));
    }

    @Test
    void webhookVerification_WrongToken_ShouldReturn403() throws Exception {
        mockMvc.perform(get("/webhook/whatsapp")
                .param("hub.mode", "subscribe")
                .param("hub.challenge", "test_challenge_123")
                .param("hub.verify_token", "WRONG_TOKEN"))
            .andExpect(status().isForbidden());
    }

    @Test
    void inboundMessage_ShouldReturn200() throws Exception {
        String payload = """
            {
              "object": "whatsapp_business_account",
              "entry": [{
                "id": "BUSINESS_ACCOUNT_ID",
                "changes": [{
                  "value": {
                    "messaging_product": "whatsapp",
                    "metadata": {
                      "display_phone_number": "+971501234567",
                      "phone_number_id": "123456789"
                    },
                    "contacts": [{"profile": {"name": "Test User"}, "wa_id": "971509876543"}],
                    "messages": [{
                      "from": "971509876543",
                      "id": "wamid.test123",
                      "timestamp": "1700000000",
                      "type": "text",
                      "text": {"body": "Order status"}
                    }]
                  },
                  "field": "messages"
                }]
              }]
            }
            """;

        mockMvc.perform(post("/webhook/whatsapp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isOk())
            .andExpect(content().string("OK"));
    }
}
