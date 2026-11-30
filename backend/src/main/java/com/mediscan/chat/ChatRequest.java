package com.mediscan.chat;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ChatRequest(
        @NotNull @Size(min = 1, max = 11) List<@NotNull @Valid Message> messages) {
    public record Message(
            @NotBlank @Pattern(regexp = "user|assistant") String role,
            @NotBlank @Size(max = 4000) String content) {}

    public boolean validConversation() {
        if (messages == null || messages.isEmpty() || messages.size() % 2 == 0) return false;
        int characters = 0;
        for (int i = 0; i < messages.size(); i++) {
            Message message = messages.get(i);
            if (message == null || message.content() == null) return false;
            if (!(i % 2 == 0 ? "user" : "assistant").equals(message.role())) return false;
            if ("user".equals(message.role()) && message.content().length() > 2000) return false;
            characters += message.content().length();
        }
        return characters <= 18000;
    }
}
