package com.mediscan.chat;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/** Persists scan metadata. Uploaded photos are deliberately not stored in the database. */
@RestController
@RequestMapping("/api/scans")
public class ScanController {
    private final JdbcTemplate db;

    public ScanController(JdbcTemplate db) {
        this.db = db;
        db.execute("""
            CREATE TABLE IF NOT EXISTS scans (
              id VARCHAR(36) PRIMARY KEY, name TEXT NOT NULL, generic TEXT NOT NULL,
              strength TEXT NOT NULL, manufacturer TEXT NOT NULL, batch TEXT NOT NULL,
              date TEXT NOT NULL, expiry TEXT NOT NULL, mfg TEXT NOT NULL,
              mrp TEXT NOT NULL, status TEXT NOT NULL, category TEXT NOT NULL,
              uploaded INTEGER NOT NULL DEFAULT 0, demo INTEGER NOT NULL DEFAULT 1,
              created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """);
    }

    @GetMapping
    public List<Map<String, Object>> list() {
        return db.query("SELECT * FROM scans ORDER BY date DESC, created_at DESC LIMIT 100",
                (rs, row) -> Map.<String, Object>ofEntries(
                    Map.entry("id", rs.getString("id")), Map.entry("name", rs.getString("name")),
                    Map.entry("generic", rs.getString("generic")), Map.entry("strength", rs.getString("strength")),
                    Map.entry("manufacturer", rs.getString("manufacturer")), Map.entry("batch", rs.getString("batch")),
                    Map.entry("date", rs.getString("date")), Map.entry("expiry", rs.getString("expiry")),
                    Map.entry("mfg", rs.getString("mfg")), Map.entry("mrp", rs.getString("mrp")),
                    Map.entry("status", rs.getString("status")), Map.entry("category", rs.getString("category")),
                    Map.entry("uploaded", rs.getInt("uploaded") != 0), Map.entry("demo", rs.getInt("demo") != 0)));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> create(@RequestBody Map<String, Object> input) {
        String id = UUID.randomUUID().toString();
        String name = field(input, "name");
        String status = field(input, "status");
        if (!List.of("Information available", "Requires verification", "Expiry information unclear", "Unable to identify").contains(status))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid scan status");
        String date = LocalDate.now().toString();
        db.update("""
            INSERT INTO scans (id,name,generic,strength,manufacturer,batch,date,expiry,mfg,mrp,status,category,uploaded,demo)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, id, name, field(input,"generic"), field(input,"strength"), field(input,"manufacturer"),
            field(input,"batch"), date, field(input,"expiry"), field(input,"mfg"),
            field(input,"mrp"), status, field(input,"category"),
            Boolean.TRUE.equals(input.get("uploaded")) ? 1 : 0, 1);
        return Map.of("id", id, "date", date);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        if (db.update("DELETE FROM scans WHERE id = ?", id) == 0)
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Scan not found");
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clear() {
        db.update("DELETE FROM scans");
    }

    private String field(Map<String, Object> input, String key) {
        Object value = input.get(key);
        if (!(value instanceof String text) || text.isBlank() || text.length() > 200)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid " + key);
        return text.strip();
    }
}
