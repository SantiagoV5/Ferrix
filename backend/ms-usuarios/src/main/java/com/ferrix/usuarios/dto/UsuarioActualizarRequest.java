package com.ferrix.usuarios.dto;

import com.ferrix.usuarios.entity.NombreRol;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// contrasena es opcional: si llega null se conserva la actual
public record UsuarioActualizarRequest(
        @NotBlank @Size(max = 100) String nombre,
        @NotBlank @Email @Size(max = 150) String correo,
        @Size(min = 8, max = 72) String contrasena,
        @NotNull NombreRol rol,
        @NotNull Boolean activo) {
}
