package com.gestorcompra.productos.repository;

import com.gestorcompra.productos.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findByTipoComidaIgnoreCase(String tipoComida);

    List<Producto> findByFechaCaducidadBefore(LocalDate fecha);
}
