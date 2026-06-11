export interface IUser {
    _id?: string;
    userId: string;
    name: string;
    createdAt?: Date;
    updatedAt?: Date;
}
export interface IMessage {
    role: "user" | "assistant" | "system";
    content: string;
    timestamp?: Date;
}
export interface IChat {
    _id?: string;
    userId: string;
    title: string;
    messages: IMessage[];
    createdAt?: Date;
    updatedAt?: Date;
}
export type MemoryType = "identity" | "preference" | "fact" | "context";
export declare enum MemoryCategory {
    SINGLE_VALUE = "single_value",
    MULTI_VALUE = "multi_value"
}
export interface IMemory {
    _id?: string;
    userId: string;
    username?: string;
    type: MemoryType;
    content: string;
    importance: number;
    memoryKey?: string | null;
    memoryVersion?: number;
    lastReferencedAt?: Date | null;
    category?: MemoryCategory;
    value?: string | null;
    normalizedValue?: string | null;
    sourceMessage?: string | null;
    confidence?: number;
    tags?: string[];
    status?: MemoryStatus;
    referenceCount?: number;
    embedding?: number[] | null;
    embeddingModelUsed?: string;
    vectorSearchEnabled?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
export type MemoryStatus = "active" | "obsolete" | "archived" | "contradicted";
export interface IMemoryExtractionResponse {
    store: boolean;
    type?: MemoryType;
    content?: string;
    importance?: number;
}
export interface IChatRequest {
    userId: string;
    chatId?: string;
    message: string;
}
export interface IChatResponse {
    chatId: string;
    message: IMessage;
    memories: IMemory[];
}
export interface IOllamaResponse {
    model: string;
    response: string;
    done: boolean;
    context?: number[];
}
//# sourceMappingURL=index.d.ts.map