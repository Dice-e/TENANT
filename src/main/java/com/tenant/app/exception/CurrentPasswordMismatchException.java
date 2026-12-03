package com.tenant.app.exception;

public class CurrentPasswordMismatchException extends RuntimeException {

    public CurrentPasswordMismatchException() {
        super("Current password is incorrect.");
    }
}
