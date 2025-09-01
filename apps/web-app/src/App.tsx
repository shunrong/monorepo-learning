import React, { useState } from "react";
import { Button, Card } from "@hilime/ui";
import { formatDate, debounce } from "@hilime/utils";
import { APP_CONFIG, ROUTES, type User } from "@hilime/shared";

function App() {
  const [count, setCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  // 使用 utils 包中的防抖函数
  const debouncedSearch = React.useCallback(
    debounce((term: string) => {
      console.log("搜索:", term);
    }, 500),
    []
  );

  React.useEffect(() => {
    if (searchTerm) {
      debouncedSearch(searchTerm);
    }
  }, [searchTerm, debouncedSearch]);

  // 模拟用户数据
  const user: User = {
    id: "1",
    name: "张三",
    email: "zhangsan@example.com",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>{APP_CONFIG.NAME}</h1>
      <p>{APP_CONFIG.DESCRIPTION}</p>

      <Card title="计数器示例" shadow>
        <p>当前计数: {count}</p>
        <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
          <Button onClick={() => setCount(count + 1)}>增加</Button>
          <Button variant="secondary" onClick={() => setCount(count - 1)}>
            减少
          </Button>
          <Button variant="danger" onClick={() => setCount(0)}>
            重置
          </Button>
        </div>
      </Card>

      <Card title="搜索示例" shadow style={{ marginTop: "20px" }}>
        <input
          type="text"
          placeholder="输入搜索内容..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        />
        {searchTerm && (
          <p style={{ marginTop: "10px" }}>搜索内容: "{searchTerm}"</p>
        )}
      </Card>

      <Card title="用户信息" shadow style={{ marginTop: "20px" }}>
        <p>
          <strong>姓名:</strong> {user.name}
        </p>
        <p>
          <strong>邮箱:</strong> {user.email}
        </p>
        <p>
          <strong>创建时间:</strong> {formatDate(user.createdAt, "YYYY-MM-DD")}
        </p>
      </Card>

      <Card title="路由配置" shadow style={{ marginTop: "20px" }}>
        <ul>
          {Object.entries(ROUTES).map(([key, path]) => (
            <li key={key}>
              <strong>{key}:</strong> {path}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export default App;
