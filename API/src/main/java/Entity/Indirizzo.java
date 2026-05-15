package Entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table
@Data
public class Indirizzo {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    
    private String cap;
    private String via;
    private String citta;
    private String provincia;
}
