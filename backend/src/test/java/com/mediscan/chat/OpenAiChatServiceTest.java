package com.mediscan.chat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class OpenAiChatServiceTest {
    private final ObjectMapper mapper = new ObjectMapper();

    @Test void sendsServerInstructionsAndReadsRealResponseShape() throws Exception {
        var observed = new AtomicReference<String>();
        var authorization = new AtomicReference<String>();
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/responses", exchange -> {
            observed.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            authorization.set(exchange.getRequestHeaders().getFirst("Authorization"));
            byte[] reply = """
                {"status":"completed","output":[{"type":"message","role":"assistant",
                "content":[{"type":"output_text","text":"Use a clear front photo."}]}]}
                """.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, reply.length);
            exchange.getResponseBody().write(reply);
            exchange.close();
        });
        server.start();
        try {
            var service = new OpenAiChatService(mapper, "test-key-not-real", "test-model",
                    HttpClient.newHttpClient(), URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/responses"));
            assertEquals("Use a clear front photo.", service.reply(new ChatRequest(
                    List.of(new ChatRequest.Message("user", "How do I scan?")))));
            var sent = mapper.readTree(observed.get());
            assertFalse(sent.path("store").asBoolean());
            assertEquals("test-model", sent.path("model").asText());
            assertTrue(sent.path("instructions").asText().contains("Never claim a medicine"));
            assertEquals("Bearer test-key-not-real", authorization.get());
            assertFalse(observed.get().contains("test-key-not-real"));
        } finally { server.stop(0); }
    }

    @Test void handlesRefusalsAndRejectsIncompleteOrEmptyOutput() throws Exception {
        assertEquals("I cannot determine that.", OpenAiChatService.extractText(mapper.readTree("""
            {"status":"completed","output":[{"type":"message","role":"assistant",
            "content":[{"type":"refusal","refusal":"I cannot determine that."}]}]}
            """)));
        assertThrows(ChatFailure.class, () -> OpenAiChatService.extractText(mapper.readTree("{\"status\":\"incomplete\"}")));
        assertThrows(ChatFailure.class, () -> OpenAiChatService.extractText(mapper.readTree("{\"status\":\"completed\",\"output\":[]}")));
    }

    @Test void validatesConversationOrderingAndLimits() {
        assertFalse(new ChatRequest(List.of(new ChatRequest.Message("assistant", "hello"))).validConversation());
        assertFalse(new ChatRequest(List.of(new ChatRequest.Message("user", "x".repeat(2001)))).validConversation());
        assertTrue(new ChatRequest(List.of(new ChatRequest.Message("user", "hello"),
                new ChatRequest.Message("assistant", "hi"), new ChatRequest.Message("user", "help"))).validConversation());
    }
}
