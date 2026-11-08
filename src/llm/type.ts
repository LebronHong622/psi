export interface OpenAiMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}
