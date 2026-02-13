import React from 'react';

interface MarkdownViewProps {
  content: string;
}

const MarkdownView: React.FC<MarkdownViewProps> = ({ content }) => {
  // Simple regex parser to highlight the specific OX AI tags
  const formatText = (text: string) => {
    return text.split('\n').map((line, index) => {
      // Header Tags: [MODE], [FINAL RESULT], etc.
      if (line.match(/^\[.*?\]/)) {
        return (
          <div key={index} className="text-cyan-400 font-bold font-mono mt-4 mb-2 text-sm tracking-wide">
            {line}
          </div>
        );
      }
      
      // Bullet points
      if (line.trim().startsWith('- ')) {
        return (
          <li key={index} className="ml-4 mb-1 text-slate-300">
            {line.replace('- ', '')}
          </li>
        );
      }

      // Standard paragraphs
      if (line.trim().length === 0) {
        return <div key={index} className="h-2" />;
      }

      return (
        <p key={index} className="text-slate-300 leading-relaxed mb-1">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="prose prose-invert max-w-none text-sm">
      {formatText(content)}
    </div>
  );
};

export default MarkdownView;