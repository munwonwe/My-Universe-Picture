import Markdown, { defaultUrlTransform } from "react-markdown";
import { asset } from "../content.ts";

export default function PostMarkdown({ body }: { body: string }) {
  return (
    <div className="prose markdown">
      <Markdown
        skipHtml
        urlTransform={(url, key) =>
          key === "src"
            ? /^(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|avif)$/i.test(url)
              ? asset(url)
              : ""
            : defaultUrlTransform(url)
        }
        components={{
          img: ({ src, alt }) => (
            <img
              src={src || undefined}
              alt={alt ?? ""}
              loading="lazy"
              decoding="async"
            />
          ),
        }}
      >
        {body}
      </Markdown>
    </div>
  );
}
