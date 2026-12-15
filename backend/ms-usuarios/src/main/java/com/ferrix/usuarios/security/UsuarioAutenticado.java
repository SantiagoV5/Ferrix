package com.ferrix.usuarios.security;

import com.ferrix.usuarios.entity.Usuario;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.userdetails.User;

public class UsuarioAutenticado extends User {

    private final Long id;
    private final String nombre;

    public UsuarioAutenticado(Usuario usuario) {
        super(
                usuario.getCorreo(),
                usuario.getContrasenaHash(),
                usuario.isActivo(),
                true,
                true,
                true,
                AuthorityUtils.createAuthorityList("ROLE_" + usuario.getRol().getNombre().name()));
        this.id = usuario.getId();
        this.nombre = usuario.getNombre();
    }

    public Long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }
}
