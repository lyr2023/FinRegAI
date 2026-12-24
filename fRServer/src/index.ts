import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';


const app = express();
// dotenv:从.env文件里读取键值对，加载到当前进程的环境变量中‌，让配置和代码分离。
// dotenv.config()是执行加载动作的方法，调用后即可通过 process.env 读取配置
dotenv.config();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// 流式对话模拟接口
app.post("/api/chat", async (req, res) => {
    const { question } = req.body;
    if (!question) {
        return res.status(400).json({ message: "question 不能为空" });
    }

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const answerText = `问题：${question}。FinRegAI 金融规范问答助手，目前为模拟流式返回。后续对接大模型后，将根据金融业务知识库给出对应规范说明。`;

    // 按 3～6 个字一组推送，而不是一个字一组
    const chunkSize = 4;
    for (let i = 0; i < answerText.length; i += chunkSize) {
        const chunk = answerText.slice(i, i + chunkSize);
        res.write(chunk);
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
    res.end();
});

app.get('/', (req, res) => {
    res.send("FinRegAI server running");
})

try {
    app.listen(port, () => {
        console.log(`✅ FinRegAI server listening on http://localhost:${port}`)
    })
} catch (error) {
    console.error("❌ 启动失败：", error);
}
