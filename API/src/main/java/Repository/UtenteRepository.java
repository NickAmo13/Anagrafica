package Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import Entity.Indirizzo;
import Entity.Utente;

@Repository
public interface UtenteRepository extends JpaRepository<Utente, Integer> {
    // query base (findAll, findById, save, delete) già incluse

    java.util.Optional<Utente> findByEmail(String email);
}
