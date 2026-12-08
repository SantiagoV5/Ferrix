package com.ferrix.productos.service;

import com.ferrix.productos.dto.CategoriaRequest;
import com.ferrix.productos.dto.CategoriaResponse;
import com.ferrix.productos.entity.Categoria;
import com.ferrix.productos.repository.CategoriaRepository;
import com.ferrix.productos.repository.ProductoRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;

    public CategoriaService(CategoriaRepository categoriaRepository, ProductoRepository productoRepository) {
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
    }

    public List<CategoriaResponse> listar() {
        return categoriaRepository.findAllByOrderByIdAsc().stream().map(this::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse buscarPorId(Long id) {
        return aRespuesta(obtenerCategoria(id));
    }

    public CategoriaResponse crear(CategoriaRequest request) {
        if (categoriaRepository.existsByNombreIgnoreCase(request.nombre().trim())) {
            throw new IllegalArgumentException("Ya existe una categoria con ese nombre");
        }
        Categoria categoria = new Categoria(
                request.nombre().trim(),
                normalizarOpcional(request.descripcion()),
                request.activa());
        return aRespuesta(categoriaRepository.save(categoria));
    }

    public CategoriaResponse actualizar(Long id, CategoriaRequest request) {
        Categoria categoria = obtenerCategoria(id);
        if (categoriaRepository.existsByNombreIgnoreCaseAndIdNot(request.nombre().trim(), id)) {
            throw new IllegalArgumentException("Ya existe una categoria con ese nombre");
        }
        categoria.setNombre(request.nombre().trim());
        categoria.setDescripcion(normalizarOpcional(request.descripcion()));
        categoria.setActiva(request.activa());
        return aRespuesta(categoriaRepository.save(categoria));
    }

    public void eliminar(Long id) {
        Categoria categoria = obtenerCategoria(id);
        if (productoRepository.existsByCategoria_Id(id)) {
            throw new IllegalArgumentException("No se puede eliminar una categoria que tiene productos asociados");
        }
        categoriaRepository.delete(categoria);
    }

    private Categoria obtenerCategoria(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("No existe la categoria con ID " + id));
    }

    private CategoriaResponse aRespuesta(Categoria categoria) {
        return new CategoriaResponse(
                categoria.getId(),
                categoria.getNombre(),
                categoria.getDescripcion(),
                categoria.isActiva());
    }

    private String normalizarOpcional(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }
}
