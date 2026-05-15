package Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import Entity.Articolo;

@Repository
public interface ArticoloRepository extends JpaRepository<Articolo, Integer> {
    // query base (findAll, findById, save, delete) già incluse
    
    List<Articolo> findByPrezzo(Double prezzo);
    List<Articolo> findByNomeContainingIgnoreCase(String nome);
    List<Articolo> findByDescriptionContainingIgnoreCase(String description);
}