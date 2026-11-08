

import BaseLLM from '../core/base-llm.js';
import { OpenAiMessage } from './type.js';
import { OpenAI } from 'openai';

export default class OpenAILLM extends BaseLLM<OpenAiMessage[]> {
    private openai: OpenAI;

    constructor() {
        super();
        this.openai = new OpenAI({
            apiKey: this.apiKey,
            baseURL: this.baseUrl,
            timeout: this.timeout
        });
    }

    public async think(message: OpenAiMessage[]): Promise<string> {
        console.log(`🧠 正在调用 ${this.model} 模型...`);

        try {
            const stream = await this.openai.chat.completions.create({
                model: this.model,
                messages: message,
                stream: true
            });
            console.log("✅ 大语言模型响应成功...");

            let result = '';
            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content;
                if (!content) {
                    continue;
                }
                process.stdout.write(content);
                result += content;
            }
            process.stdout.write('\n');
            return result;

        } catch (error) {
            console.error(`❌ 调用LLM API时发生错误: ${error}`);
            return '';
        }
    }
}