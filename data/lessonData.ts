import type { LessonData, Course, Lesson } from '../types';

export const INITIAL_LESSON_DATA: LessonData = {
  courses: [
    {
      id: "spanish1",
      name: "Spanish I",
      lessons: [
        {
          id: "saber",
          title: "Using 'saber'",
          sections: [
            {
              id: "s1_expectations",
              type: "meta",
              title: "Student Expectations",
              visibility: { board: true, slideshow: false, answerSheet: false },
              content: `TEKS: 114.39(c)(1)(A) — Use the target language to participate in simple conversations with teacher and peers.\nELPS: I will explain my answer using the stem "I know this because..." with vocabulary support.`
            },
            {
              id: "s1_i_can",
              type: "meta",
              title: "I Can",
              visibility: { board: true, slideshow: true, answerSheet: false },
              content: `I can communicate about what I know in Spanish using the appropriate form of "saber".`,
              timer: [2, 0],
              layout: "single"
            },
            {
              id: "s1_agenda",
              type: "meta",
              title: "Timed Agenda",
              visibility: { board: true, slideshow: false, answerSheet: false },
              content: `Do Now (5)\nI Do (5)\nWe Do - Guided Practice (5)\nYou Do - Activity 1 (6)\nCheck for Understanding (2)\nYou Do - Activity 2 (6)\nCheck for Understanding (2)\nYou Do - Activity 3 (6)\nExit Ticket (7)`
            },
            {
              id: "s1_homework",
              type: "meta",
              title: "Homework",
              visibility: { board: true, slideshow: false, answerSheet: false },
              content: `Complete conjugation practice for "saber", #1–15, due Thu; submit to Schoology.`
            },
            {
              id: "s1_do_now",
              type: "exercise",
              title: "Section 1: Do Now",
              visibility: { board: true, slideshow: true, answerSheet: true },
              instructions: 'Write three sentences using different forms of "saber".',
              exercises: [
                "Describe something you know how to do.",
                "Describe something your friend knows.",
                "Write a question asking what someone knows."
              ],
              timer: [5, 0],
              layout: "single",
              numbering: { mode: "restart", start: 1 }
            },
            {
              id: "s1_practice",
              type: "exercise",
              title: "Section 2: Practice Exercises",
              visibility: { board: true, slideshow: true, answerSheet: true },
              instructions: 'Complete the following sentences using the correct form of "saber".',
              exercises: [
                "Yo _____ (saber) hablar español.",
                "Ella _____ (saber) cocinar bien.",
                "Nosotros _____ (saber) la respuesta.",
                "Ellos _____ (saber) tocar la guitarra.",
                "Tú _____ (saber) dónde está la biblioteca."
              ],
              timer: [10, 0],
              layout: "two",
              numbering: { mode: "restart", start: 1 }
            },
            {
              id: "s1_exit_ticket",
              type: "exercise",
              title: "Section 3: Exit Ticket",
              visibility: { board: true, slideshow: true, answerSheet: true },
              instructions: 'Complete the dialogue using the correct forms of "saber".',
              exercises: [
                "Ana: ¿Tú _____ qué hora es?",
                "Carlos: No, no lo _____. ¿Por qué?",
                "Ana: Porque nosotros _____ que la película empieza a las 7."
              ],
              timer: [7, 0],
              layout: "single",
              numbering: { mode: "restart", start: 1 }
            }
          ]
        },
        {
            id: "ser_estar",
            title: "Ser vs. Estar",
            sections: [
                {
                    id: "s2_i_can",
                    type: "meta",
                    title: "I Can",
                    visibility: { board: true, slideshow: true, answerSheet: false },
                    content: "I can differentiate between 'ser' and 'estar' to describe states of being and characteristics.",
                    timer: [2,0]
                },
                {
                    id: "s2_do_now",
                    type: "exercise",
                    title: "Section 1: Do Now",
                    visibility: { board: true, slideshow: true, answerSheet: true },
                    instructions: "Choose 'ser' or 'estar' to complete the sentences.",
                    exercises: [
                        "Yo _____ (ser/estar) de Texas.",
                        "El café _____ (ser/estar) frío.",
                        "La fiesta _____ (ser/estar) en mi casa."
                    ],
                    timer: [5,0],
                    numbering: {mode: "restart", start: 1}
                }
            ]
        }
      ]
    },
    {
      id: "spanish2",
      name: "Spanish II",
      lessons: [
        {
          id: "subjunctive",
          title: "Subjunctive Mood",
          sections: [
             {
              id: "s3_i_can",
              type: "meta",
              title: "I Can",
              visibility: { board: true, slideshow: true, answerSheet: false },
              content: `I can express wishes, doubts, and emotions using the subjunctive mood.`,
              timer: [2, 0],
              layout: "single"
            },
            {
              id: "s3_practice",
              type: "exercise",
              title: "Section 1: Subjunctive Practice",
              visibility: { board: true, slideshow: true, answerSheet: true },
              instructions: 'Conjugate the verb in parenthesis into the present subjunctive.',
              exercises: [
                "Espero que tú _____ (venir) a la fiesta.",
                "Dudo que él _____ (tener) la respuesta.",
                "Quiero que nosotros _____ (hablar) con el profesor.",
                "Es importante que ellos _____ (estudiar) mucho."
              ],
              timer: [15, 0],
              layout: "two",
              numbering: { mode: "restart", start: 1 }
            },
            {
              id: "s3_match",
              type: "exercise",
              title: "Section 2: Match the Images",
              visibility: { board: true, slideshow: true, answerSheet: true },
              instructions: `Match each description to the correct image. Write the letter that corresponds to each picture.`,
              layout: "two",
              timer: [8, 0],
              images: [
                { label: "a", src: "sleeping.jpg" },
                { label: "b", src: "talking.jpg" },
                { label: "c", src: "running.jpg" },
                { label: "d", src: "eating.jpg" },
                { label: "e", src: "reading.jpg" },
                { label: "f", src: "writing.jpg" }
              ],
              exercises: [
                "Sleeping",
                "Talking",
                "Running",
                "Eating",
                "Reading",
                "Writing"
              ],
              numbering: { mode: "restart", start: 1 }
            }
          ]
        }
      ]
    }
  ]
};

export function getLesson(lessonData: LessonData, courseId: string, lessonId: string): Lesson | undefined {
  const course = lessonData.courses.find(c => c.id === courseId);
  if (!course) {
    console.error("Course not found: " + courseId);
    return undefined;
  }
  const lesson = course.lessons.find(l => l.id === lessonId);
  if (!lesson) {
    console.error("Lesson not found: " + lessonId);
    return undefined;
  }
  return lesson;
}