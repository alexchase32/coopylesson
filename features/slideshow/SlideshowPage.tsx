import React, { useState, useMemo, useEffect } from 'react';
import { getLesson } from '../../data/lessonData';
import type { Section, LessonData } from '../../types';
import Slide from './Slide';

interface SlideshowPageProps {
  lessonData: LessonData;
  courseId: string;
  lessonId: string;
}

const SlideshowPage: React.FC<SlideshowPageProps> = ({ lessonData, courseId, lessonId }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const lesson = useMemo(() => getLesson(lessonData, courseId, lessonId), [lessonData, courseId, lessonId]);

  const slideshowSections = useMemo(() => {
    return lesson?.sections.filter(s => s.visibility.slideshow) || [];
  }, [lesson]);
  
  useEffect(() => {
    setCurrentSlide(0);
  }, [courseId, lessonId]);

  if (!lesson) {
    return <div className="text-center text-red-500">Lesson not found.</div>;
  }
  
  if (slideshowSections.length === 0) {
    return <div className="text-center text-gray-500 p-8 bg-white rounded-lg shadow">No slideshow sections for this lesson.</div>;
  }

  const goToNext = () => {
    setCurrentSlide(prev => Math.min(prev + 1, slideshowSections.length - 1));
  };

  const goToPrev = () => {
    setCurrentSlide(prev => Math.max(prev - 1, 0));
  };

  return (
    <div className="flex flex-col h-[75vh] bg-white rounded-lg shadow-xl overflow-hidden border border-gray-200">
      <div className="relative flex-1">
        {slideshowSections.map((section, index) => (
          <Slide
            key={section.id}
            section={section}
            isActive={index === currentSlide}
          />
        ))}
      </div>
      <div className="flex justify-center items-center gap-4 p-4 bg-gray-100 border-t">
        <button
          onClick={goToPrev}
          disabled={currentSlide === 0}
          className="px-6 py-2 bg-indigo-600 text-white rounded-md disabled:bg-gray-300 transition-colors"
        >
          Previous
        </button>
        <span className="font-semibold text-gray-700">
          {currentSlide + 1} / {slideshowSections.length}
        </span>
        <button
          onClick={goToNext}
          disabled={currentSlide === slideshowSections.length - 1}
          className="px-6 py-2 bg-indigo-600 text-white rounded-md disabled:bg-gray-300 transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default SlideshowPage;