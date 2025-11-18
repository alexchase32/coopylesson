
import React, { useRef, useLayoutEffect, useState, useCallback } from 'react';
import type { Section } from '../../types';
import { geminiService } from '../../services/geminiService';
import GeminiButton from '../../components/GeminiButton';

// This component is designed to be rendered in a hidden div for PDF generation
// It uses specific dimensions and styling to match the desired PDF output.

interface PrintableSlideProps {
  section: Section;
}

const PrintableSlide: React.FC<PrintableSlideProps> = ({ section }) => {
  const textRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState(48); // Start with a reasonable large font size
  
  const getSectionContent = (s: Section): string => {
      if (s.type === 'meta') {
          return s.content;
      }
      const inst = s.instructions ? `${s.instructions}\n\n` : '';
      const exLines = (s.exercises || []).map((ex, i) => `${s.numbering?.start ?? 1 + i}. ${ex}`).join('\n');
      return inst + exLines;
  };

  const [currentContent, setCurrentContent] = useState(getSectionContent(section));
  const [isLoading, setIsLoading] = useState(false);

  const adjustFontSize = useCallback(() => {
    const textElement = textRef.current;
    if (!textElement) return;

    // These dimensions are based on an 11in x 8.5in slide with 1in padding (9in x 6.5in content area)
    const containerHeight = 6.5 * 96; // 6.5 inches in pixels (at 96 DPI)
    let currentFontSize = 64; // Start high for adjustment
    textElement.style.fontSize = `${currentFontSize}px`;

    // Reduce font size until content fits
    while (textElement.scrollHeight > containerHeight && currentFontSize > 12) {
      currentFontSize -= 2;
      textElement.style.fontSize = `${currentFontSize}px`;
    }
    setFontSize(currentFontSize);
  }, [currentContent]); // Rerun when content changes

  useLayoutEffect(() => {
    adjustFontSize();
  }, [adjustFontSize]);


  const handleSummarize = async () => {
    setIsLoading(true);
    const summary = await geminiService.summarizeForBoard(section.title, currentContent);
    setCurrentContent(summary);
    setIsLoading(false);
  }

  return (
    <div className="w-[11in] h-[8.5in] bg-white p-[1in] flex flex-col relative border-t border-gray-200">
      <div className="flex justify-between items-center mb-[0.5in]">
        <h2 className="text-2xl text-gray-500 uppercase tracking-wider font-normal">
            {section.title}
        </h2>
        {currentContent.length > 200 && (
            <div className="absolute top-4 right-4 print:hidden">
              <GeminiButton onClick={handleSummarize} isLoading={isLoading} label="Summarize"/>
            </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-start text-left overflow-hidden">
        <div 
          ref={textRef} 
          className="font-sans whitespace-pre-wrap break-words"
          style={{ lineHeight: 1.4, fontSize: `${fontSize}px` }}
        >
          {currentContent}
        </div>
      </div>
    </div>
  );
};

export default PrintableSlide;
