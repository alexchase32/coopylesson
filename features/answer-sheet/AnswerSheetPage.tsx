import React, { useState, useMemo } from 'react';
import { getLesson } from '../../data/lessonData';
import { STUDENTS } from '../../data/studentData';
import type { ExerciseSection, Student, LessonData } from '../../types';
import { geminiService } from '../../services/geminiService';
import GeminiButton from '../../components/GeminiButton';
import Modal from '../../components/Modal';
import { PrinterIcon } from '../../components/icons';

interface AnswerSheetPageProps {
  lessonData: LessonData;
  courseId: string;
  lessonId: string;
}

const AnswerBox: React.FC<{ section: ExerciseSection }> = ({ section }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [answerKey, setAnswerKey] = useState("");

    const handleGenerateKey = async () => {
        setIsLoading(true);
        const key = await geminiService.generateAnswerKey(section);
        setAnswerKey(key);
        setIsLoading(false);
        setIsModalOpen(true);
    };

    const start = section.numbering?.start ?? 1;
    const count = section.exercises?.length ?? 0;

    return (
        <>
            <div className="p-3 border-2 border-indigo-200 rounded-lg break-inside-avoid mb-5 bg-white">
                <div className="flex justify-between items-center pb-2 mb-2 border-b-2 border-indigo-200">
                    <h3 className="text-lg font-bold text-indigo-700">{section.title}</h3>
                    <div className="print:hidden">
                        <GeminiButton onClick={handleGenerateKey} isLoading={isLoading} label="Answer Key" />
                    </div>
                </div>
                {section.instructions && (
                    <p className="text-sm text-gray-600 mb-3">{section.instructions}</p>
                )}
                <div className="space-y-1">
                    {Array.from({ length: count }, (_, i) => (
                        <div key={i} className="flex items-center">
                            <span className="w-8 text-right mr-2 font-medium text-gray-700">{start + i}.</span>
                            <div className="flex-grow h-7 border-b border-dashed border-indigo-400"></div>
                        </div>
                    ))}
                </div>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Answer Key: ${section.title}`}>
                <div className="text-gray-700 whitespace-pre-wrap font-mono bg-gray-50 p-4 rounded-md">
                    {answerKey}
                </div>
            </Modal>
        </>
    );
};


const AnswerSheetForStudent: React.FC<{ student: Student, sections: ExerciseSection[] }> = ({ student, sections }) => (
    <div className="print:break-after-page">
        <div className="mb-8 text-center border-b-2 pb-4 border-gray-300">
            <h2 className="text-4xl font-bold text-gray-800">{student.name}</h2>
            <p className="text-lg text-gray-600 mt-1">ID: {student.id} | Period: {student.class_period}</p>
        </div>
        <div className="md:columns-2 md:gap-6">
            {sections.map((section) => (
                <AnswerBox key={section.id} section={section} />
            ))}
        </div>
    </div>
);


const AnswerSheetPage: React.FC<AnswerSheetPageProps> = ({ lessonData, courseId, lessonId }) => {
  const [selectedPeriods, setSelectedPeriods] = useState<Set<string>>(new Set());

  const lesson = useMemo(() => getLesson(lessonData, courseId, lessonId), [lessonData, courseId, lessonId]);

  const classPeriods = useMemo(() => {
    const periods = new Set(STUDENTS.map(s => s.class_period));
    return Array.from(periods).sort((a, b) => parseInt(a) - parseInt(b));
  }, []);

  const studentsToPrint = useMemo(() => {
    if (selectedPeriods.size === 0) return [];
    return STUDENTS.filter(s => selectedPeriods.has(s.class_period)).sort((a, b) => a.name.localeCompare(b.name));
  }, [selectedPeriods]);

  const answerSections = useMemo(() => {
    return lesson?.sections.filter(
      (s): s is ExerciseSection => s.type === 'exercise' && s.visibility.answerSheet
    ) || [];
  }, [lesson]);

  const handlePeriodToggle = (period: string) => {
    setSelectedPeriods(prev => {
        const newSet = new Set(prev);
        if (newSet.has(period)) {
            newSet.delete(period);
        } else {
            newSet.add(period);
        }
        return newSet;
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (!lesson) {
    return <div className="text-center text-red-500">Lesson not found.</div>;
  }
  
  return (
    <div className="bg-gray-100 p-4 rounded-lg print:p-0 print:bg-white">
      <div className="print:hidden">
        <div className="bg-indigo-600 text-white font-bold text-2xl p-4 rounded-t-lg text-center">
          EXAM ANSWER SHEET
        </div>
        <div className="bg-white p-4 rounded-b-lg shadow-md mb-4">
            <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Class Periods to Print</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {classPeriods.map(period => (
                        <div key={period}>
                            <input 
                                type="checkbox" 
                                id={`period-${period}`} 
                                checked={selectedPeriods.has(period)}
                                onChange={() => handlePeriodToggle(period)}
                                className="hidden peer"
                            />
                            <label 
                                htmlFor={`period-${period}`}
                                className="block w-full text-center p-2 border rounded-md cursor-pointer transition-colors peer-checked:bg-indigo-600 peer-checked:text-white peer-checked:border-indigo-600 hover:border-indigo-400"
                            >
                                {period}
                            </label>
                        </div>
                    ))}
                </div>
            </div>
          <button
            onClick={handlePrint}
            disabled={studentsToPrint.length === 0}
            className="w-full flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
          >
            <PrinterIcon />
            Print Sheets for {studentsToPrint.length} Student{studentsToPrint.length !== 1 ? 's' : ''}
          </button>
        </div>
      </div>

       <div id="printable-content" className="bg-white p-6 rounded-lg shadow-lg border-2 border-gray-200 print:shadow-none print:border-none print:rounded-none">
            {studentsToPrint.length > 0 ? (
                studentsToPrint.map(student => (
                    <AnswerSheetForStudent key={student.id} student={student} sections={answerSections} />
                ))
            ) : (
                <div className="text-center py-10 text-gray-500 print:hidden">
                    <p>Select one or more class periods to generate personalized answer sheets.</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default AnswerSheetPage;