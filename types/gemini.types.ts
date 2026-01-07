// Exercice 2 - Simple Types, Explicit / Inference, Specials
// 1. Type pour la clé API (string)

export type ApiKey = string;

// 2. Type pour le nom du modèle avec inférence
// Initialisez une variable avec "gemini-2.5-flash-lite"
export const modelName: string = "gemini-2.5-flash-lite";

// 3. Types spéciaux
// - Un type pour un timestamp (number)
// - Un type pour un flag de debug (boolean)
// - Un type any pour des métadonnées génériques
// - Un type unknown pour des réponses brutes

export type Timestamp = number;
export type DebugFlag = boolean;
export type GenericMetadata = any;
export type RawResponse = unknown;

// 4. Export des types






// Exercice 3 - Arrays, Object Types, Enums

// TODO: Créez un enum pour les rôles de messages
// Valeurs possibles : USER, MODEL, SYSTEM
enum MessageRole {
    USER,
    MODEL,
    SYSTEM
}
// TODO: Créez un enum pour les niveaux de température
// LOW = 0.2, MEDIUM = 0.7, HIGH = 1.0
enum TemperatureLevel {
    LOW = 0.2,
    MEDIUM = 0.7,
    HIGH = 1.0
}

// TODO: Définissez un type pour un message
// Propriétés :
// - role: utiliser l'enum MessageRole
// - content: string
// - timestamp: number

export type Message = { role: MessageRole; content: string; timestamp: number };


// TODO: Définissez un type pour l'historique des messages
// C'est un tableau de Message
export type messagesHistory = Message[];

// TODO: Définissez un type pour la configuration de génération
// Propriétés :
// - temperature: number
// - maxOutputTokens: number
// - topK: number (optionnel)
// - topP: number (optionnel)
export type GenerationConfig = { temperature: number; maxOutputTokens: number; topK?: number; topP?: number };


// TODO: Définissez un type pour les métadonnées de réponse
// Propriétés :
// - model: string
// - tokensUsed: number
// - finishReason: string (optionnel)

export type ResponseMetadata = { model: string; tokensUsed: number; finishReason?: string };






// Exercice 4 - Interfaces, Union, Casting

// TODO: Créez une interface pour les options de requête
// Propriétés :
// - prompt: string
// - config: GenerationConfig (optionnel)
// - history: MessageHistory (optionnel)
interface RequestOptions {
    prompt: string;
    config?: GenerationConfig;
    history?: messagesHistory;
}

// TODO: Créez une interface pour une réponse réussie
// Propriétés :
// - success: true (literal type)
// - data: string
// - metadata: ResponseMetadata
interface SuccessResponse {
    success: true;
    data: string;
    metadata: ResponseMetadata;
}

// TODO: Créez une interface pour une réponse échouée
// Propriétés :
// - success: false (literal type)
// - error: string
// - code: number
interface ErrorResponse {
    success: false;
    error: string;
    code: number;
}

// TODO: Créez un type union pour ApiResponse
// Peut être soit SuccessResponse soit ErrorResponse
export type ApiResponse = SuccessResponse | ErrorResponse;

// TODO: Créez une interface pour les statistiques
// Propriétés :
// - totalRequests: number
// - successfulRequests: number
// - failedRequests: number
// - averageResponseTime: number

interface Statistics {
    totalRequests: number;
    successFullRequests: number;
    failedRequests: number;
    averageReponseTime: number;
}




// TODO: Créez une fonction de casting pour vérifier si une réponse est un succès
// Fonction : isSuccessResponse(response: ApiResponse): response is SuccessResponse

function isSuccessResponse(response: ApiResponse): response is SuccessResponse {
    return response.success === true;
    
}


// Exercice 6 - Classes

// TODO: Importez les types et utilitaires nécessaires

// TODO: Créez une classe GeminiClient
// Propriétés privées :
// - apiKey: string
// - modelName: string
// - baseUrl: string (readonly)
// - stats: Statistics

// Propriété publique :
// - debug: boolean

// Constructeur :
// - Paramètres : apiKey: string, modelName?: string, debug?: boolean
// - Initialise toutes les propriétés
// - baseUrl = "https://generativelanguage.googleapis.com/v1beta"
// - Initialise stats à 0
// L'url finale doit être https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=APIKEY

// Méthodes à implémenter :

// 1. Méthode privée buildUrl
// Paramètres : endpoint: string
// Retour : string
// Construit l'URL complète avec la clé API

// 2. Méthode publique async ask
// Paramètres : options: RequestOptions
// Retour : Promise<ApiResponse>
// Envoie une requête à l'API Gemini
// Gère les erreurs et met à jour les statistiques
// La requête doit être un POST sur l'URL avec comme body :
/* 	{
       contents: [
          {
            parts: [{ text: "" }],
          },
        ],
       generationConfig: options.config || {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
    };
*/
// Référence de la réponse : https://ai.google.dev/api/generate-content#generatecontentresponse

// 3. Méthode publique getStats
// Retour : Statistics
// Retourne une copie des statistiques

// 4. Méthode publique resetStats
// Retour : void
// Remet les statistiques à zéro

// 5. Getter modelInfo
// Retour : string
// Retourne "Model: {modelName}"

class GeminiClient{
    private apiKey: string;
    private modelName: string;
    private readonly baseUrl: string;
    private stats: Statistics;

    public debug: boolean;


    public constructor(apiKey:string, modelName:string, debug:boolean){
        this.apiKey = apiKey;
        this.modelName = modelName;
        this.debug = debug;
        this.baseUrl = "https://generativelanguage.googleapis.com/v1beta";
        this.stats = { totalRequests: 0, successFullRequests: 0, failedRequests: 0, averageReponseTime: 0 };
    }

    private buildUrl(endpoint: string): string{
        return `${this.baseUrl}/models/${this.modelName}:${endpoint}?key=${this.apiKey}`;
    }

    public async ask(options: RequestOptions): Promise<ApiResponse>{
        const startTime = Date.now();
        this.stats.totalRequests++;

        try {
            const body = {
                contents: [
                    {
                        parts: [{ text: options.prompt }],
                    },
                ],
                generationConfig: options.config || {
                    temperature: 0.7,
                    maxOutputTokens: 2048,
                },
            };

            const response = await fetch(this.buildUrl("generateContent"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (response.ok && data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
                this.stats.successFullRequests++;
                const successResponse: SuccessResponse = {
                    success: true,
                    data: data.candidates[0].content.parts[0].text,
                    metadata: {
                        model: this.modelName,
                        tokensUsed: data.usageMetadata?.totalTokenCount || 0,
                        finishReason: data.candidates[0].finishReason,
                    },
                };
                return successResponse;
            } else {
                this.stats.failedRequests++;
                const errorResponse: ErrorResponse = {
                    success: false,
                    error: data.error?.message || "Unknown error",
                    code: response.status,
                };
                return errorResponse;
            }
        } catch (error) {
            this.stats.failedRequests++;
            return {
                success: false,
                error: error instanceof Error ? error.message : "Request failed",
                code: 500,
            };
        } finally {
            const responseTime = Date.now() - startTime;
            this.stats.averageReponseTime = (this.stats.averageReponseTime + responseTime) / 2;
        }
    }
}
