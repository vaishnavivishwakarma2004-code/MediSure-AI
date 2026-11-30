package com.mediscan.chat;

import org.springframework.http.HttpStatus;

final class ChatFailure extends RuntimeException {
    private final HttpStatus status;

    ChatFailure(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    HttpStatus status() { return status; }
}
