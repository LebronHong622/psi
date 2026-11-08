/*
 * BaseLLM
 * 基础LLM类，定义了LLM的基本接口
*/
import 'dotenv/config'; // Load environment variables from .env file

abstract class BaseLLM<T> {
    model: string;
    apiKey: string;
    baseUrl: string;
    timeout: number;

    constructor() {
        this.model = process.env.MODEL || '';
        this.apiKey = process.env.API_KEY || '';
        this.baseUrl = process.env.API_BASE_URL || '';
        this.timeout = Number(process.env.API_TIMEOUT) || 60000;

        if (!this.model || !this.apiKey || !this.baseUrl) {
            throw new Error("模型ID、API密钥和服务地址必须被提供或在.env文件中定义。");
        }
    }

    public abstract think(message: T): Promise<string>;
}

export default BaseLLM;
