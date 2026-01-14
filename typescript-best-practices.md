# TypeScript 最佳实践总结 (2025)

> 基于官方文档、GitHub 优秀实践和社区推荐的 TypeScript 编码规范

## 1. 严格模式 (Strict Mode)

**始终启用 `strict: true`**：这是 TypeScript 安全的基础。

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true
  }
}
```

**严格模式包含：**
- `strictNullChecks` - 防止 null/undefined 访问错误
- `noImplicitAny` - 禁止隐式 any 类型
- `strictFunctionTypes` - 函数类型严格检查
- `strictBindCallApply` - 严格绑定/调用/apply 检查

---

## 2. 类型安全优先

### 避免使用 `any`

```typescript
// ❌ Bad
function process(data: any) {
  return data.value;
}

// ✅ Good
interface ProcessData {
  value: string;
}

function process(data: ProcessData) {
  return data.value;
}
```

### 使用 `unknown` 替代 `any`（需要类型检查时）

```typescript
// ❌ Bad - any 绕过所有类型检查
function handleData(data: any) {
  console.log(data.value); // 运行时可能出错
}

// ✅ Good - unknown 强制类型守卫
function handleData(data: unknown) {
  if (data && typeof data === 'object' && 'value' in data) {
    console.log((data as { value: string }).value);
  }
}
```

---

## 3. 类型推断 (Type Inference)

**让 TypeScript 自动推断类型，减少冗余**

```typescript
// ❌ Bad - 冗余类型注解
const numbers: number[] = [1, 2, 3];
const name: string = "TypeScript";

// ✅ Good - 类型推断
const numbers = [1, 2, 3];        // 类型: number[]
const name = "TypeScript";        // 类型: string
const map = new Map();            // 类型: Map<any, any>
```

**函数参数仍需显式类型**

```typescript
// ✅ Good - 参数需要类型（除非上下文明确）
function greet(name: string) {
  return `Hello, ${name}`;
}

// ✅ Good - 回调函数类型推断
const numbers = [1, 2, 3];
const doubled = numbers.map(n => n * 2);  // TypeScript 推断为 number[]
```

---

## 4. 接口 (Interface) vs 类型别名 (Type)

### 使用 `interface` 定义对象结构

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

// 支持继承扩展
interface AdminUser extends User {
  permissions: string[];
}

// 支持声明合并
interface User {
  avatar?: string;
}
```

### 使用 `type` 处理联合类型、交叉类型、工具类型

```typescript
// 联合类型
type Status = "pending" | "success" | "error";

// 交叉类型
type ExtendedUser = User & {
  createdAt: Date;
};

// 工具类型
type PartialUser = Partial<User>;       // 所有属性可选
type RequiredUser = Required<User>;     // 所有属性必需
type PickUser = Pick<User, "id" | "name">;
type OmitUser = Omit<User, "email">;
```

### 选择规则

| 场景 | 推荐 | 原因 |
|------|------|------|
| 对象结构 | `interface` | 支持声明合并、继承 |
| 联合/交叉类型 | `type` | 更灵活 |
| 泛型约束 | `interface` | 语法更清晰 |

---

## 5. 泛型 (Generics)

**创建可复用的类型安全代码**

```typescript
// ✅ Good - 泛型函数
function firstElement<T>(arr: T[]): T | undefined {
  return arr[0];
}

// ✅ Good - 泛型接口
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

const userResponse: ApiResponse<User> = {
  data: { id: 1, name: "John", email: "john@example.com" },
  status: 200,
  message: "Success"
};

// ✅ Good - 泛型约束
function getLength<T extends { length: number }>(item: T): number {
  return item.length;
}
```

---

## 6. 工具类型 (Utility Types)

**充分利用内置工具类型**

```typescript
interface Config {
  host: string;
  port: number;
  ssl: boolean;
  timeout: number;
}

// Partial - 所有属性可选
type PartialConfig = Partial<Config>;

// Required - 所有属性必需
type RequiredConfig = Required<Config>;

// Readonly - 所有属性只读
type ReadonlyConfig = Readonly<Config>;

// Pick - 选择部分属性
type NetworkConfig = Pick<Config, "host" | "port">;

// Omit - 排除部分属性
type HttpConfig = Omit<Config, "ssl">;

// Record - 对象类型速写
type UserMap = Record<string, User>;

// NonNullable - 排除 null 和 undefined
type NonNullable<T> = T extends null | undefined ? never : T;
```

---

## 7. 只读属性 (Readonly)

**保护数据不被意外修改**

```typescript
interface User {
  readonly id: number;
  name: string;
}

const user: User = { id: 1, name: "TypeScript" };
user.name = "TS";        // ✅ 允许
// user.id = 2;          // ❌ 错误 - 只读

// 数组只读
const numbers: readonly number[] = [1, 2, 3];
// numbers.push(4);      // ❌ 错误

// 使用 ReadonlyArray
const names: ReadonlyArray<string> = ["Alice", "Bob"];
```

---

## 8. `const` 断言 (`as const`)

**获得字面量类型和深度只读**

```typescript
// ❌ Bad - 类型过于宽泛
const colors = ["red", "green", "blue"];
// 类型: string[]

// ✅ Good - 使用 const 断言
const colors = ["red", "green", "blue"] as const;
// 类型: readonly ["red", "green", "blue"]

// ✅ Good - 对象 const 断言
const config = {
  theme: "dark",
  language: "en"
} as const;
// 所有属性变为 readonly 和字面量类型
```

---

## 9. `satisfies` 操作符

**验证类型同时保留类型推断**

```typescript
// ❌ Bad - 类型丢失
const theme = {
  colors: {
    primary: "#0099ff",
    secondary: "#ff0099",
  },
} as const;
// 类型被强制转换

// ✅ Good - 使用 satisfies
const theme = {
  colors: {
    primary: "#0099ff",
    secondary: "#ff0099",
  },
} satisfies Record<string, Record<string, string>>;

// 优点：
// 1. 验证结构正确
// 2. 保留字面量类型推断
// 3. theme.colors.primary 仍然是 "#0099ff" 类型
```

---

## 10. 严格空值检查 (Strict Null Checks)

**利用可选属性和空值合并**

```typescript
interface User {
  name: string;
  avatar?: string;  // 可选属性
}

// ✅ Good - 可选链
const avatar = user.avatar?.toString();

// ✅ Good - 空值合并默认值
const displayName = user.avatar ?? "default-avatar.png";

// ✅ Good - 类型守卫
function processUser(user: User | null) {
  if (user) {
    // 在这个作用域中，user 不可能是 null
    console.log(user.name);
  }
}

// ✅ Good - 类型谓词
function isUser(value: unknown): value is User {
  return typeof value === "object" && value !== null && "name" in value;
}
```

---

## 11. 区分联合类型 (Discriminated Unions)

**安全的错误处理模式**

```typescript
type Result<T> = 
  | { success: true; data: T }
  | { success: false; error: Error };

function handleResult<T>(result: Result<T>) {
  if (result.success) {
    // TypeScript 知道 result.data 存在
    return result.data;
  } else {
    // TypeScript 知道 result.error 存在
    console.error(result.error);
    return null;
  }
}

// ✅ Good - 模式匹配
type LoadingState = { status: "loading" };
type SuccessState<T> = { status: "success"; data: T };
type ErrorState = { status: "error"; message: string };

type AsyncState<T> = LoadingState | SuccessState<T> | ErrorState;

function renderState<T>(state: AsyncState<T>) {
  switch (state.status) {
    case "loading":
      return "Loading...";
    case "success":
      return state.data;  // 类型安全
    case "error":
      return state.message;
  }
}
```

---

## 12. 模板字面量类型

**类型级别的字符串操作**

```typescript
type IconSize = "sm" | "md" | "lg";
type IconVariant = "solid" | "outline";

type IconName = `${IconSize}-${IconVariant}`;
// 类型: "sm-solid" | "sm-outline" | "md-solid" | ...

// ✅ Good - CSS 类名构建
type CSSProperty = "margin" | "padding";
type CSSDirection = "top" | "right" | "bottom" | "left";
type CSSPropertyDirection = `${CSSProperty}-${CSSDirection}`;
// 类型: "margin-top" | "margin-right" | ...
```

---

## 13. 函数重载 (Function Overloads)

**清晰的 API 设计**

```typescript
// ✅ Good - 重载签名
function len(s: string): number;
function len(arr: any[]): number;
function len(x: any) {
  return x.length;
}

// 调用时类型安全
len("hello");      // 返回 number
len([1, 2, 3]);    // 返回 number
```

---

## 14. 异步类型推断

**Promise 和 async/await 类型**

```typescript
// ✅ Good - Promise 类型
async function fetchUser(id: number): Promise<User> {
  const response = await fetch(`/users/${id}`);
  return response.json();
}

// ✅ Good - 推断 Promise 类型
const users = await fetchUsers();
// 类型: User[]

// ✅ Good - 工具类型
type Awaited<T> = T extends Promise<infer U> ? U : T;
type UserFromPromise = Awaited<ReturnType<typeof fetchUser>>;
// 类型: User
```

---

## 15. 模块和导入

**类型导入优化**

```typescript
// ✅ Good - 类型只导入
import type { User, Role } from "./types";

// ✅ Good - 值和类型分离
import { ApiClient } from "./client";
import type { ApiConfig } from "./client";

// ✅ Good - 使用 import 的类型注解
import { Component } from "./component";
const MyComponent: ComponentType = () => <div />;
```

---

## 16. 避免类型断言滥用

**使用类型守卫替代 `as`**

```typescript
interface User {
  id: number;
  name: string;
}

// ❌ Bad - 强制类型断言
function isUser(value: unknown): boolean {
  return (value as User).id !== undefined;
}

// ✅ Good - 类型守卫
function isUser(value: unknown): value is User {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof (value as User).id === "number"
  );
}

// ✅ Good - 验证后断言
function processValue(value: unknown) {
  if (isUser(value)) {
    // value 现在是 User 类型
    console.log(value.name);
  }
}
```

---

## 17. 实用建议

### 使用 ESLint + Prettier

```json
// .eslintrc.json
{
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/consistent-type-imports": "error"
  }
}
```

### 项目结构建议

```
src/
├── types/           # 全局类型定义
│   ├── index.ts
│   ├── user.ts
│   └── api.ts
├── interfaces/      # 接口定义
├── utils/           # 类型工具函数
└── components/      # 组件类型
```

---

## 18. TypeScript 5.x 新特性

### 使用 `using` 声明

```typescript
// 自动资源管理（类似 C# using）
{
  using file = new FileHandle("data.txt");
  file.write("Hello");
} // 文件自动关闭
```

### 装饰器增强

```typescript
// 新的装饰器语法
function logged(value: any, context: ClassAccessorDecoratorContext) {
  return {
    get() {
      console.log("Getting value");
      return value.get.call(this);
    }
  };
}

class Counter {
  @logged accessor value: number;
}
```

---

## 总结

| 原则 | 说明 |
|------|------|
| **类型安全第一** | 避免 any，使用 unknown |
| **利用类型推断** | 减少冗余注解 |
| **选择合适的工具** | interface vs type |
| **泛型抽象** | 复用类型安全代码 |
| **严格模式** | 启用所有严格检查 |
| **现代特性** | satisfies, as const, 模板字面量 |

> **最佳实践的核心原则**：让类型系统帮助你捕获错误，而不是绕过它。
