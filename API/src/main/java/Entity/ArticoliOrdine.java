package Entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import lombok.Data;

@Entity
@Table
@Data
public class ArticoliOrdine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @ManyToOne
    @JoinColumn
    private Articolo articolo;

    @JsonBackReference
    @ManyToOne
    @JoinColumn(name = "ordine_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Ordine ordine;

    private int quantita;

    private Double prezzoUnitario;
    private Double ivaUnitaria;
}
