package com.mediscan.chat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"mediscan.openai.api-key=", "spring.datasource.url=jdbc:h2:mem:mediscan;MODE=MySQL", "spring.datasource.driver-class-name=org.h2.Driver", "spring.datasource.username=sa", "spring.datasource.password="})
@AutoConfigureMockMvc
class ChatIntegrationTest {
    @Autowired MockMvc mvc;
    private final String question = "{\"messages\":[{\"role\":\"user\",\"content\":\"How do I scan?\"}]}";

    @Test void servesHelpPage() throws Exception {
        mvc.perform(get("/help.html")).andExpect(status().isOk());
    }

    @Test void statusDoesNotExposeSecrets() throws Exception {
        mvc.perform(get("/api/chat/status")).andExpect(status().isOk())
                .andExpect(jsonPath("$.configured").value(false))
                .andExpect(header().string("Cache-Control", "no-store"));
    }

    @Test void missingKeyIsHonestServiceError() throws Exception {
        mvc.perform(post("/api/chat").header("X-MediScan-Client", "web")
                .contentType("application/json").content(question))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value(org.hamcrest.Matchers.containsString("OPENAI_API_KEY")));
    }

    @Test void rejectsClientSystemInstructions() throws Exception {
        mvc.perform(post("/api/chat").header("X-MediScan-Client", "web")
                .contentType("application/json").content(question.replace("user", "system")))
                .andExpect(status().isBadRequest());
    }

    @Test void rejectsMissingClientHeader() throws Exception {
        mvc.perform(post("/api/chat").contentType("application/json").content(question))
                .andExpect(status().isForbidden());
    }

    @Test void rejectsForeignOrigin() throws Exception {
        mvc.perform(post("/api/chat").header("Origin", "https://example.com")
                .header("X-MediScan-Client", "web").contentType("application/json").content(question))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/chat").header("Origin", "null")
                .header("X-MediScan-Client", "web").contentType("application/json").content(question))
                .andExpect(status().isForbidden());
    }

    @Test void rejectsOversizedBodyAndEmptyConversation() throws Exception {
        mvc.perform(post("/api/chat").header("X-MediScan-Client", "web")
                .contentType("application/json").content("x".repeat(65537)))
                .andExpect(status().isPayloadTooLarge());
        mvc.perform(post("/api/chat").header("X-MediScan-Client", "web")
                .contentType("application/json").content("{\"messages\":[]}"))
                .andExpect(status().isBadRequest());
    }
}
