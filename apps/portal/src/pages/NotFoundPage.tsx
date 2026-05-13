import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="empty-state">
      <h1>页面不存在</h1>
      <p>当前路径没有匹配的工具。</p>
      <Link className="primary-link" to="/">
        返回首页
      </Link>
    </section>
  );
}
