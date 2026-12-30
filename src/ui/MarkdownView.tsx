import ReactMarkdown from 'react-markdown';

/** Renders model text. Raw HTML is ignored and images are dropped. */
export default function MarkdownView({ children }: { children: string }) {
  return (
    <div className="prose-room">
      <ReactMarkdown
        disallowedElements={['img']}
        components={{
          // Model headings must not compete with the page's own h1 and h2.
          h1: 'h3',
          h2: 'h3',
          a: ({ href, children: label }) => (
            <a href={href} className="text-link" rel="noreferrer noopener" target="_blank">
              {label}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
