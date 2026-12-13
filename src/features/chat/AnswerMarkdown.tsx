import Markdown from "react-markdown";

export function AnswerMarkdown({ answer }: { answer: string }) {
  return (
    <div className="markdown chat-markdown">
      <Markdown
        skipHtml
        disallowedElements={["img"]}
        urlTransform={(url) => (/^https?:\/\//i.test(url) ? url : "")}
        components={{
          a: ({ href, children }) =>
            href ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
        }}
      >
        {answer}
      </Markdown>
    </div>
  );
}
