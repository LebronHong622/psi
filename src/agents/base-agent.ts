abstract class BaseAgent {
    private name: string;
    private llm: object;
    private systemPrompt: string;
    private history: Array<object>;
    private tools: Array<object>;
    private config: object;

    constructor(name: string, llm: object, systemPrompt: string, history: Array<object>, tools: Array<object>, config: object) {
        this.name = name;
        this.llm = llm;
        this.systemPrompt = systemPrompt;
        this.history = history;
        this.tools = tools;
        this.config = config;
    }

    public abstract run(input: string): Promise<string>;

}

export default BaseAgent;
