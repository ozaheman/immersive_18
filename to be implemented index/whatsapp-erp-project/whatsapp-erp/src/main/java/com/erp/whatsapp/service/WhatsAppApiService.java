package com.erp.whatsapp.service;

import com.erp.whatsapp.dto.WhatsAppSendDto;
import com.erp.whatsapp.model.WhatsAppMessage;
import com.erp.whatsapp.repository.CustomerRepository;
import com.erp.whatsapp.repository.WhatsAppMessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Core service that communicates directly with WhatsApp Business API (Meta Graph API).
 * Handles all outbound message types: text, documents, templates, interactive.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WhatsAppApiService {

    @Value("${whatsapp.api.url}")
    private String apiUrl;

    @Value("${whatsapp.api.token}")
    private String apiToken;

    @Value("${whatsapp.phone.number.id}")
    private String phoneNumberId;

    private final WhatsAppMessageRepository messageRepo;
    private final CustomerRepository customerRepo;

    // ─── Send Plain Text ──────────────────────────────────────────────────────

    public String sendTextMessage(String toPhone, String body) {
        WhatsAppSendDto.TextMessage payload = new WhatsAppSendDto.TextMessage(toPhone, body);

        WhatsAppSendDto.ApiResponse response = buildClient()
            .post()
            .uri("/{phoneNumberId}/messages", phoneNumberId)
            .bodyValue(payload)
            .retrieve()
            .bodyToMono(WhatsAppSendDto.ApiResponse.class)
            .onErrorResume(e -> {
                log.error("Failed to send WhatsApp text to {}: {}", toPhone, e.getMessage());
                return Mono.empty();
            })
            .block();

        String messageId = extractMessageId(response);
        persistOutbound(toPhone, body, WhatsAppMessage.MessageType.TEXT, messageId, null, null);
        log.info("WhatsApp text sent to {}. WA message id: {}", toPhone, messageId);
        return messageId;
    }

    // ─── Send Document (PDF invoice) ──────────────────────────────────────────

    public String sendDocument(String toPhone, String documentUrl, String filename, String caption) {
        WhatsAppSendDto.DocumentMessage payload =
            new WhatsAppSendDto.DocumentMessage(toPhone, documentUrl, filename, caption);

        WhatsAppSendDto.ApiResponse response = buildClient()
            .post()
            .uri("/{phoneNumberId}/messages", phoneNumberId)
            .bodyValue(payload)
            .retrieve()
            .bodyToMono(WhatsAppSendDto.ApiResponse.class)
            .onErrorResume(e -> {
                log.error("Failed to send WhatsApp document to {}: {}", toPhone, e.getMessage());
                return Mono.empty();
            })
            .block();

        String messageId = extractMessageId(response);
        persistOutbound(toPhone, caption, WhatsAppMessage.MessageType.DOCUMENT, messageId, documentUrl, null);
        log.info("WhatsApp document '{}' sent to {}.", filename, toPhone);
        return messageId;
    }

    // ─── Send Template ────────────────────────────────────────────────────────

    public String sendTemplate(String toPhone, String templateName, String languageCode,
                               List<WhatsAppSendDto.TemplateComponent> components) {
        WhatsAppSendDto.TemplateMessage payload =
            new WhatsAppSendDto.TemplateMessage(toPhone, templateName, languageCode, components);

        WhatsAppSendDto.ApiResponse response = buildClient()
            .post()
            .uri("/{phoneNumberId}/messages", phoneNumberId)
            .bodyValue(payload)
            .retrieve()
            .bodyToMono(WhatsAppSendDto.ApiResponse.class)
            .onErrorResume(e -> {
                log.error("Failed to send WhatsApp template '{}' to {}: {}", templateName, toPhone, e.getMessage());
                return Mono.empty();
            })
            .block();

        String messageId = extractMessageId(response);
        persistOutbound(toPhone, "Template: " + templateName, WhatsAppMessage.MessageType.TEMPLATE, messageId, null, templateName);
        log.info("WhatsApp template '{}' sent to {}.", templateName, toPhone);
        return messageId;
    }

    // ─── Send Interactive Buttons ─────────────────────────────────────────────

    public String sendInteractiveButtons(String toPhone, String headerText, String bodyText,
                                         String footerText, List<WhatsAppSendDto.InteractiveButton> buttons) {
        WhatsAppSendDto.InteractiveBody interactive = new WhatsAppSendDto.InteractiveBody();
        interactive.setType("button");
        interactive.setHeader(new WhatsAppSendDto.InteractiveHeader(headerText));
        interactive.setBody(new WhatsAppSendDto.InteractiveText(bodyText));
        if (footerText != null) interactive.setFooter(new WhatsAppSendDto.InteractiveText(footerText));
        WhatsAppSendDto.InteractiveAction action = new WhatsAppSendDto.InteractiveAction();
        action.setButtons(buttons);
        interactive.setAction(action);

        WhatsAppSendDto.InteractiveMessage payload = new WhatsAppSendDto.InteractiveMessage(toPhone, interactive);

        WhatsAppSendDto.ApiResponse response = buildClient()
            .post()
            .uri("/{phoneNumberId}/messages", phoneNumberId)
            .bodyValue(payload)
            .retrieve()
            .bodyToMono(WhatsAppSendDto.ApiResponse.class)
            .onErrorResume(e -> {
                log.error("Failed to send interactive message to {}: {}", toPhone, e.getMessage());
                return Mono.empty();
            })
            .block();

        String messageId = extractMessageId(response);
        persistOutbound(toPhone, bodyText, WhatsAppMessage.MessageType.INTERACTIVE, messageId, null, null);
        return messageId;
    }

    // ─── Mark Message as Read ─────────────────────────────────────────────────

    public void markAsRead(String waMessageId) {
        String body = """
            {
              "messaging_product": "whatsapp",
              "status": "read",
              "message_id": "%s"
            }
            """.formatted(waMessageId);

        buildClient()
            .post()
            .uri("/{phoneNumberId}/messages", phoneNumberId)
            .contentType(MediaType.APPLICATION_JSON)
            .bodyValue(body)
            .retrieve()
            .bodyToMono(String.class)
            .onErrorResume(e -> {
                log.warn("Could not mark message {} as read: {}", waMessageId, e.getMessage());
                return Mono.empty();
            })
            .subscribe();
    }

    // ─── Internal Helpers ─────────────────────────────────────────────────────

    private WebClient buildClient() {
        return WebClient.builder()
            .baseUrl(apiUrl)
            .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiToken)
            .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
            .build();
    }

    private String extractMessageId(WhatsAppSendDto.ApiResponse response) {
        if (response != null && response.getMessages() != null && !response.getMessages().isEmpty()) {
            return response.getMessages().get(0).getId();
        }
        return null;
    }

    private void persistOutbound(String toPhone, String content, WhatsAppMessage.MessageType type,
                                  String waMessageId, String mediaUrl, String templateName) {
        try {
            WhatsAppMessage msg = new WhatsAppMessage();
            msg.setWaMessageId(waMessageId);
            msg.setFromPhone(phoneNumberId);
            msg.setToPhone(toPhone);
            msg.setDirection(WhatsAppMessage.Direction.OUTBOUND);
            msg.setType(type);
            msg.setContent(content);
            msg.setMediaUrl(mediaUrl);
            msg.setTemplateName(templateName);
            msg.setStatus(WhatsAppMessage.MessageStatus.SENT);
            msg.setCreatedAt(LocalDateTime.now());

            customerRepo.findByPhone(toPhone).ifPresent(msg::setCustomer);
            messageRepo.save(msg);
        } catch (Exception e) {
            log.warn("Could not persist outbound message to DB: {}", e.getMessage());
        }
    }
}
