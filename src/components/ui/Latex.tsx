import "katex/dist/katex.min.css";
import katex from "katex";

interface Props {
  children: string;
  block?: boolean;
}

export default function Latex({ children, block = false }: Props) {
  try {
    const html = katex.renderToString(children, {
      displayMode: block,
      throwOnError: false,
      trust: true,
    });
    return (
      <span
        dangerouslySetInnerHTML={{ __html: html }}
        className={block ? "block my-3" : "inline"}
      />
    );
  } catch {
    return <span className="text-red-400">{children}</span>;
  }
}

/** Renders text mixing plain text and $...$ / $$...$$ LaTeX */
export function LatexMixed({ text }: { text: string }) {
  const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^$]+\$)/g);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("$$") && part.endsWith("$$")) {
          return <Latex key={i} block>{part.slice(2, -2)}</Latex>;
        }
        if (part.startsWith("$") && part.endsWith("$")) {
          return <Latex key={i}>{part.slice(1, -1)}</Latex>;
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}
