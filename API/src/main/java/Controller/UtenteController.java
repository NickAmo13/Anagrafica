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
import Entity.Indirizzo;
import Entity.Utente;
import Service.UtenteService;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/utenti")
@RequiredArgsConstructor
public class UtenteController {
    
    private final UtenteService utenteService;

    @PostMapping("/login")
    public ResponseEntity<Utente> login(@RequestBody LoginRequest req){
        return ResponseEntity.ok(utenteService.login(req.email, req.password));
    }

    @PostMapping
    public ResponseEntity<Utente> create(@RequestBody @Valid Utente utente){
        return ResponseEntity.status(HttpStatus.CREATED).body(utenteService.save(utente));
    }

    @GetMapping("/{id}/indirizzi")
    public ResponseEntity<List<Indirizzo>> findIndirizzi(@PathVariable int id){
        return ResponseEntity.ok(utenteService.findIndirizzi(utenteService.findById(id)));
    }

    @PutMapping("/{id}/indirizzi")
    public ResponseEntity<Void> addIndirizzo(@PathVariable int id, @RequestBody @Valid Indirizzo indirizzo){
        utenteService.addIndirizzo(utenteService.findById(id), indirizzo);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/indirizzi/{indirizzoId}")
    public ResponseEntity<Void> removeIndirizzo(@PathVariable int id, @PathVariable int indirizzoId){
        utenteService.removeIndirizzo(utenteService.findById(id), indirizzoId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id){
        utenteService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @Data
    static class LoginRequest {
        String email;
        String password;
    }
}
