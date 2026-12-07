package com.ferrix.usuarios.dto;

import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.entity.Usuario;

public class UsuarioResponse {

    private final Long id;
    private final String nombre;
    private final String correo;
    private final boolean activo;
    private final NombreRol rol;

    public UsuarioResponse(Long id, String nombre, String correo, boolean activo, NombreRol rol) {
        this.id = id;
        this.nombre = nombre;
        this.correo = correo;
        this.activo = activo;
        this.rol = rol;
    }

    public static UsuarioResponse desde(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNombre(),
                usuario.getCorreo(),
                usuario.isActivo(),
                usuario.getRol().getNombre());
    }

    public Long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }

    public String getCorreo() {
        return correo;
    }

    public boolean isActivo() {
        return activo;
    }

    public NombreRol getRol() {
        return rol;
    }
}
