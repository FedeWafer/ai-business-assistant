const API_URL = "http://localhost:5000/api/requests";

async function analyzeRequests() {
  try {
    console.log("Recupero delle richieste...");

    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Impossibile recuperare le richieste.");
    }

    const requests = await response.json();

    if (!Array.isArray(requests) || requests.length === 0) {
      console.log("Nessuna richiesta da analizzare.");
      return;
    }

    console.log(`Trovate ${requests.length} richieste.\n`);

    let completed = 0;
    let errors = 0;

    for (const request of requests) {
      try {
        console.log(
          `Analisi ${completed + errors + 1}/${requests.length}: ${request.subject}`,
        );

        const analysisResponse = await fetch(
          `${API_URL}/${request.id}/analyze`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
          },
        );

        if (!analysisResponse.ok) {
          const error = await analysisResponse.text();
          throw new Error(error);
        }

        const analysis = await analysisResponse.json();

        completed++;

        console.log("Analisi completata:");
        console.log(`Categoria: ${analysis.category}`);
        console.log(`Priorità: ${analysis.priority}`);
        console.log(`Intento: ${analysis.intent}`);
        console.log("-----------------------------------");
      } catch (error) {
        errors++;
        console.error(`Errore richiesta ${request.id}:`, error.message);
      }
    }

    console.log("\n========== RISULTATO ==========");
    console.log(`Analisi completate: ${completed}`);
    console.log(`Errori: ${errors}`);
    console.log("================================");
  } catch (error) {
    console.error("Errore generale:", error.message);
  }
}

analyzeRequests();
