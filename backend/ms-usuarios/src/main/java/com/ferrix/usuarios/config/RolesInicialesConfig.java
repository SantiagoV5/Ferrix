package com.ferrix.usuarios.config;

import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.entity.Rol;
import com.ferrix.usuarios.repository.RolRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

@Configuration
public class RolesInicialesConfig {

    @Bean
    @Order(1)
    public ApplicationRunner crearRolesIniciales(RolRepository rolRepository) {
        return args -> {
            for (NombreRol nombre : NombreRol.values()) {
                if (rolRepository.findByNombre(nombre).isEmpty()) {
                    rolRepository.save(new Rol(nombre));
                }
            }
        };
    }
}
