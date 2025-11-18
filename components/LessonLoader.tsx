import React, { useState, useRef } from 'react';
import type { LessonData } from '../types';

interface LessonLoaderProps {
    lessonData: LessonData;
    onLoad: (data: LessonData) => void;
}

const LessonLoader: React.FC<LessonLoaderProps> = ({ lessonData, onLoad }) => {
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError(null);
        setSuccessMessage(null);

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string' || text.trim() === '') {
                    throw new Error("File is empty or could not be read.");
                }
                const data = JSON.parse(text);

                // Basic validation
                if (!data.courses || !Array.isArray(data.courses)) {
                    throw new Error("Invalid format: 'courses' array not found.");
                }

                onLoad(data);
                setSuccessMessage(`Successfully loaded lesson file: ${file.name}`);
            } catch (err: any) {
                console.error("Failed to parse lesson file:", err);
                setError(`Error parsing file. Make sure it's a valid JSON file. You can use the download button to get a correctly formatted template.`);
            } finally {
                // Reset file input to allow re-uploading the same file
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
            }
        };

        reader.onerror = () => {
            setError("Failed to read the file.");
        }

        reader.readAsText(file);
    };
    
    const handleDownload = () => {
        setError(null);
        setSuccessMessage(null);
        try {
            const jsonString = JSON.stringify(lessonData, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'lesson_plan_template.json';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            setSuccessMessage("Lesson plan template downloaded.");
        } catch (err) {
            console.error("Failed to create download file:", err);
            setError("Could not generate download file.");
        }
    };

    return (
        <div className="p-3 bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 <label
                    htmlFor="lesson-file-upload"
                    className="w-full flex items-center justify-center px-4 py-2 bg-indigo-500 text-white font-semibold rounded-md cursor-pointer hover:bg-indigo-600 transition-colors text-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    Load Lesson File
                </label>
                <input
                    id="lesson-file-upload"
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                />
                <button
                    onClick={handleDownload}
                    className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white font-semibold rounded-md cursor-pointer hover:bg-green-700 transition-colors text-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Download Template
                </button>
            </div>
            {error && <p className="text-red-600 text-sm mt-2 text-center font-medium">{error}</p>}
            {successMessage && <p className="text-green-700 text-sm mt-2 text-center font-medium">{successMessage}</p>}
        </div>
    );
};

export default LessonLoader;