package com.mediscan.chat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:scan_test;MODE=MySQL", "spring.datasource.driver-class-name=org.h2.Driver", "spring.datasource.username=sa", "spring.datasource.password="})
@AutoConfigureMockMvc
class ScanIntegrationTest {
    @Autowired MockMvc mvc;

    @Test void savesListsAndDeletesScanMetadata() throws Exception {
        String body = """
            {"name":"Unknown package","generic":"Not available","strength":"Not available",
            "manufacturer":"Not available","batch":"Unreadable","expiry":"Unclear",
            "mfg":"Unreadable","mrp":"Unreadable","status":"Unable to identify",
            "category":"Unknown","uploaded":true}
            """;
        String response = mvc.perform(post("/api/scans").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.id").exists())
                .andReturn().getResponse().getContentAsString();
        String id = new com.fasterxml.jackson.databind.ObjectMapper().readTree(response).path("id").asText();
        mvc.perform(get("/api/scans")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(id));
        mvc.perform(delete("/api/scans/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/scans")).andExpect(jsonPath("$").isEmpty());
        mvc.perform(post("/api/scans").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated());
        mvc.perform(delete("/api/scans")).andExpect(status().isNoContent());
        mvc.perform(get("/api/scans")).andExpect(jsonPath("$").isEmpty());
    }
}
