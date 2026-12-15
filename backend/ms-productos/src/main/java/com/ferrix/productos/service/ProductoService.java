package com.ferrix.productos.service;

import com.ferrix.productos.dto.ProductoRequest;
import com.ferrix.productos.dto.ProductoResponse;
import com.ferrix.productos.entity.Categoria;
import com.ferrix.productos.entity.Producto;
import com.ferrix.productos.repository.CategoriaRepository;
import com.ferrix.productos.repository.ProductoRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProductoService(ProductoRepository productoRepository, CategoriaRepository categoriaRepository) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar(Long categoriaId, String termino) {
        if (categoriaId != null) {
            obtenerCategoria(categoriaId);
        }
        // Nunca null: PostgreSQL no puede inferir el tipo de un parametro nulo dentro de lower()
        String filtro = termino == null ? "" : termino.trim();
        List<Producto> productos = productoRepository.buscarPorCategoriaYTermino(categoriaId, filtro);
        return productos.stream().map(this::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse buscarPorId(Long id) {
        return aRespuesta(obtenerProducto(id));
    }

    public ProductoResponse crear(ProductoRequest request) {
        if (productoRepository.existsByReferenciaIgnoreCase(request.referencia().trim())) {
            throw new IllegalArgumentException("Ya existe un producto con esa referencia");
        }
        Categoria categoria = obtenerCategoria(request.categoriaId());
        Producto producto = new Producto(
                request.referencia().trim(),
                request.nombre().trim(),
                normalizarOpcional(request.descripcion()),
                request.precio(),
                request.activo(),
                normalizarOpcional(request.imagenUrl()),
                categoria);
        return aRespuesta(productoRepository.save(producto));
    }

    public ProductoResponse actualizar(Long id, ProductoRequest request) {
        Producto producto = obtenerProducto(id);
        if (productoRepository.existsByReferenciaIgnoreCaseAndIdNot(request.referencia().trim(), id)) {
            throw new IllegalArgumentException("Ya existe un producto con esa referencia");
        }
        Categoria categoria = obtenerCategoria(request.categoriaId());
        producto.setReferencia(request.referencia().trim());
        producto.setNombre(request.nombre().trim());
        producto.setDescripcion(normalizarOpcional(request.descripcion()));
        producto.setPrecio(request.precio());
        producto.setActivo(request.activo());
        producto.setImagenUrl(normalizarOpcional(request.imagenUrl()));
        producto.setCategoria(categoria);
        return aRespuesta(productoRepository.save(producto));
    }

    public void eliminar(Long id) {
        productoRepository.delete(obtenerProducto(id));
    }

    private Producto obtenerProducto(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("No existe el producto con ID " + id));
    }

    private Categoria obtenerCategoria(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("No existe la categoria con ID " + id));
    }

    private ProductoResponse aRespuesta(Producto producto) {
        return new ProductoResponse(
                producto.getId(),
                producto.getReferencia(),
                producto.getNombre(),
                producto.getDescripcion(),
                producto.getPrecio(),
                producto.isActivo(),
                producto.getImagenUrl(),
                producto.getCategoria().getId(),
                producto.getCategoria().getNombre());
    }

    private String normalizarOpcional(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }
}
