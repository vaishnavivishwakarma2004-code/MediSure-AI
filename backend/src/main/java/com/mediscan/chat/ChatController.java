package com.mediscan.chat;

import jakarta.validation.Valid;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Map;
import java.util.concurrent.Semaphore;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final OpenAiChatService service;
    private final ArrayDeque<Instant> recent = new ArrayDeque<>();
    private final Semaphore active = new Semaphore(2);

    public ChatController(OpenAiChatService service) { this.service = service; }

    @GetMapping("/status")
    Map<String, Object> status() {
        return Map.of("configured", service.configured(), "provider", "OpenAI",
                "message", service.configured() ? "Server configured. Provider access is checked when you send."
                        : "Set OPENAI_API_KEY on the backend and restart it.");
    }

    @PostMapping(consumes = "application/json", produces = "application/json")
    Map<String, String> chat(@Valid @RequestBody ChatRequest request) {
        if (!request.validConversation()) throw new ChatFailure(HttpStatus.BAD_REQUEST,
                "Send alternating user/assistant messages ending in a user question, within the conversation limits.");
        if (!active.tryAcquire()) throw new ChatFailure(HttpStatus.TOO_MANY_REQUESTS,
                "Two requests are already running. Please wait and try again.");
        try {
            allowRequest();
            return Map.of("reply", service.reply(request));
        } finally { active.release(); }
    }

    private synchronized void allowRequest() {
        Instant now = Instant.now();
        while (!recent.isEmpty() && recent.peekFirst().isBefore(now.minusSeconds(60))) recent.removeFirst();
        if (recent.size() >= 15) throw new ChatFailure(HttpStatus.TOO_MANY_REQUESTS,
                "The local demo allows 15 requests per minute. Please wait before sending another.");
        recent.addLast(now);
    }
}
