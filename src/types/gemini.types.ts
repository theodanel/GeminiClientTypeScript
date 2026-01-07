// Exercice 2 - Simple Types, Explicit / Inference, Specials
// 1. Type pour la clé API (string)

export type ApiKey = string;

// 2. Type pour le nom du modèle avec inférence
// Initialisez une variable avec "gemini-2.5-flash-lite"
export const modelName = "gemini-2.5-flash-lite";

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
export enum MessageRole {
    USER,
    MODEL,
    SYSTEM
}
// TODO: Créez un enum pour les niveaux de température
// LOW = 0.2, MEDIUM = 0.7, HIGH = 1.0
export enum TemperatureLevel {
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
export type MessagesHistory = Message[];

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
export interface RequestOptions {
    prompt: string;
    config?: GenerationConfig;
    history?: MessagesHistory; 
}

// TODO: Créez une interface pour une réponse réussie
// Propriétés :
// - success: true (literal type)
// - data: string
// - metadata: ResponseMetadata
export interface SuccessResponse {
    success: true; // Literal type: la valeur DOIT être true
    data: string;
    metadata: ResponseMetadata;
}

// TODO: Créez une interface pour une réponse échouée
// Propriétés :
// - success: false (literal type)
// - error: string
// - code: number
export interface ErrorResponse {
    success: false; // Literal type: la valeur DOIT être false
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
export interface Statistics {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
}

// TODO: Créez une fonction de casting pour vérifier si une réponse est un succès
// Fonction : isSuccessResponse(response: ApiResponse): response is SuccessResponse
export function isSuccessResponse(response: ApiResponse): response is SuccessResponse {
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

// 3. Méthode publique getStats
// Retour : Statistics
// Retourne une copie des statistiques

// 4. Méthode publique resetStats
// Retour : void
// Remet les statistiques à zéro

// 5. Getter modelInfo
// Retour : string
// Retourne "Model: {modelName}"

// TODO: Créez une classe GeminiClient
export class GeminiClient {
    // Propriétés privées :
    private apiKey: string;
    private modelName: string;
    private readonly baseUrl: string;
    private stats: Statistics;

    // Propriété publique :
    public debug: boolean;

    // Constructeur :
    // - Paramètres : apiKey: string, modelName?: string, debug?: boolean
    constructor(apiKey: string, modelName: string = "gemini-2.5-flash-lite", debug: boolean = false) {
        this.apiKey = apiKey;
        this.modelName = modelName;
        this.debug = debug;
        this.baseUrl = "https://generativelanguage.googleapis.com/v1beta";
        
        // Initialise stats à 0
        this.stats = {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            averageResponseTime: 0
        };
    }

    // 1. Méthode privée buildUrl
    private buildUrl(endpoint: string): string {
        return `${this.baseUrl}/${endpoint}?key=${this.apiKey}`;
    }

    // 2. Méthode publique async ask
    public async ask(options: RequestOptions): Promise<ApiResponse> {
        const startTime = Date.now();
        this.stats.totalRequests++;

        try {
            const url = this.buildUrl(`models/${this.modelName}:generateContent`);
            
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [{ text: options.prompt }],
                        },
                    ],
                    generationConfig: options.config || {
                        temperature: 0.7,
                        maxOutputTokens: 2048,
                    },
                })
            });

            const duration = Date.now() - startTime;

            if (!response.ok) {
                this.stats.failedRequests++;
                return {
                    success: false,
                    error: `API Error: ${response.statusText}`,
                    code: response.status
                };
            }

            const data = await response.json() as any;
            
            // Mise à jour des statistiques de succès
            this.stats.successfulRequests++;
            this.stats.averageResponseTime = 
                (this.stats.averageResponseTime * (this.stats.successfulRequests - 1) + duration) / this.stats.successfulRequests;

            return {
                success: true,
                data: data.candidates[0].content.parts[0].text,
                metadata: {
                    model: this.modelName,
                    tokensUsed: data.usageMetadata?.totalTokenCount || 0,
                    finishReason: data.candidates[0].finishReason
                }
            };

        } catch (error) {
            this.stats.failedRequests++;
            return {
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
                code: 500
            };
        }
    }

    // 3. Méthode publique getStats
    public getStats(): Statistics {
        // Retourne une copie des statistiques pour éviter la modification directe
        return { ...this.stats };
    }

    // 4. Méthode publique resetStats
    public resetStats(): void {
        this.stats = {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            averageResponseTime: 0
        };
    }

    // 5. Getter modelInfo
    public get modelInfo(): string {
        return `Model: ${this.modelName}`;
    }
}

// TODO: Créez un type Partial pour une configuration optionnelle
// Nom : PartialConfig
// Basé sur GenerationConfig mais toutes les propriétés optionnelles
export type PartialConfig = Partial<GenerationConfig>;

// TODO: Créez un type Required pour forcer toutes les propriétés
// Nom : RequiredConfig
// Basé sur GenerationConfig mais toutes les propriétés obligatoires
export type RequiredConfig = Required<GenerationConfig>;

// TODO: Créez un type Readonly pour une configuration immutable
// Nom : ImmutableConfig
// Basé sur GenerationConfig
export type ImmutableConfig = Readonly<GenerationConfig>;

// TODO: Créez un type Pick pour ne garder que certaines propriétés
// Nom : MinimalMessage
// Basé sur Message mais seulement role et content
export type MinimalMessage = Pick<Message, "role" | "content">;

// TODO: Créez un type Omit pour exclure certaines propriétés
// Nom : MessageWithoutTimestamp
// Basé sur Message mais sans timestamp
export type MessageWithoutTimestamp = Omit<Message, "timestamp">;

// TODO: Créez un type Record pour un dictionnaire de modèles
// Nom : ModelRegistry
// Clés : string, Valeurs : { name: string, description: string }
export type ModelRegistry = Record<string, { name: string; description: string }>;
