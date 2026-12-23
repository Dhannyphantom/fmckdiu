import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
/** react-markdown does not render raw HTML, so author content cannot inject scripts. */
export function Markdown({ children }: { children: string }) {
  return <div className="prose-diu"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: ({ href, children: c }) => <a href={href} target="_blank" rel="noopener noreferrer nofollow">{c}</a> }}>{children}</ReactMarkdown></div>;
}
