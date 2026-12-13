package com.ferrix.productos.repository;

import com.ferrix.productos.entity.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    boolean existsByReferenciaIgnoreCase(String referencia);

    boolean existsByReferenciaIgnoreCaseAndIdNot(String referencia, Long id);

    boolean existsByCategoria_Id(Long categoriaId);

    @Query("""
            select p from Producto p
            where (:categoriaId is null or p.categoria.id = :categoriaId)
              and (:termino is null
                   or lower(p.nombre) like lower(concat('%', :termino, '%'))
                   or lower(p.referencia) like lower(concat('%', :termino, '%')))
            order by p.id
            """)
    List<Producto> buscarPorCategoriaYTermino(
            @Param("categoriaId") Long categoriaId,
            @Param("termino") String termino);
}
