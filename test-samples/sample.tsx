import React, { useEffect, useState } from "react";

/** React sample for Wano: components, props, hooks, JSX. */
type CardProps = {
  title: string;
  count?: number;
  onSelect: (id: string) => void;
};

const ACCENT = "#f0c4ce";

export function Card({ title, count = 0, onSelect }: CardProps) {
  const [hover, setHover] = useState(false);

  useEffect(() => {
    // Side effect for demonstration
    document.title = title;
  }, [title]);

  return (
    <section
      className={hover ? "card card--active" : "card"}
      style={{ borderColor: ACCENT }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => onSelect(title)}
    >
      <h2>{title}</h2>
      <p>Items: {count}</p>
      {/* TODO: wire accessibility labels */}
    </section>
  );
}

export default function App() {
  return (
    <main>
      <Card title="Lantern" count={12} onSelect={(id) => console.log(id)} />
    </main>
  );
}
