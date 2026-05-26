package com.gestorcompra.productos.controller;

import com.gestorcompra.productos.exception.ProductoNotFoundException;
import com.gestorcompra.productos.model.Producto;
import com.gestorcompra.productos.service.ProductoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoService service;

    public ProductoController(ProductoService service) {
        this.service = service;
    }

    /** GET /api/productos — lista todos los productos */
    @GetMapping
    public List<Producto> listarTodos() {
        return service.listarTodos();
    }

    /** GET /api/productos/{id} — obtiene un producto por id */
    @GetMapping("/{id}")
    public Producto buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    /** GET /api/productos/tipo/{tipo} — filtra por tipo de comida */
    @GetMapping("/tipo/{tipo}")
    public List<Producto> buscarPorTipo(@PathVariable String tipo) {
        return service.buscarPorTipo(tipo);
    }

    /** GET /api/productos/caducados — lista productos caducados */
    @GetMapping("/caducados")
    public List<Producto> buscarCaducados() {
        return service.buscarCaducados();
    }

    /** POST /api/productos — crea un nuevo producto */
    @PostMapping
    public ResponseEntity<Producto> crear(@Valid @RequestBody Producto producto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(producto));
    }

    /** PUT /api/productos/{id} — actualiza un producto existente */
    @PutMapping("/{id}")
    public Producto actualizar(@PathVariable Long id, @Valid @RequestBody Producto producto) {
        return service.actualizar(id, producto);
    }

    /** DELETE /api/productos/{id} — elimina un producto */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    /** Manejo de errores 404 */
    @ExceptionHandler(ProductoNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(ProductoNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", ex.getMessage()));
    }
}
