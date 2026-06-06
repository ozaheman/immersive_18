package com.erp.whatsapp.webhook;

import com.erp.whatsapp.dto.WhatsAppWebhookDto;
import com.erp.whatsapp.service.WhatsAppMessageHandlerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Webhook endpoint registered with Meta/WhatsApp Business Platform.
 *
 * Register this URL in Meta Business Manager:
 *   Callback URL: https://yourdomain.com/api/webhook/whatsapp
 *   Verify Token:  (matches whatsapp.webhook.verify.token in application.properties)
 */
@RestController
@RequestMapping("/webhook/whatsapp")
@RequiredArgsConstructor
@Slf4j
public class WhatsAppWebhookController {

    @Value("${whatsapp.webhook.verify.token}")
    private String verifyToken;

    private final WhatsAppMessageHandlerService messageHandler;

    // ─── Webhook Verification (GET) ───────────────────────────────────────────
    // Meta calls this once when you register the webhook URL.

    @GetMapping
    public ResponseEntity<String> verifyWebhook(
        @RequestParam("hub.mode") String mode,
        @RequestParam("hub.challenge") String challenge,
        @RequestParam("hub.verify_token") String token
    ) {
        if ("subscribe".equals(mode) && verifyToken.equals(token)) {
            log.info("WhatsApp webhook verified successfully.");
            return ResponseEntity.ok(challenge);
        }
        log.warn("WhatsApp webhook verification failed. Token mismatch.");
        return ResponseEntity.status(403).body("Forbidden");
    }

    // ─── Inbound Message Handler (POST) ───────────────────────────────────────
    // Meta sends all incoming messages and status updates here.

    @PostMapping
    public ResponseEntity<String> receiveMessage(@RequestBody WhatsAppWebhookDto.WebhookPayload payload) {
        try {
            if (payload.getEntry() == null) return ResponseEntity.ok("OK");

            for (WhatsAppWebhookDto.Entry entry : payload.getEntry()) {
                if (entry.getChanges() == null) continue;

                for (WhatsAppWebhookDto.Change change : entry.getChanges()) {
                    WhatsAppWebhookDto.Value value = change.getValue();
                    if (value == null) continue;

                    // Handle incoming messages
                    if (value.getMessages() != null && !value.getMessages().isEmpty()) {
                        processMessages(value);
                    }

                    // Handle delivery / read status updates
                    if (value.getStatuses() != null && !value.getStatuses().isEmpty()) {
                        processStatuses(value.getStatuses());
                    }
                }
            }
        } catch (Exception e) {
            // Always return 200 to Meta even on internal errors (otherwise Meta will retry)
            log.error("Error processing WhatsApp webhook: {}", e.getMessage(), e);
        }

        return ResponseEntity.ok("OK");
    }

    // ─── Internal processors ─────────────────────────────────────────────────

    private void processMessages(WhatsAppWebhookDto.Value value) {
        List<WhatsAppWebhookDto.Message> messages = value.getMessages();
        List<WhatsAppWebhookDto.Contact> contacts = value.getContacts();

        for (WhatsAppWebhookDto.Message message : messages) {
            String senderName = extractSenderName(contacts, message.getFrom());
            log.debug("Processing inbound message from {}: type={}", message.getFrom(), message.getType());

            // Process async to return 200 quickly to Meta (prevents retry)
            new Thread(() -> {
                try {
                    messageHandler.handleInbound(message, senderName);
                } catch (Exception e) {
                    log.error("Error in message handler for {}: {}", message.getFrom(), e.getMessage());
                }
            }).start();
        }
    }

    private void processStatuses(List<WhatsAppWebhookDto.Status> statuses) {
        for (WhatsAppWebhookDto.Status status : statuses) {
            log.debug("Message status update: id={} status={}", status.getId(), status.getStatus());
            // In production: update WhatsAppMessage.status in DB
        }
    }

    private String extractSenderName(List<WhatsAppWebhookDto.Contact> contacts, String phone) {
        if (contacts == null) return null;
        return contacts.stream()
            .filter(c -> phone.equals(c.getWaId()) || phone.endsWith(c.getWaId()))
            .map(c -> c.getProfile() != null ? c.getProfile().getName() : null)
            .findFirst()
            .orElse(null);
    }
}
