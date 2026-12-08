import React from 'react';

interface RichTextProps {
  text: string;
  emClassName?: string;
}

/**
 * Safely renders plain text supporting line breaks (\n -> <br/>)
 * and *word* red emphasis markup without dangerouslySetInnerHTML.
 */
export const RichText: React.FC<RichTextProps> = ({
  text,
  emClassName = 'not-italic text-[#E60012]',
}) => {
  const lines = String(text || '').split('\n');

  return (
    <>
      {lines.map((line, lineIdx) => {
        const parts = line.split(/(\*[^*]+\*)/g);
        return (
          <React.Fragment key={lineIdx}>
            {parts.map((part, pIdx) => {
              if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
                return (
                  <em key={pIdx} className={emClassName}>
                    {part.slice(1, -1)}
                  </em>
                );
              }
              return <React.Fragment key={pIdx}>{part}</React.Fragment>;
            })}
            {lineIdx < lines.length - 1 && <br />}
          </React.Fragment>
        );
      })}
    </>
  );
};
