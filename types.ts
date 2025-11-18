
export enum View {
  AnswerSheet = 'ANSWER_SHEET',
  Slideshow = 'SLIDESHOW',
  BoardConfig = 'BOARD_CONFIG',
}

export interface Student {
  id: number;
  name: string;
  class_period: string;
}

export interface Visibility {
  board: boolean;
  slideshow: boolean;
  answerSheet: boolean;
}

export interface ExerciseNumbering {
  mode: 'restart' | 'continue';
  start: number;
}

export interface ExerciseImage {
  label: string;
  src: string;
}

interface BaseSection {
  id: string;
  title: string;
  visibility: Visibility;
  timer?: [number, number];
  layout?: 'single' | 'two';
}

export interface MetaSection extends BaseSection {
  type: 'meta';
  content: string;
}

export interface ExerciseSection extends BaseSection {
  type: 'exercise';
  instructions: string;
  exercises: string[];
  numbering?: ExerciseNumbering;
  images?: ExerciseImage[];
}

export type Section = MetaSection | ExerciseSection;

export interface Lesson {
  id: string;
  title: string;
  sections: Section[];
}

export interface Course {
  id: string;
  name: string;
  lessons: Lesson[];
}

export interface LessonData {
  courses: Course[];
}