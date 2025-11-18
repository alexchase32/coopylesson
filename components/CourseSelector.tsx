
import React from 'react';
import type { Course } from '../types';

interface CourseSelectorProps {
  courses: Course[];
  selectedCourseId: string;
  selectedLessonId: string;
  onCourseChange: (courseId: string) => void;
  onLessonChange: (lessonId: string) => void;
  currentCourse?: Course;
}

const CourseSelector: React.FC<CourseSelectorProps> = ({
  courses,
  selectedCourseId,
  selectedLessonId,
  onCourseChange,
  onLessonChange,
  currentCourse,
}) => {
  return (
    <div className="flex flex-col md:flex-row gap-4 md:items-center w-full">
      <div className="flex-1">
        <label htmlFor="course-select" className="block text-sm font-medium text-gray-700 mb-1">
          Course
        </label>
        <select
          id="course-select"
          value={selectedCourseId}
          onChange={(e) => onCourseChange(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
        >
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex-1">
        <label htmlFor="lesson-select" className="block text-sm font-medium text-gray-700 mb-1">
          Lesson
        </label>
        <select
          id="lesson-select"
          value={selectedLessonId}
          onChange={(e) => onLessonChange(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
        >
          {currentCourse?.lessons.map((lesson) => (
            <option key={lesson.id} value={lesson.id}>
              {lesson.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default CourseSelector;
