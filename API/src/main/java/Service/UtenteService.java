package Service;

import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import Entity.Indirizzo;
import Entity.Utente;
import Repository.UtenteRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class UtenteService {
    private final UtenteRepository utenteRepository;

    public Utente findById(int id){
        return utenteRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Utente non trovato"));
    }

    public List<Indirizzo> findIndirizzi(Utente utente){
        if(utente.getIndirizzi() != null){
            return utente.getIndirizzi();
        }
        return null;
    }

    public void addIndirizzo(Utente utente, Indirizzo indirizzo){
        if(indirizzo != null){
            if(utente.getIndirizzi() == null){
                utente.setIndirizzi(new ArrayList<>());
            }
            utente.getIndirizzi().add(indirizzo);
            utenteRepository.save(utente);
        }
    }

    public void removeIndirizzo(Utente utente, int indirizzoId){
        if(utente.getIndirizzi() != null){
            utente.getIndirizzi().removeIf(i -> i.getId() == indirizzoId);
            utenteRepository.save(utente);
        }
    }

    public Utente login(String email, String password){
        return utenteRepository.findByEmail(email)
            .filter(u -> u.getPassword().equals(password))
            .orElseThrow(() -> new RuntimeException("Credenziali non valide"));
    }

    public Utente save(Utente utente) {
        return utenteRepository.save(utente);
    }

    public void delete(int id){
        utenteRepository.deleteById(id);
    }
}
