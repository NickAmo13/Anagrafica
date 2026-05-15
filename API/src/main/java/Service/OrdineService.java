package Service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import Entity.Articolo;
import Entity.ArticoliOrdine;
import Entity.Ordine;
import Repository.ArticoliOrdineRepository;
import Repository.ArticoloRepository;
import Repository.OrdineRepository;
import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class OrdineService {

    private final OrdineRepository ordineRepository;
    private final ArticoloRepository articoloRepository;
    private final ArticoliOrdineRepository articoliOrdineRepository;

    public List<Ordine> findAll(){
        return ordineRepository.findAll();
    }

    public Ordine findById(int id) {
        return ordineRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("Ordine non trovato: " + id));
    }

    public Ordine save(Ordine ordine){
        if (ordine.getArticoli() != null) {
            double totale = 0;
            for (ArticoliOrdine riga : ordine.getArticoli()) {
                // imposta il back-reference in modo che JPA salvi la foreign key
                riga.setOrdine(ordine);
                // recupera l'articolo completo (con prezzo) dal DB
                Articolo articolo = articoloRepository.findById(riga.getArticolo().getId())
                    .orElseThrow(() -> new RuntimeException("Articolo non trovato: " + riga.getArticolo().getId()));
                riga.setArticolo(articolo);
                riga.setPrezzoUnitario(articolo.getPrezzo());
                riga.setIvaUnitaria(articolo.getIva());
                totale += articolo.getPrezzo() * riga.getQuantita();
            }
            ordine.setTotale(totale);
        }
        ordine.setData(LocalDateTime.now());
        return ordineRepository.save(ordine);
    }

    public void delete(int id) {
        articoliOrdineRepository.deleteByOrdineId(id);
        ordineRepository.deleteById(id);
    }
}
