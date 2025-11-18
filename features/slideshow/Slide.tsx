
import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Section } from '../../types';
import { geminiService } from '../../services/geminiService';
import GeminiButton from '../../components/GeminiButton';
import Modal from '../../components/Modal';

interface SlideProps {
  section: Section;
  isActive: boolean;
}

const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const getImageUrl = (src: string): string => {
  if (/^https?:/i.test(src)) {
    return src;
  }
  const keyword = src.replace(/\.[^/.]+$/, '').replace(/_/g, '+') || 'spanish+classroom';
  return `https://source.unsplash.com/400x400/?${encodeURIComponent(keyword)}`;
};

const Slide: React.FC<SlideProps> = ({ section, isActive }) => {
  const initialTime = section.timer ? section.timer[0] * 60 + section.timer[1] : 0;
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const [isGeminiLoading, setIsGeminiLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [geminiContent, setGeminiContent] = useState("");

  const [isAnswerKeyLoading, setIsAnswerKeyLoading] = useState(false);
  const [isAnswerModalOpen, setIsAnswerModalOpen] = useState(false);
  const [answerKeyContent, setAnswerKeyContent] = useState("");

  const [isImagePromptLoading, setIsImagePromptLoading] = useState(false);
  const [imagePromptContent, setImagePromptContent] = useState("");
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageIdeas, setImageIdeas] = useState<Record<string, string>>({});

  useEffect(() => {
    setTimeLeft(initialTime);
    setIsTimerRunning(false);
    if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section.id]);

  useEffect(() => {
    setImageIdeas({});
    setImagePromptContent("");
    setIsImageModalOpen(false);
    setIsAnswerModalOpen(false);
    setAnswerKeyContent("");
  }, [section.id]);


  const startTimer = useCallback(() => {
     if (intervalRef.current) return;
     setIsTimerRunning(true);
     intervalRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
            if(prev <= 1) {
                if(intervalRef.current) window.clearInterval(intervalRef.current);
                intervalRef.current = null;
                setIsTimerRunning(false);
                return 0;
            }
            return prev - 1;
        });
     }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
      setIsTimerRunning(false);
    }
  }, []);

  const handleTimerClick = () => {
    if (isTimerRunning) {
      stopTimer();
    } else {
      startTimer();
    }
  };

  const handleGeneratePoints = async () => {
    setIsGeminiLoading(true);
    const content = section.type === 'meta' ? section.content : section.instructions;
    const points = await geminiService.generateTalkingPoints(section.title, content);
    setGeminiContent(points);
    setIsGeminiLoading(false);
    setIsModalOpen(true);
  }

  const handleGenerateAnswerKey = async () => {
    if (section.type !== 'exercise') return;
    setIsAnswerKeyLoading(true);
    const key = await geminiService.generateAnswerKey(section);
    setAnswerKeyContent(key);
    setIsAnswerKeyLoading(false);
    setIsAnswerModalOpen(true);
  };

  const handleGenerateImagePrompts = async () => {
    if (section.type !== 'exercise' || !section.images?.length) return;
    setIsImagePromptLoading(true);
    const response = await geminiService.generateImagePrompts(section);
    setIsImagePromptLoading(false);

    try {
      const parsed = JSON.parse(response);
      if (Array.isArray(parsed)) {
        const ideas: Record<string, string> = {};
        parsed.forEach((item) => {
          if (item?.label && item?.description) {
            ideas[String(item.label).toLowerCase()] = String(item.description);
          }
        });
        setImageIdeas(ideas);
      }
    } catch {
      // If parsing fails, just show the raw response in the modal.
    }

    setImagePromptContent(response);
    setIsImageModalOpen(true);
  };

  const content = section.type === 'meta' ? section.content : section.instructions;
  const isExerciseSection = section.type === 'exercise';
  const hasImages = isExerciseSection && section.images && section.images.length > 0;

  return (
    <>
    <div
      className={`absolute inset-0 p-8 flex flex-col items-center transition-opacity duration-500 ease-in-out ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
    >
        {section.timer && (
            <div 
                onClick={handleTimerClick}
                className={`absolute top-4 right-4 text-4xl font-bold p-2 rounded-lg cursor-pointer select-none border-2 transition-colors ${isTimerRunning ? 'text-red-500 border-red-500' : 'text-indigo-600 border-indigo-600'}`}
            >
                {formatTime(timeLeft)}
            </div>
        )}
      <div className="w-full max-w-4xl text-center">
        <h2 className="text-3xl font-bold text-indigo-700 pb-2 border-b-2 border-indigo-200">{section.title}</h2>
        <p className="text-xl text-gray-700 mt-4 whitespace-pre-line">{content}</p>
        <div className="absolute bottom-4 right-4 flex flex-col gap-2 items-end print:hidden">
          {isExerciseSection && (
            <>
              <GeminiButton onClick={handleGenerateAnswerKey} isLoading={isAnswerKeyLoading} label="Answer Key" />
              {hasImages && (
                <GeminiButton onClick={handleGenerateImagePrompts} isLoading={isImagePromptLoading} label="Image Prompts" />
              )}
            </>
          )}
          <GeminiButton onClick={handleGeneratePoints} isLoading={isGeminiLoading} label="Talking Points"/>
        </div>
      </div>
      
      {/* FIX: Use a type guard to ensure `section` is an ExerciseSection before accessing properties like `exercises` and `numbering`. */}
      {isExerciseSection && section.exercises.length > 0 && (
         <ul className={`mt-8 w-full max-w-4xl list-none p-0 ${section.layout === 'two' ? 'md:columns-2 gap-x-8' : ''}`}>
            {section.exercises.map((ex, i) => (
                <li key={i} className="text-2xl mb-6 flex text-left bg-gray-50 p-4 rounded-lg border border-gray-200 break-inside-avoid">
                    <span className="font-bold text-indigo-600 mr-4 min-w-[30px] text-right">{ (section.numbering?.start ?? 1) + i}.</span>
                    <span>{ex}</span>
                </li>
            ))}
        </ul>
      )}

      {hasImages && (
        <div className="mt-10 w-full max-w-4xl">
          <h3 className="text-2xl font-semibold text-indigo-700 text-left mb-4">Image Grid</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {section.images!.map((img) => {
              const idea = imageIdeas[img.label.toLowerCase()];
              return (
                <div key={img.label} className="bg-white border border-indigo-100 rounded-xl p-4 flex flex-col items-center shadow-sm">
                  <span className="text-sm font-bold uppercase tracking-wider text-indigo-500">{img.label}</span>
                  <div className="mt-2 w-full aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center">
                    <img
                      src={getImageUrl(img.src)}
                      alt={idea || img.src}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = `https://placehold.co/400x400/EEF2FF/312E81?text=${encodeURIComponent(img.label.toUpperCase())}`;
                      }}
                    />
                  </div>
                  <p className="mt-2 text-sm text-gray-600 text-center min-h-[48px] flex items-center justify-center">
                    {idea ? idea : 'Use Image Prompts to generate ideas.'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
    <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Talking Points: ${section.title}`}>
        <div className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-md" dangerouslySetInnerHTML={{ __html: geminiContent.replace(/\n/g, '<br />') }} />
    </Modal>
    <Modal isOpen={isAnswerModalOpen} onClose={() => setIsAnswerModalOpen(false)} title={`Answer Key: ${section.title}`}>
        <div className="text-gray-700 whitespace-pre-wrap font-mono bg-gray-50 p-4 rounded-md">
            {answerKeyContent}
        </div>
    </Modal>
    <Modal isOpen={isImageModalOpen} onClose={() => setIsImageModalOpen(false)} title={`Image Prompts: ${section.title}`}>
        <div className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-md">
            {imagePromptContent}
        </div>
    </Modal>
    </>
  );
};

export default Slide;
