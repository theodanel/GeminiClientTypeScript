// TODO: Importez GeminiClient et les types nécessaires
import "dotenv/config";
import { GeminiClient } from "./types/gemini.types";

async function main() {
    // 1. Initialisez le client avec votre clé API via le .env
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
        console.error("La variable GEMINI_API_KEY est absente du fichier .env");
        return;
    }

    // 2. Créez une instance de GeminiClient avec le modèle "gemini-2.5-flash-lite"
    const client = new GeminiClient(
        apiKey,
        "gemini-2.5-flash-lite",
        true
    );

    console.log(client.modelInfo);

    try {
        // 3. Testez plusieurs requêtes avec différentes configurations
        console.log("Envoi de la requete 1...");
        const response1 = await client.ask({
            prompt: "Quel temps fait-il dans le nord de la France ?",
            config: { temperature: 0.4, maxOutputTokens: 200 }
        });

        if (response1.success) {
            console.log("Reponse 1:", response1.data);
        } else {
            console.log("Erreur requete 1:", response1.error);
        }

        // 4. Affichez les statistiques
        const statistics = client.getStats();
        console.log("Statistiques du client:", statistics);

    } catch (error) {
        // 5. Gérez les erreurs
        console.error("Erreur critique:", error);
    }
}

// TODO: Appelez la fonction main
main();