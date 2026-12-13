import 'dotenv/config';

export const searchDescription = '搜索网页，适用于查询时事、核实事实或补充知识库中缺少的信息。';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toText(value: unknown): string {
    if (typeof value === 'number') return String(value);
    return typeof value === 'string' ? value.trim() : '';
}

function formatResults(data: Record<string, unknown>): string {
    if (Array.isArray(data.answer_box_list)) {
        // SerpApi 的答案列表既可能是文本，也可能是带摘要的结果对象。
        const answers = data.answer_box_list
            .map(item => isRecord(item) ? toText(item.answer) || toText(item.snippet) : toText(item))
            .filter(Boolean);
        if (answers.length) return answers.join('\n');
    }

    if (isRecord(data.answer_box)) {
        const answer = toText(data.answer_box.answer);
        if (answer) return answer;
    }

    if (isRecord(data.knowledge_graph)) {
        const description = toText(data.knowledge_graph.description);
        if (description) return description;
    }

    if (!Array.isArray(data.organic_results)) return '';
    return data.organic_results
        .filter(isRecord)
        .map(item => [toText(item.title), toText(item.snippet)].filter(Boolean).join('\n'))
        .filter(Boolean)
        .slice(0, 3)
        .map((text, index) => `[${index + 1}] ${text}`)
        .join('\n\n');
}

/** 通过 SerpApi 搜索中文网页，返回可直接用作智能体观察结果的文本。 */
export async function search(query: string): Promise<string> {
    const input = query.trim();
    if (!input) return '错误：搜索内容不能为空。';

    const apiKey = process.env.SERPAPI_API_KEY?.trim();
    if (!apiKey) return '错误：请在环境变量或 .env 文件中配置 SERPAPI_API_KEY。';

    const url = new URL('https://serpapi.com/search.json');
    url.search = new URLSearchParams({
        engine: 'google',
        q: input,
        api_key: apiKey,
        gl: 'cn',
        hl: 'zh-cn',
    }).toString();

    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
        if (!response.ok) return `搜索失败：SerpApi 返回 HTTP ${response.status}。`;

        const data: unknown = await response.json();
        if (!isRecord(data)) return '搜索失败：SerpApi 响应格式异常。';
        if (data.error) return '搜索失败：SerpApi 返回了错误。';

        return formatResults(data) || `没有找到关于“${input}”的信息。`;
    } catch (error) {
        // 请求地址含有密钥，避免将原始异常传给模型。
        if (error instanceof Error && error.name === 'TimeoutError') return '搜索失败：请求超时。';
        return '搜索失败：无法获取 SerpApi 搜索结果。';
    }
}
