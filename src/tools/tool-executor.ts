import type { ToolFunction, ToolRegistry } from './type.js';

interface RegisteredTool {
    description: string;
    execute: ToolFunction;
}

export default class ToolExecutor implements ToolRegistry {
    private readonly tools = new Map<string, RegisteredTool>();

    public registerTool(name: string, description: string, execute: ToolFunction): void {
        if (this.tools.has(name)) {
            console.warn(`工具 '${name}' 已存在，将被覆盖。`);
        }
        this.tools.set(name, { description, execute });
    }

    public getTool(name: string): ToolFunction | undefined {
        return this.tools.get(name)?.execute;
    }

    public getAvailableTools(): string {
        return Array.from(this.tools, ([name, tool]) => `- ${name}: ${tool.description}`).join('\n');
    }
}
