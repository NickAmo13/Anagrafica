package Controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import Entity.Corriere;
import Entity.Ordine;
import Service.OrdineService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/ordini")
@RequiredArgsConstructor
public class OrdineController {

    private final OrdineService ordineService;

    @GetMapping("/corrieri")
    public ResponseEntity<Corriere[]> getCorrieri() {
        return ResponseEntity.ok(Corriere.values());
    }

    @GetMapping
    public ResponseEntity<List<Ordine>> findAll() {
        return ResponseEntity.ok(ordineService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ordine> findById(@PathVariable int id){
        return ResponseEntity.ok(ordineService.findById(id));
    }

    @PostMapping
    public ResponseEntity<Ordine> create(@RequestBody @Valid Ordine ordine) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ordineService.save(ordine));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        ordineService.delete(id);
        return ResponseEntity.noContent().build();
    }
        
    
}
