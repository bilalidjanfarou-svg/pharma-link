const STEPS = [
  {
    title: "Cherchez",
    text: "Tapez le nom du médicament, puis choisissez votre région ou votre ville.",
  },
  {
    title: "Comparez",
    text: "Voyez quelles pharmacies l'ont en stock, à quel prix, et lesquelles sont de garde.",
  },
  {
    title: "Contactez ou réservez",
    text: "Appelez, écrivez sur WhatsApp ou réservez, puis passez retirer votre médicament.",
  },
];

export default function HowItWorks() {
  return (
    <section className="how" aria-labelledby="how-title">
      <h3 id="how-title" className="how-title">Comment ça marche</h3>
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="step">
            <div className="step-n">{i + 1}</div>
            <h4>{s.title}</h4>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}