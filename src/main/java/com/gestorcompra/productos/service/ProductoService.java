package com.gestorcompra.productos.service;

import com.gestorcompra.productos.exception.ProductoNotFoundException;
import com.gestorcompra.productos.model.Producto;
import com.gestorcompra.productos.repository.ProductoRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository repository;

    public ProductoService(ProductoRepository repository) {
        this.repository = repository;
    }

    public List<Producto> listarTodos() {
        return repository.findAll();
    }

    public Producto buscarPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ProductoNotFoundException(id));
    }

    public List<Producto> buscarPorTipo(String tipoComida) {
        return repository.findByTipoComidaIgnoreCase(tipoComida);
    }

    public List<Producto> buscarCaducados() {
        return repository.findByFechaCaducidadBefore(LocalDate.now());
    }

    public Producto crear(Producto producto) {
        return repository.save(producto);
    }

    public Producto actualizar(Long id, Producto datos) {
        Producto existente = buscarPorId(id);
        existente.setNombre(datos.getNombre());
        existente.setTipoComida(datos.getTipoComida());
        existente.setFechaCaducidad(datos.getFechaCaducidad());
        return repository.save(existente);
    }

    public void eliminar(Long id) {
        buscarPorId(id); // lanza excepción si no existe
        repository.deleteById(id);
    }
}
