package Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import Entity.Ordine;

@Repository
public interface OrdineRepository extends JpaRepository<Ordine, Integer> {
    // query base (findAll, findById, save, delete) già incluse
}