
"use client";

import { useEffect, useState } from "react";

type Slide = {
  id: number;
  title: string;
  content: string;
  image?: string;
  images?: string[];
  layout?: "title" | "vocabulary" | "grammar" | "quiz";
};

export default function StudentPresentationPage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
const [selectedImage, setSelectedImage] = useState<string | null>(null);
const [lessonTitle, setLessonTitle] = useState("");
const [className, setClassName] = useState("");
const [level, setLevel] = useState("");
  useEffect(() => {
    const lessonId =
      window.location.pathname.split("/").pop() || "default";

    const storageKey = `pa_lesson_content_${lessonId}`;
const savedLessons = JSON.parse(
  localStorage.getItem("pa_lessons") || "[]"
);

const lessonInfo = savedLessons.find(
  (item: { id: string | number }) =>
    String(item.id) === lessonId
);

if (lessonInfo) {
  setLessonTitle(lessonInfo.title || "");
  setClassName(lessonInfo.className || "");
  setLevel(lessonInfo.level || "");
}
    const loadLesson = () => {
      const data = localStorage.getItem(storageKey);

      if (!data) {
        setSlides([]);
        setCurrentIndex(0);
        setLoading(false);
        return;
      }

      try {
        const parsed = JSON.parse(data);

        let loadedSlides: Slide[] = [];

        if (Array.isArray(parsed.slides)) {
          loadedSlides = parsed.slides.map(
            (slide: Slide, index: number) => {
              const images =
                slide.images && slide.images.length > 0
                  ? slide.images
                  : slide.image
                    ? [slide.image]
                    : [];

              return {
                ...slide,
                id: slide.id || index + 1,
                images,
                image: images[0] || "",
              };
            }
          );
        } else if (parsed.slide) {
          loadedSlides = [
            {
              id: 1,
              title: "Slide 1",
              content: parsed.slide,
              images: [],
            },
          ];
        }

        setSlides(loadedSlides);

        setCurrentIndex((previous) =>
          Math.min(previous, Math.max(0, loadedSlides.length - 1))
        );
      } catch {
        setSlides([]);
      }

      setLoading(false);
    };

    loadLesson();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) {
        loadLesson();
      }
    };

    const handleFocus = () => {
      loadLesson();
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  const currentSlide = slides[currentIndex];

  const currentImages = currentSlide
    ? currentSlide.images?.length
      ? currentSlide.images
      : currentSlide.image
        ? [currentSlide.image]
        : []
    : [];

  const goPrevious = () => {
    setCurrentIndex((index) => Math.max(0, index - 1));
  };

  const goNext = () => {
    setCurrentIndex((index) =>
      Math.min(slides.length - 1, index + 1)
    );
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        setCurrentIndex((index) =>
          Math.min(slides.length - 1, index + 1)
        );
      }

      if (event.key === "ArrowLeft") {
        setCurrentIndex((index) => Math.max(0, index - 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [slides.length]);

  const progress =
    slides.length > 0
      ? ((currentIndex + 1) / slides.length) * 100
      : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Loading lesson...
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 p-6 text-center">
        <h1 className="text-2xl font-bold mb-3 text-slate-800">
          No lesson content yet
        </h1>
        <p className="text-slate-500">
          Please ask your teacher to prepare this lesson.
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* HEADER */}
      <header className="flex justify-between items-center px-5 py-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-blue-400">
            PA English
          </h1>

<div className="text-xs text-slate-400 mt-1 space-y-1">
  <p>Student Presentation</p>

  {lessonTitle && (
    <p className="text-white font-semibold">
      Lesson: {lessonTitle}
    </p>
  )}

  {className && <p>Class: {className}</p>}

  {level && <p>Level: {level}</p>}
</div>

        </div>

        <button
          onClick={toggleFullscreen}
          className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm transition"
        >
          {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
        </button>
      </header>

      {/* PROGRESS BAR */}
      <div className="w-full h-1.5 bg-slate-800">
        <div
          className="h-full bg-blue-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* SLIDE CONTENT */}
      <section className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div
          className={`w-full max-w-6xl min-h-[450px] md:min-h-[580px] rounded-2xl shadow-2xl p-6 md:p-12 flex flex-col justify-center ${
            currentSlide?.layout === "title"
              ? "bg-gradient-to-br from-blue-700 to-indigo-950 text-white text-center items-center"
              : currentSlide?.layout === "vocabulary"
                ? "bg-emerald-950 text-white"
                : currentSlide?.layout === "grammar"
                  ? "bg-violet-950 text-white"
                  : currentSlide?.layout === "quiz"
                    ? "bg-orange-950 text-white"
                    : "bg-white text-slate-900"
          }`}
        >
          {/* SLIDE HEADER */}
          <div className="flex items-center justify-between mb-6">
            <p className="font-semibold tracking-widest uppercase text-xs md:text-sm opacity-70">
              PA English • {currentSlide?.layout || "Lesson"}
            </p>

            <span className="text-sm opacity-70">
              {currentIndex + 1} / {slides.length}
            </span>
          </div>

          {/* TITLE */}
          <h2 className="text-3xl md:text-5xl font-bold mb-8 leading-tight break-words">
            {currentSlide?.title}
          </h2>

          {/* CONTENT */}
          {currentSlide?.content && (
            <div
              className={`text-xl md:text-3xl leading-relaxed whitespace-pre-wrap break-words mb-8 ${
                currentSlide?.layout === "quiz"
                  ? "bg-white/10 rounded-xl p-6"
                  : ""
              }`}
            >
              {currentSlide.content}
            </div>
          )}

          {/* MULTIPLE IMAGES */}
          {currentImages.length > 0 && (
            <div
              className={`w-full grid gap-4 md:gap-6 ${
                currentImages.length === 1
                  ? "grid-cols-1 max-w-3xl mx-auto"
                  : currentImages.length === 2
                    ? "grid-cols-1 md:grid-cols-2"
                    : "grid-cols-2 md:grid-cols-3"
              }`}
            >
              {currentImages.map((image, index) => (
  <div
    key={index}
    className="w-full min-w-0 flex items-center justify-center"
  >
    <img
      src={image}
      alt={`${currentSlide?.title || "Lesson"} - Image ${index + 1}`}
      onClick={() => setSelectedImage(image)}
      className="w-full max-h-[350px] object-contain rounded-xl cursor-zoom-in hover:scale-[1.02] transition duration-200"
    />
  </div>
))}
            </div>
          )}

          {/* IMAGE COUNT */}
          {currentImages.length > 1 && (
            <p className="text-xs text-center mt-5 opacity-60">
              {currentImages.length} images
            </p>
          )}

          {/* QUIZ INSTRUCTION */}
          {currentSlide?.layout === "quiz" && (
            <p className="mt-8 text-sm text-white/60">
              Think carefully and choose your answer!
            </p>
          )}
        </div>
      </section>

      {/* IMAGE ZOOM */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-5 right-6 text-white text-4xl hover:text-gray-300"
            aria-label="Close image"
          >
            ×
          </button>

          <img
            src={selectedImage}
            alt="Enlarged lesson image"
            onClick={(event) => event.stopPropagation()}
            className="max-w-full max-h-[90vh] object-contain rounded-lg cursor-default"
          />
        </div>
      )}

      {/* FOOTER */}
      <footer className="px-5 py-5 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm text-slate-400">
          Slide {currentIndex + 1} of {slides.length}
          <p className="text-xs mt-1">
            Use ← and → keys to navigate
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={goPrevious}
            disabled={currentIndex === 0}
            className="px-5 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 transition"
          >
            ← Previous
          </button>

          <button
            onClick={goNext}
            disabled={currentIndex === slides.length - 1}
            className="px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-30 transition"
          >
            Next →
          </button>
        </div>
      </footer>
    </main>
  );
}
