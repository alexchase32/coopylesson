import React, { useState, useMemo } from 'react';
import { getLesson } from '../../data/lessonData';
import type { Section, LessonData } from '../../types';
import PrintableSlide from './PrintableSlide';

// Make TypeScript aware of the html2pdf library on the window object
declare const html2pdf: any;

interface BoardConfigPageProps {
  lessonData: LessonData;
  courseId: string;
  lessonId: string;
}

const BoardConfigPage: React.FC<BoardConfigPageProps> = ({ lessonData, courseId, lessonId }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const lesson = useMemo(() => getLesson(lessonData, courseId, lessonId), [lessonData, courseId, lessonId]);

  const boardSections = useMemo(() => {
    return lesson?.sections.filter(s => s.visibility.board) || [];
  }, [lesson]);
  
  const generatePdf = async () => {
    if (!lesson) return;
    setIsGenerating(true);
    
    const pdfContent = document.getElementById('pdf-content');
    if (!pdfContent) {
        setIsGenerating(false);
        return;
    }
    
    pdfContent.style.display = 'block';

    const options = {
      margin: 0,
      filename: `${lesson.title.replace(/\s+/g, '_')}_Board_Config.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'landscape' }
    };

    try {
      await html2pdf().set(options).from(pdfContent).save();
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please check the console for details.');
    } finally {
      // Use a timeout to ensure the PDF generation has completed visually
      setTimeout(() => {
        pdfContent.style.display = 'none';
        setIsGenerating(false);
      }, 500);
    }
  };

  if (!lesson) {
    return <div className="text-center text-red-500">Lesson not found.</div>;
  }
  
  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h2 className="text-2xl font-bold text-indigo-800 mb-4">Board Configuration PDF Generator</h2>
        <p className="text-gray-600 mb-6">
            This tool generates a landscape PDF with one page per "board-visible" section from your lesson. 
            Click the button below to generate and download the file.
        </p>
        <button
            onClick={generatePdf}
            disabled={isGenerating}
            className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-wait transition-all"
        >
            {isGenerating ? (
                <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating PDF...
                </>
            ) : 'Generate PDF'}
        </button>

        {/* Hidden container for PDF generation */}
        <div id="pdf-content" style={{ display: 'none' }}>
            {boardSections.map(section => (
                <PrintableSlide key={section.id} section={section} />
            ))}
        </div>
    </div>
  );
};

export default BoardConfigPage;