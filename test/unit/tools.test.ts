import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';

import { tools } from '../../src/index.js';

test('ToolExecutor 按注册顺序列出工具，重名时覆盖原函数和描述', async (t) => {
    const executor = new tools.ToolExecutor();
    assert.equal(executor.getAvailableTools(), '');
    assert.equal(executor.getTool('Echo'), undefined);

    executor.registerTool('Echo', '原样返回', input => input);
    executor.registerTool('Search', tools.searchDescription, tools.search);
    assert.equal(executor.getTool('Echo')?.('hello'), 'hello');

    const warn = t.mock.method(console, 'warn', () => {});
    executor.registerTool('Echo', '转为大写', async input => input.toUpperCase());
    assert.equal(warn.mock.callCount(), 1);
    assert.equal(await executor.getTool('Echo')?.('hello'), 'HELLO');
    assert.equal(executor.getAvailableTools(), `- Echo: 转为大写\n- Search: ${tools.searchDescription}`);
});

describe('Search', () => {
    const originalEnv = process.env;
    beforeEach(() => {
        process.env = { ...originalEnv, SERPAPI_API_KEY: 'test-key' };
    });
    afterEach(() => {
        process.env = originalEnv;
    });

    test('通过执行器调用中文搜索，优先返回答案列表', async (t) => {
        const request = t.mock.method(globalThis, 'fetch', async () => Response.json({
            answer_box_list: ['答案一', { snippet: '答案二' }],
            answer_box: { answer: '单个答案' },
        }));
        const executor = new tools.ToolExecutor();
        executor.registerTool('Search', tools.searchDescription, tools.search);
        const search = executor.getTool('Search');
        assert.ok(search);
        assert.equal(await search('C++ & 中文'), '答案一\n答案二');

        const [url] = request.mock.calls[0].arguments;
        assert.ok(url instanceof URL);
        assert.equal(url.origin + url.pathname, 'https://serpapi.com/search.json');
        assert.deepEqual(Object.fromEntries(url.searchParams), {
            engine: 'google', q: 'C++ & 中文', api_key: 'test-key', gl: 'cn', hl: 'zh-cn',
        });
    });

    test('依次回退到直接答案、知识图谱、前三条网页摘要和无结果提示', async (t) => {
        const pages = {
            organic_results: [1, 2, 3, 4].map(n => ({ title: `标题${n}`, snippet: `摘要${n}` })),
        };
        const graph = { ...pages, knowledge_graph: { description: '知识图谱' } };
        const request = t.mock.method(globalThis, 'fetch', async () => Response.json({
            ...graph, answer_box_list: [], answer_box: { answer: '直接答案' },
        }));
        assert.equal(await tools.search('问题'), '直接答案');
        request.mock.mockImplementation(async () => Response.json(graph));
        assert.equal(await tools.search('问题'), '知识图谱');
        request.mock.mockImplementation(async () => Response.json(pages));
        assert.equal(await tools.search('问题'), '[1] 标题1\n摘要1\n\n[2] 标题2\n摘要2\n\n[3] 标题3\n摘要3');
        request.mock.mockImplementation(async () => Response.json({}));
        assert.match(await tools.search('问题'), /没有找到.*问题/);
    });

    test('查询为空或未配置密钥时不发送请求', async (t) => {
        const request = t.mock.method(globalThis, 'fetch', async () => Response.json({}));
        assert.match(await tools.search('  '), /不能为空/);
        delete process.env.SERPAPI_API_KEY;
        assert.match(await tools.search('问题'), /SERPAPI_API_KEY/);
        assert.equal(request.mock.callCount(), 0);
    });

    test('请求失败时返回错误提示，避免将密钥传给模型', async (t) => {
        const request = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 429 }));
        assert.match(await tools.search('问题'), /HTTP 429/);
        request.mock.mockImplementation(async () => Response.json({ error: 'Invalid key: test-key' }));
        assert.match(await tools.search('问题'), /^搜索失败(?!.*test-key)/);
        request.mock.mockImplementation(async () => { throw new Error('api_key=test-key'); });
        assert.match(await tools.search('问题'), /^搜索失败(?!.*test-key)/);
    });
});
