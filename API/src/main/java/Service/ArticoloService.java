package Service;

import java.util.List;
import org.springframework.stereotype.Service;
import Entity.Articolo;
import Repository.ArticoloRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class ArticoloService {
    private final ArticoloRepository articoloRepository;

    public List<Articolo> findAll() {
        return articoloRepository.findAll();
    }

    public Articolo findById(int id) {
        return articoloRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Articolo non trovato: " + id));
    }

    public Articolo save(Articolo articolo) {
        articolo.setIva(articolo.getPrezzo() * 0.22);
        return articoloRepository.save(articolo);
    }

    public Articolo update(int id, Articolo articolo) {
        Articolo existing = findById(id);
        existing.setNome(articolo.getNome());
        existing.setPrezzo(articolo.getPrezzo());
        existing.setIva(articolo.getPrezzo()*0.22);
        existing.setDescription(articolo.getDescription());
        existing.setImmagine(articolo.getImmagine());
        return articoloRepository.save(existing);
    }

    public void delete(int id) {
        articoloRepository.deleteById(id);
    }
}