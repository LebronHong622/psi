import assert from 'node:assert/strict';
import test from 'node:test';

import OpenAILLM from '../../src/llm/openai_llm.js';

test('OpenAILLM 应完成流式请求并返回拼接后的完整回答', {
    timeout: 120_000,
}, async () => {
    const llm = new OpenAILLM();

    const result = await llm.think([
        {
            role: 'system',
            content: '你是一个乐于助人的 AI 助手。',
        },
        {
            role: 'user',
            content: '请只回答：流式测试成功',
        },
    ]);

    assert.ok(result.trim(), '模型应返回非空回答；空回答通常表示 API 调用失败');

    console.log(`\n完整拼接结果：${result}`);
});
