import React, { useState, useMemo, useCallback } from 'react';
import { INITIAL_LESSON_DATA } from './data/lessonData';
import { View, LessonData, Course } from './types';
import CourseSelector from './components/CourseSelector';
import AnswerSheetPage from './features/answer-sheet/AnswerSheetPage';
import SlideshowPage from './features/slideshow/SlideshowPage';
import BoardConfigPage from './features/board-config/BoardConfigPage';
import { BookOpenIcon, PresentationChartBarIcon, PrinterIcon } from './components/icons';
import LessonLoader from './components/LessonLoader';

// FIX: Replaced inline prop types with a dedicated interface for clarity and to resolve TypeScript errors.
interface NavButtonProps {
  activeView: View;
  targetView: View;
  setView: React.Dispatch<React.SetStateAction<View>>;
  children: React.ReactNode;
}

const NavButton = ({ activeView, targetView, setView, children }: NavButtonProps) => {
  const isActive = activeView === targetView;
  const baseClasses = "flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ease-in-out transform hover:scale-105";
  const activeClasses = "bg-white text-indigo-600 shadow-md";
  const inactiveClasses = "bg-indigo-500 text-white hover:bg-indigo-400";
  return (
    <button onClick={() => setView(targetView)} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
      {children}
    </button>
  );
};

export default function App() {
  const [view, setView] = useState<View>(View.AnswerSheet);
  const [lessonData, setLessonData] = useState<LessonData>(INITIAL_LESSON_DATA);

  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    lessonData.courses[0]?.id || ''
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    lessonData.courses[0]?.lessons[0]?.id || ''
  );

  const handleLessonLoad = useCallback((newLessonData: LessonData) => {
    setLessonData(newLessonData);
    // Reset selections to the first available course and lesson to prevent errors
    const firstCourse = newLessonData.courses[0];
    if (firstCourse) {
      setSelectedCourseId(firstCourse.id);
      const firstLesson = firstCourse.lessons[0];
      if (firstLesson) {
        setSelectedLessonId(firstLesson.id);
      } else {
        setSelectedLessonId('');
      }
    } else {
      setSelectedCourseId('');
      setSelectedLessonId('');
    }
  }, []);

  const handleCourseChange = useCallback((courseId: string) => {
    setSelectedCourseId(courseId);
    const course = lessonData.courses.find(c => c.id === courseId);
    if (course && course.lessons.length > 0) {
      setSelectedLessonId(course.lessons[0].id);
    } else {
      setSelectedLessonId('');
    }
  }, [lessonData.courses]);

  const handleLessonChange = useCallback((lessonId: string) => {
    setSelectedLessonId(lessonId);
  }, []);
  
  const currentCourse = useMemo(() => lessonData.courses.find(c => c.id === selectedCourseId), [lessonData.courses, selectedCourseId]);

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-800">
      <header className="bg-indigo-600 text-white shadow-lg p-4 print:hidden">
        <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight mb-4 sm:mb-0">
            Gemini Lesson Planner
          </h1>
          <nav className="flex space-x-2 bg-indigo-700 p-1 rounded-lg">
              <NavButton activeView={view} targetView={View.AnswerSheet} setView={setView}>
                <PrinterIcon /> Answer Sheet
              </NavButton>
              <NavButton activeView={view} targetView={View.Slideshow} setView={setView}>
                <PresentationChartBarIcon /> Slideshow
              </NavButton>
              <NavButton activeView={view} targetView={View.BoardConfig} setView={setView}>
                <BookOpenIcon /> Board PDF
              </NavButton>
          </nav>
        </div>
      </header>
      
      <main className="container mx-auto p-4 md:p-6 print:p-0 print:m-0 print:max-w-full">
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200 mb-6 print:hidden space-y-4">
          <LessonLoader onLoad={handleLessonLoad} lessonData={lessonData} />
          <CourseSelector
            courses={lessonData.courses}
            selectedCourseId={selectedCourseId}
            selectedLessonId={selectedLessonId}
            onCourseChange={handleCourseChange}
            onLessonChange={handleLessonChange}
            currentCourse={currentCourse}
          />
        </div>

        <div className="transition-opacity duration-500 ease-in-out">
          {view === View.AnswerSheet && <AnswerSheetPage lessonData={lessonData} courseId={selectedCourseId} lessonId={selectedLessonId} />}
          {view === View.Slideshow && <SlideshowPage lessonData={lessonData} courseId={selectedCourseId} lessonId={selectedLessonId} />}
          {view === View.BoardConfig && <BoardConfigPage lessonData={lessonData} courseId={selectedCourseId} lessonId={selectedLessonId} />}
        </div>
      </main>
    </div>
  );
}