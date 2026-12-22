import { useState, useEffect, useRef } from 'react'
import type { Message } from './types/message'
import { useSSE } from './hooks/useSSE'

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const listRef = useRef<HTMLDivElement>(null);
  const { loading, startStream, closeSSE } = useSSE();

  // 自动滚动到底部
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages])

  // 发送消息，模拟回复
  const handleSend = async () => {
    const trimVal = input.trim();
    if (!trimVal) return;

    const userMsg: Message = {
      role: 'user',
      content: trimVal
    }
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // 先创建一条空的 assistant 消息用来追加流式文字
    const assistantId = Date.now();
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: "" },
    ]);

    await startStream("http://localhost:3001/api/chat", { question: trimVal }, {
      onMessage: (text) => {
        setMessages((prev) => {
          // 复制一份全新数组 + 新的最后一条消息，不原地修改
          const next = [...prev];
          const last = next[next.length - 1];
          if (last?.role === "assistant") {
            next[next.length - 1] = {
              ...last,
              content: last.content + text
            };
          }
          return next;
        });
      },
      onDone: () => {
        console.log("流式输出完成");
      },
      onError: (err) => {
        console.error("流式异常：", err);
      },
    });
  };

  // 监听回车键,发送消息
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div style={{ width: "100vw", height: "100vh", margin: 0, display: "flex", flexDirection: "column" }}>
      <header style={{ padding: "16px", background: "#222", color: "#fff" }}>
        <h2 style={{ margin: 0, color: "#fff" }}>FinRegAI 金融规范问答助手</h2>
      </header>

      <div ref={listRef} style={{ flex: 1, padding: "16px", overflowY: "auto", background: "#f5f5f5" }}>
        {messages.map((msg, index) => (
          <div key={index} style={{
            marginBottom: "12px",
            width: "fit-content",
            maxWidth: "60vw",
            padding: "10px 14px",
            borderRadius: "12px",
            background: msg.role === "user" ? "#2b78e4" : "#fff",
            color: msg.role === "user" ? "#fff" : "#333",
            marginLeft: msg.role === "user" ? "auto" : "0",
            whiteSpace: "pre-wrap",
            textAlign: "left",
            wordBreak: "break-word",  // 长单词换行
          }}>
            {msg.content}
          </div>
        ))}
        {loading && <div style={{ color: "#666" }}>思考中...</div>}
      </div>

      <div style={{ padding: "16px", background: "#fff", borderTop: "1px solid #ccc" }}>
        <input
          style={{ flex: 1, padding: "10px 14px", fontSize: "16px", border: "1px solid #ccc", borderRadius: "8px" }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={loading ? "正在回复..." : "输入你的问题..."}
          disabled={loading}
        />
        <button
          style={{
            marginLeft: "10px",
            padding: "10px 18px",
            border: "none",
            background: loading ? "#99b8e8" : "#2b78e4",
            color: "#fff",
            borderRadius: "8px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
          onClick={handleSend}
          disabled={loading}
        >发送
        </button>
      </div>
    </div>
  )
}

export default App
