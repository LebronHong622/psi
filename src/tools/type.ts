export type ToolFunction = (input: string) => string | Promise<string>;

export interface ToolRegistry {
    registerTool(name: string, description: string, execute: ToolFunction): void;
    getTool(name: string): ToolFunction | undefined;
    getAvailableTools(): string;
}
