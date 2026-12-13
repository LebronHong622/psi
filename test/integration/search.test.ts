import assert from 'node:assert/strict';
import test from 'node:test';

import { tools } from '../../src/index.js';

test('Search 应通过 SerpApi 真实搜索并返回与查询相关的结果', {
    skip: !process.env.SERPAPI_API_KEY?.trim() && '未配置 SERPAPI_API_KEY',
    timeout: 45_000,
}, async (t) => {
    const executor = new tools.ToolExecutor();
    executor.registerTool('Search', tools.searchDescription, tools.search);

    const search = executor.getTool('Search');
    assert.ok(search, '应能获取已注册的 Search 工具');

    const query = 'TypeScript 官方文档';
    const result = (await search(query)).trim();

    assert.ok(result, 'SerpApi 应返回非空搜索结果');
    assert.doesNotMatch(result, /^(错误：|搜索失败：|没有找到关于)/);
    assert.match(result, /TypeScript/i, '搜索结果应与 TypeScript 相关');

    t.diagnostic(`搜索词：${query}\n搜索结果：\n${result}`);
});
