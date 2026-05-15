package Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import Entity.ArticoliOrdine;

@Repository
public interface ArticoliOrdineRepository extends JpaRepository<ArticoliOrdine, Integer> {
    void deleteByOrdineId(int ordineId);
}
