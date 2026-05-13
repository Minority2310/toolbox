import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { ToolCard } from "../components/ToolCard";
import { categories, tools } from "../data/tools";

export function HomePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("全部");

  const visibleTools = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tools.filter((tool) => {
      const matchesCategory = category === "全部" || tool.category === category;
      const matchesQuery =
        !normalizedQuery ||
        [tool.title, tool.description, tool.category, ...tool.keywords]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  return (
    <section className="home">
      <div className="home-heading">
        <p className="eyebrow">Online Toolbox</p>
        <h1>在线工具箱</h1>
        <p>多功能在线工具箱，提供丰富的效率工具。</p>
      </div>

      <div className="toolbar" role="search">
        <div className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索 JSON For You、Raffle..."
            aria-label="搜索工具"
          />
        </div>
        <div className="category-tabs" aria-label="工具分类">
          {["全部", ...categories].map((item) => (
            <button
              key={item}
              type="button"
              className={item === category ? "active" : undefined}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="tool-list">
        {visibleTools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </section>
  );
}
