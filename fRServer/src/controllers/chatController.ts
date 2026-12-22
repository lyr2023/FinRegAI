import { Request, Response } from 'express';

export const chatStream = async (req: Request, res: Response) => {
    const { question } = req.body;
    if (!question) {
        return res.status(400).json({ msg: 'Question is required' });;
    }

    // SSE头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    // 模拟大模型分片输出
    const answer = "FinRegAI 是金融规范智能问答助手，可以检索制度文件、业务流程、限额规则、办理材料。后续会接入 RAG，优先引用内部规范原文，减少幻觉。"
    let i = 0;
    const timer = setInterval(() => {
        // SSE 格式：data: xxx\n\n
        if (i < answer.length) {
            res.write(`data: ${answer[i]}\n\n`);
            i++;
        } else {
            res.write("data: [DONE]\n\n");
            clearInterval(timer);
            res.end();
            return
        }
    }, 30)

    req.on('close', () => {
        clearInterval(timer);
        res.end();
    })
}