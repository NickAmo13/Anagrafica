package Controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import Entity.Articolo;
import Service.ArticoloService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/articoli")
@RequiredArgsConstructor
public class ArticoloController {

    private final ArticoloService articoloService;

    @GetMapping
    public ResponseEntity<List<Articolo>> findAll() {
        return ResponseEntity.ok(articoloService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Articolo> findById(@PathVariable int id) {
        return ResponseEntity.ok(articoloService.findById(id));
    }

    @PostMapping
    public ResponseEntity<Articolo> create(@RequestBody @Valid Articolo articolo) {
        return ResponseEntity.status(HttpStatus.CREATED).body(articoloService.save(articolo));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Articolo> update(@PathVariable int id, @RequestBody @Valid Articolo articolo) {
        return ResponseEntity.ok(articoloService.update(id, articolo));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        articoloService.delete(id);
        return ResponseEntity.noContent().build();
    }
}