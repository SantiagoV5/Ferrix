package com.ferrix.usuarios.dto;

public class TokenResponse {

    private final String tipo;
    private final String token;

    public TokenResponse(String token) {
        this.tipo = "Bearer";
        this.token = token;
    }

    public String getTipo() {
        return tipo;
    }

    public String getToken() {
        return token;
    }
}
