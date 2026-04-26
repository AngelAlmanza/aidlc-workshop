import DOMPurify from 'dompurify';

const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'em', 'u', 's',
  'ol', 'ul', 'li',
  'h1', 'h2', 'h3',
  'a', 'blockquote', 'code', 'pre',
];

const ALLOWED_ATTR = ['href', 'target', 'rel'];

interface SafeHtmlProps {
  html: string;
  className?: string;
}

export default function SafeHtml({ html, className }: SafeHtmlProps) {
  const sanitized = DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
  });

  return (
    <div
      className={className}
      data-testid="safe-html"
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}
