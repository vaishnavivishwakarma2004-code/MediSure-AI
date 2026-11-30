package com.mediscan.chat;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ChatErrors {
    @ExceptionHandler(ChatFailure.class)
    ResponseEntity<Map<String, String>> known(ChatFailure failure) {
        return ResponseEntity.status(failure.status()).body(Map.of("error", failure.getMessage()));
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, HttpMessageNotReadableException.class})
    ResponseEntity<Map<String, String>> invalid(Exception ignored) {
        return ResponseEntity.badRequest().body(Map.of("error",
                "Invalid chat request. Use text messages only, with at most 2,000 characters per question."));
    }
}
