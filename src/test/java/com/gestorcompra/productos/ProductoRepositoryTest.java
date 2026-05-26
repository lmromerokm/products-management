package com.gestorcompra.productos;

import com.gestorcompra.productos.model.Producto;
import com.gestorcompra.productos.repository.ProductoRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class ProductoRepositoryTest {

    @Autowired
    private ProductoRepository repository;

    @Test
    void guardarYRecuperarProducto() {
        Producto p = new Producto("Manzana", "Frutas", LocalDate.of(2026, 8, 15));
        Producto guardado = repository.save(p);

        assertThat(guardado.getId()).isNotNull();
        assertThat(guardado.getNombre()).isEqualTo("Manzana");
        assertThat(guardado.getTipoComida()).isEqualTo("Frutas");
    }

    @Test
    void buscarPorTipoComida() {
        repository.save(new Producto("Salmón", "Pescado", LocalDate.of(2026, 6, 1)));
        repository.save(new Producto("Merluza", "Pescado", LocalDate.of(2026, 7, 1)));

        List<Producto> resultado = repository.findByTipoComidaIgnoreCase("pescado");
        assertThat(resultado).hasSize(2);
    }

    @Test
    void buscarCaducados() {
        repository.save(new Producto("Yogur natural", "Yogur", LocalDate.of(2020, 1, 1)));
        repository.save(new Producto("Leche UHT", "Leche", LocalDate.of(2099, 1, 1)));

        List<Producto> caducados = repository.findByFechaCaducidadBefore(LocalDate.now());
        assertThat(caducados).hasSize(1);
        assertThat(caducados.get(0).getNombre()).isEqualTo("Yogur natural");
    }

    @Test
    void eliminarProducto() {
        Producto p = repository.save(new Producto("Atún en lata", "Conservas", LocalDate.of(2028, 12, 31)));
        repository.deleteById(p.getId());

        assertThat(repository.findById(p.getId())).isEmpty();
    }
}
