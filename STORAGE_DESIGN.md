# 英语单词记忆项目 - 技术设计

## 一、存储方案对比

### 1. localStorage (当前方案)
- **容量**: ~5MB
- **持久性**: 永久存储（除非手动清除）
- **安全性**: 明文存储，极不安全
- **性能**: 同步读写，阻塞主线程
- **适用场景**: 小量配置、简单状态

### 2. IndexedDB (推荐)
- **容量**: 无限制（受浏览器和磁盘空间限制）
- **持久性**: 永久存储
- **安全性**: 可加密存储
- **性能**: 异步读写，非阻塞
- **适用场景**: 大量结构化数据、离线应用
- **优势**:
  - 支持索引和复杂查询
  - 支持事务和并发操作
  - 数据可迁移备份
  - 适合离线优先应用

### 3. Cookies
- **容量**: ~4KB
- **持久性**: 可设置过期时间
- **安全性**: 可设置 HttpOnly、Secure、SameSite
- **性能**: 每次请求自动携带，增加开销
- **适用场景**: Session ID、认证 token

### 4. SessionStorage
- **容量**: ~5MB
- **持久性**: 仅当前会话（标签页关闭即清除）
- **适用场景**: 临时会话数据

## 二、推荐方案

**学习数据存储**: IndexedDB
- 词汇量大，需要可靠存储
- 需要查询统计功能
- 支持离线使用

**密码认证**: Cookies (带 hashed token)
- 使用 SHA-256 哈希存储密码
- Cookie 设置 HttpOnly 和 Secure 标志
- 支持设置过期时间

## 三、数据结构设计

### IndexedDB Schema
```
Database: VocabMasterDB
├── Store: progress
│   ├── keyPath: word (string)
│   ├── Indexes: learned, mastered, lastReview
│   └── Fields: word, learned, mastered, difficult, lastReview, reviewCount
├── Store: settings
│   ├── keyPath: key
│   └── Fields: key, value
└── Store: statistics
    ├── keyPath: date
    └── Fields: date, wordsLearned, wordsReviewed, timeSpent
```

### Cookie Schema
```
Name: vocab_auth
Value: <sha256_hash_of_password>
Expires: 30 days
HttpOnly: true
Secure: true (HTTPS only)
SameSite: strict
```
