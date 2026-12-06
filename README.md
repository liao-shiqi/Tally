# Tally — 宴席礼金本（纯本地 PWA）

网页端礼金记账，支持安装到手机主屏幕（PWA）。账号与数据保存在本机浏览器，无需云端 API Key。

完整需求见：[REQUIREMENTS.md](./REQUIREMENTS.md)

## 启动（本机开发）

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。  
说明：开发模式下 Service Worker 默认关闭；**安装到主屏幕需先部署到 HTTPS 公网**（如 Vercel）。

## 部署后给亲友用（PWA）

1. 把代码推到 GitHub，用 [Vercel](https://vercel.com) 导入并 Deploy  
2. 得到链接如 `https://xxx.vercel.app`，发给亲友  
3. **安卓 Chrome**：打开链接 → 菜单「安装应用」/「添加到主屏幕」，或页面上的安装提示  
4. **iPhone**：用 **Safari** 打开 → 分享 →「添加到主屏幕」  
5. 各自注册账号使用；定期在「设置」下载 JSON 备份  

## 技术栈

- Next.js 15 + TypeScript + Tailwind  
- Dexie（IndexedDB）+ Web Crypto  
- `@ducanh2912/next-pwa`（Service Worker）  
- pinyin-pro、xlsx、recharts 

## 实现进度

- [x] 本地认证与礼金本功能  
- [x] PWA（manifest、图标、离线页、安装提示）  
