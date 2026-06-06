package com.erp.whatsapp.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

/**
 * DTOs for building outgoing WhatsApp API requests.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public class WhatsAppSendDto {

    @Data
    public static class TextMessage {
        @JsonProperty("messaging_product")
        private String messagingProduct = "whatsapp";
        @JsonProperty("recipient_type")
        private String recipientType = "individual";
        private String to;
        private String type = "text";
        private TextBody text;

        public TextMessage(String to, String body) {
            this.to = to;
            this.text = new TextBody(body, false);
        }

        public TextMessage(String to, String body, boolean previewUrl) {
            this.to = to;
            this.text = new TextBody(body, previewUrl);
        }
    }

    @Data
    public static class TextBody {
        private String body;
        @JsonProperty("preview_url")
        private boolean previewUrl;

        public TextBody(String body, boolean previewUrl) {
            this.body = body;
            this.previewUrl = previewUrl;
        }
    }

    @Data
    public static class DocumentMessage {
        @JsonProperty("messaging_product")
        private String messagingProduct = "whatsapp";
        private String to;
        private String type = "document";
        private DocumentBody document;

        public DocumentMessage(String to, String link, String filename, String caption) {
            this.to = to;
            this.document = new DocumentBody(link, filename, caption);
        }
    }

    @Data
    public static class DocumentBody {
        private String link;
        private String filename;
        private String caption;

        public DocumentBody(String link, String filename, String caption) {
            this.link = link;
            this.filename = filename;
            this.caption = caption;
        }
    }

    @Data
    public static class TemplateMessage {
        @JsonProperty("messaging_product")
        private String messagingProduct = "whatsapp";
        private String to;
        private String type = "template";
        private TemplateBody template;

        public TemplateMessage(String to, String templateName, String languageCode, List<TemplateComponent> components) {
            this.to = to;
            this.template = new TemplateBody(templateName, new Language(languageCode), components);
        }
    }

    @Data
    public static class TemplateBody {
        private String name;
        private Language language;
        private List<TemplateComponent> components;

        public TemplateBody(String name, Language language, List<TemplateComponent> components) {
            this.name = name;
            this.language = language;
            this.components = components;
        }
    }

    @Data
    public static class Language {
        private String code;
        public Language(String code) { this.code = code; }
    }

    @Data
    public static class TemplateComponent {
        private String type;
        private List<TemplateParameter> parameters;
    }

    @Data
    public static class TemplateParameter {
        private String type;
        private String text;
    }

    @Data
    public static class InteractiveMessage {
        @JsonProperty("messaging_product")
        private String messagingProduct = "whatsapp";
        private String to;
        private String type = "interactive";
        private InteractiveBody interactive;

        public InteractiveMessage(String to, InteractiveBody interactive) {
            this.to = to;
            this.interactive = interactive;
        }
    }

    @Data
    public static class InteractiveBody {
        private String type; // button or list
        private InteractiveHeader header;
        private InteractiveText body;
        private InteractiveText footer;
        private InteractiveAction action;
    }

    @Data
    public static class InteractiveHeader {
        private String type = "text";
        private String text;
        public InteractiveHeader(String text) { this.text = text; }
    }

    @Data
    public static class InteractiveText {
        private String text;
        public InteractiveText(String text) { this.text = text; }
    }

    @Data
    public static class InteractiveAction {
        private List<InteractiveButton> buttons;
    }

    @Data
    public static class InteractiveButton {
        private String type = "reply";
        private ButtonReply reply;

        public InteractiveButton(String id, String title) {
            this.reply = new ButtonReply(id, title);
        }
    }

    @Data
    public static class ButtonReply {
        private String id;
        private String title;
        public ButtonReply(String id, String title) { this.id = id; this.title = title; }
    }

    @Data
    public static class ApiResponse {
        @JsonProperty("messaging_product")
        private String messagingProduct;
        private List<Contact> contacts;
        private List<MessageResponse> messages;
    }

    @Data
    public static class Contact {
        private String input;
        @JsonProperty("wa_id")
        private String waId;
    }

    @Data
    public static class MessageResponse {
        private String id;
        @JsonProperty("message_status")
        private String messageStatus;
    }
}
