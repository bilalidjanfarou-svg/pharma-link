// À REMPLIR avant la mise en ligne publique
const INFO = {
  editor: "À compléter (nom de la personne ou de la structure responsable du site)",
  address: "À compléter",
  email: "À compléter",
  host: "À compléter après la mise en ligne (nom de l'hébergeur)",
};

export default function Legal() {
  return (
    <section className="legal">
      <h2 className="title">Mentions légales et confidentialité</h2>

      <h3>Éditeur du site</h3>
      <ul>
        <li>Pharma-Link, édité par : {INFO.editor}</li>
        <li>Adresse : {INFO.address}</li>
        <li>Contact : {INFO.email}</li>
        <li>Hébergeur : {INFO.host}</li>
      </ul>

      <h3>Nature des informations</h3>
      <p>
        Pharma-Link est un service d'information. Les stocks, prix et horaires affichés sont
        fournis par les pharmacies ou, pour l'instant, à titre de démonstration : ils sont
        indicatifs et peuvent être inexacts. Confirmez toujours la disponibilité et le prix
        auprès de la pharmacie avant de vous déplacer.
      </p>
      <p>
        Le site ne donne aucun conseil médical et ne remplace pas l'avis d'un médecin ou d'un
        pharmacien. En cas d'urgence, contactez les services de santé.
      </p>

      <h3>Responsabilité</h3>
      <p>
        Pharma-Link s'efforce de maintenir des informations à jour mais ne peut garantir leur
        exactitude. Vous pouvez signaler une erreur depuis chaque fiche de pharmacie.
      </p>

      <h3>Données personnelles collectées</h3>
      <ul>
        <li>
          <strong>Réservation :</strong> votre nom, votre numéro de téléphone, le médicament et
          la quantité demandée.
        </li>
        <li>
          <strong>Signalement d'erreur :</strong> le motif choisi et le message facultatif.
        </li>
        <li>
          <strong>Espace pharmacie :</strong> l'identifiant de connexion de la pharmacie. Votre
          navigateur mémorise un jeton de connexion et le nom d'utilisateur pour vous garder
          connecté.
        </li>
        <li>
          <strong>Polices de caractères :</strong> elles sont actuellement chargées depuis les
          serveurs de Google, qui peuvent donc recevoir votre adresse IP.
        </li>
      </ul>
      <p>Le site n'utilise pas de cookies publicitaires et ne vend aucune donnée.</p>

      <h3>Utilisation et destinataires</h3>
      <p>
        Vos nom et téléphone de réservation sont transmis à la pharmacie concernée, pour qu'elle
        puisse vous répondre, et sont accessibles à l'équipe de Pharma-Link. Les réservations
        sont conservées le temps nécessaire à leur traitement.
      </p>

      <h3>Vos droits</h3>
      <p>
        Vous pouvez demander l'accès, la correction ou la suppression de vos données en écrivant
        à : {INFO.email}.
      </p>
    </section>
  );
}