const API_URL = "http://localhost:5000/api/requests";

const firstNames = [
  "Marco",
  "Luca",
  "Giulia",
  "Francesca",
  "Andrea",
  "Matteo",
  "Alessandro",
  "Sara",
  "Elena",
  "Davide",
  "Chiara",
  "Simone",
  "Martina",
  "Giorgio",
  "Valentina",
];

const lastNames = [
  "Rossi",
  "Bianchi",
  "Ferrari",
  "Romano",
  "Esposito",
  "Russo",
  "Conti",
  "Greco",
  "Marino",
  "Gallo",
];

const subjects = [
  "Richiesta preventivo",
  "Informazioni sui servizi",
  "Richiesta appuntamento",
  "Collaborazione commerciale",
  "Richiesta consulenza",
  "Informazioni sui prezzi",
  "Richiesta assistenza",
  "Proposta di collaborazione",
  "Acquisto servizio",
  "Richiesta disponibilità",
];

const messages = [
  "Buongiorno, vorrei ricevere un preventivo dettagliato per i vostri servizi.",
  "Salve, sono interessato ai vostri servizi e vorrei maggiori informazioni.",
  "Vorrei fissare un appuntamento per discutere una possibile collaborazione.",
  "Avrei bisogno di conoscere i prezzi e le modalità di pagamento.",
  "Siamo un'azienda e cerchiamo un partner per una collaborazione continuativa.",
  "Vorrei sapere quali soluzioni proponete per la nostra attività.",
  "Potete contattarmi per discutere alcuni dettagli della vostra offerta?",
  "Sono interessato a ricevere una consulenza personalizzata.",
  "Vorrei conoscere i tempi di realizzazione e la vostra disponibilità.",
  "Avrei bisogno di un'offerta commerciale per la mia azienda.",
];

const sources = ["website", "email", "phone", "manual", "other"];

const statuses = [
  "new",
  "new",
  "new",
  "in_progress",
  "waiting",
  "converted",
  "rejected",
];

async function generateRequests() {
  let created = 0;
  let errors = 0;

  for (let i = 0; i < 50; i++) {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[i % lastNames.length];

    const request = {
      contact_name: `${firstName} ${lastName}`,
      contact_email: `cliente${i + 1}@example.com`,
      subject: subjects[i % subjects.length],
      message: messages[i % messages.length],
      source: sources[i % sources.length],
      status: statuses[i % statuses.length],
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error(`Errore richiesta ${i + 1}:`, error);
        errors++;
        continue;
      }

      created++;
      console.log(`Richiesta ${created}/50 creata: ${request.subject}`);
    } catch (error) {
      console.error("Errore di connessione:", error.message);
      errors++;
      break;
    }
  }

  console.log("\n--- RISULTATO ---");
  console.log(`Richieste create: ${created}`);
  console.log(`Errori: ${errors}`);
}

generateRequests();
