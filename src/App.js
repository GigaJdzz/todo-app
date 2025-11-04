import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [taches, setTaches] = useState([]);
  const [texteNouvelleTache, setTexteNouvelleTache] = useState('');
  const [filtreActif, setFiltreActif] = useState('toutes');

  useEffect(() => {
    const tachesSauvegardees = localStorage.getItem('taches');
    if (tachesSauvegardees) {
      setTaches(JSON.parse(tachesSauvegardees));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('taches', JSON.stringify(taches));
  }, [taches]);

  const ajouterTache = (e) => {
    e.preventDefault();
    if (texteNouvelleTache.trim() === '') return;

    const nouvelleTache = {
      id: Date.now(),
      texte: texteNouvelleTache,
      terminee: false,
      dateCreation: new Date().toISOString()
    };

    setTaches([nouvelleTache, ...taches]);
    setTexteNouvelleTache('');
  };

  const basculerTache = (id) => {
    setTaches(taches.map(tache => 
      tache.id === id ? { ...tache, terminee: !tache.terminee } : tache
    ));
  };

  const supprimerTache = (id) => {
    setTaches(taches.filter(tache => tache.id !== id));
  };

  const modifierTache = (id, nouveauTexte) => {
    setTaches(taches.map(tache =>
      tache.id === id ? { ...tache, texte: nouveauTexte } : tache
    ));
  };

  const supprimerTachesTerminees = () => {
    setTaches(taches.filter(tache => !tache.terminee));
  };

  const tachesFiltrees = taches.filter(tache => {
    if (filtreActif === 'actives') return !tache.terminee;
    if (filtreActif === 'terminees') return tache.terminee;
    return true;
  });

  const nbTachesActives = taches.filter(t => !t.terminee).length;

  return (
    <div className="conteneur-principal">
      <header className="en-tete">
        <h1>Mes Tâches</h1>
      </header>

      <div className="conteneur-application">
        <form onSubmit={ajouterTache} className="formulaire-ajout">
          <input
            type="text"
            value={texteNouvelleTache}
            onChange={(e) => setTexteNouvelleTache(e.target.value)}
            placeholder="Ajouter une nouvelle tâche..."
            className="champ-saisie"
          />
          <button type="submit" className="bouton-ajouter">
            Ajouter
          </button>
        </form>

        <div className="barre-filtres">
          <button
            className={filtreActif === 'toutes' ? 'filtre actif' : 'filtre'}
            onClick={() => setFiltreActif('toutes')}
          >
            Toutes ({taches.length})
          </button>
          <button
            className={filtreActif === 'actives' ? 'filtre actif' : 'filtre'}
            onClick={() => setFiltreActif('actives')}
          >
            Actives ({nbTachesActives})
          </button>
          <button
            className={filtreActif === 'terminees' ? 'filtre actif' : 'filtre'}
            onClick={() => setFiltreActif('terminees')}
          >
            Terminées ({taches.length - nbTachesActives})
          </button>
        </div>

        <ul className="liste-taches">
          {tachesFiltrees.length === 0 ? (
            <div className="message-vide">
              {filtreActif === 'toutes' && "Aucune tâche pour le moment"}
              {filtreActif === 'actives' && "Aucune tâche active"}
              {filtreActif === 'terminees' && "Aucune tâche terminée"}
            </div>
          ) : (
            tachesFiltrees.map(tache => (
              <ElementTache
                key={tache.id}
                tache={tache}
                basculer={() => basculerTache(tache.id)}
                supprimer={() => supprimerTache(tache.id)}
                modifier={(nouveauTexte) => modifierTache(tache.id, nouveauTexte)}
              />
            ))
          )}
        </ul>

        {taches.length > 0 && taches.some(t => t.terminee) && (
          <button 
            className="bouton-nettoyer"
            onClick={supprimerTachesTerminees}
          >
            Supprimer les tâches terminées
          </button>
        )}
      </div>
    </div>
  );
}

function ElementTache({ tache, basculer, supprimer, modifier }) {
  const [enEdition, setEnEdition] = useState(false);
  const [texteEdition, setTexteEdition] = useState(tache.texte);

  const sauvegarderModification = () => {
    if (texteEdition.trim() === '') {
      supprimer();
      return;
    }
    modifier(texteEdition);
    setEnEdition(false);
  };

  const annulerModification = () => {
    setTexteEdition(tache.texte);
    setEnEdition(false);
  };

  const gererToucheClavier = (e) => {
    if (e.key === 'Enter') {
      sauvegarderModification();
    } else if (e.key === 'Escape') {
      annulerModification();
    }
  };

  if (enEdition) {
    return (
      <li className="element-tache en-edition">
        <input
          type="text"
          value={texteEdition}
          onChange={(e) => setTexteEdition(e.target.value)}
          onKeyDown={gererToucheClavier}
          onBlur={sauvegarderModification}
          className="champ-edition"
          autoFocus
        />
      </li>
    );
  }

  return (
    <li className={`element-tache ${tache.terminee ? 'terminee' : ''}`}>
      <div className="contenu-tache">
        <input
          type="checkbox"
          checked={tache.terminee}
          onChange={basculer}
          className="case-a-cocher"
        />
        <span 
          className="texte-tache"
          onDoubleClick={() => setEnEdition(true)}
        >
          {tache.texte}
        </span>
      </div>
      <button 
        className="bouton-supprimer"
        onClick={supprimer}
        aria-label="Supprimer la tâche"
      >
        ×
      </button>
    </li>
  );
}

export default App;
