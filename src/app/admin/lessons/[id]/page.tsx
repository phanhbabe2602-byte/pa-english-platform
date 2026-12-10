
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import Link from "next/link";

type Slide = {
  id: number;
  title: string;
  content: string;
  image: string;
  images: string[];
  layout: "title" | "vocabulary" | "grammar" | "quiz";
};

type LessonContent = {
  slides: Slide[];
  plan: string;
  answer: string;
};

const initialContent: LessonContent = {
  slides: [
    {
      id: 1,
      title: "Welcome to the lesson",
      content: "Let's learn English together!",
      image: "",
      images: [],
      layout: "title",
    },
  ],
  plan: "",
  answer: "",
};

export default function LessonDetailPage() {
  const [content, setContent] = useState<LessonContent>(initialContent);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeTab, setActiveTab] = useState<
    "slide" | "plan" | "answer"
  >("slide");
  const [saved, setSaved] = useState(false);
  const [lessonId, setLessonId] = useState("");

  const currentSlide = content.slides[activeSlide];

  // Load lesson content from PostgreSQL
  useEffect(() => {
    const id = window.location.pathname.split("/").pop() || "";
    setLessonId(id);

    async function loadContent() {
      try {
        const response = await fetch(`/api/lessons/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load lesson.");
        }

        let parsed = data.content || {};
        let migrated = false;

        // Migrate existing browser content once when the database is empty.
        if (!Array.isArray(parsed.slides) || parsed.slides.length === 0) {
          const oldData = localStorage.getItem(`pa_lesson_content_${id}`);
          if (oldData) {
            parsed = JSON.parse(oldData);
            migrated = true;
          }
        }

        let loadedSlides: Slide[];

        if (Array.isArray(parsed.slides) && parsed.slides.length > 0) {
          loadedSlides = parsed.slides.map(
            (slide: Partial<Slide>, index: number) => {
              const images =
                slide.images && slide.images.length > 0
                  ? slide.images
                  : slide.image
                    ? [slide.image]
                    : [];

              return {
                id: slide.id || Date.now() + index,
                title: slide.title || `Slide ${index + 1}`,
                content: slide.content || "",
                image: images[0] || "",
                images,
                layout: slide.layout || "title",
              };
            }
          );
        } else if (parsed.slide) {
          loadedSlides = [{
            id: 1,
            title: "Slide 1",
            content: parsed.slide,
            image: "",
            images: [],
            layout: "title",
          }];
        } else {
          loadedSlides = initialContent.slides;
        }

        const loadedContent: LessonContent = {
          slides: loadedSlides,
          plan: parsed.plan || "",
          answer: parsed.answer || "",
        };

        setContent(loadedContent);
        setActiveSlide(0);

        if (migrated) {
          const saveResponse = await fetch(`/api/lessons/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: loadedContent }),
          });

          if (!saveResponse.ok) {
            alert("Đã tải dữ liệu cũ nhưng chưa thể chuyển lên hệ thống. Vui lòng lưu bài giảng để thử lại.");
          }
        }
      } catch (error) {
        console.error("Load lesson content error:", error);
        alert("Could not load lesson content.");
      }
    }

    if (id) loadContent();
  }, []);

  // Update slide
  const updateSlide = (
    field: "title" | "content" | "layout",
    value: string
  ) => {
    setContent((previous) => ({
      ...previous,
      slides: previous.slides.map((slide, index) =>
        index === activeSlide
          ? { ...slide, [field]: value }
          : slide
      ),
    }));

    setSaved(false);
  };

  // Add slide
  const addSlide = () => {
    const newSlide: Slide = {
      id: Date.now(),
      title: `Slide ${content.slides.length + 1}`,
      content: "",
      image: "",
      images: [],
      layout: "title",
    };

    setContent((previous) => ({
      ...previous,
      slides: [...previous.slides, newSlide],
    }));

    setActiveSlide(content.slides.length);
    setSaved(false);
  };

  // Delete slide
  const deleteSlide = () => {
    if (content.slides.length <= 1) {
      alert("A lesson must have at least one slide.");
      return;
    }

    const updatedSlides = content.slides.filter(
      (_, index) => index !== activeSlide
    );

    setContent((previous) => ({
      ...previous,
      slides: updatedSlides,
    }));

    setActiveSlide(Math.max(0, activeSlide - 1));
    setSaved(false);
  };

  // Reorder slides
  const moveSlide = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex < 0 ||
      fromIndex >= content.slides.length ||
      toIndex < 0 ||
      toIndex >= content.slides.length ||
      fromIndex === toIndex
    ) {
      return;
    }

    setContent((previous) => {
      const slides = [...previous.slides];
      const [movedSlide] = slides.splice(fromIndex, 1);

      slides.splice(toIndex, 0, movedSlide);

      return {
        ...previous,
        slides,
      };
    });

    setActiveSlide(toIndex);
    setSaved(false);
  };

  // Upload multiple images
  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (files.length === 0) return;

    const invalidFiles = files.filter(
      (file) =>
        !file.type.startsWith("image/") ||
        file.size > 2 * 1024 * 1024
    );

    if (invalidFiles.length > 0) {
      alert("Please select image files smaller than 2 MB each.");
      return;
    }

    const readImage = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
          resolve(reader.result as string);
        };

        reader.onerror = () => {
          reject(new Error("Unable to read image."));
        };

        reader.readAsDataURL(file);
      });
    };

    try {
      const newImages = await Promise.all(
        files.map((file) => readImage(file))
      );

      setContent((previous) => ({
        ...previous,
        slides: previous.slides.map((slide, index) => {
          if (index !== activeSlide) return slide;

          const existingImages = slide.images?.length
            ? slide.images
            : slide.image
              ? [slide.image]
              : [];

          const updatedImages = [...existingImages, ...newImages];

          return {
            ...slide,
            images: updatedImages,
            image: updatedImages[0] || "",
          };
        }),
      }));

      setSaved(false);
    } catch {
      alert("Unable to read one or more images.");
    }
  };

  // Delete one image
  const deleteImage = (imageIndex: number) => {
    setContent((previous) => ({
      ...previous,
      slides: previous.slides.map((slide, index) => {
        if (index !== activeSlide) return slide;

        const currentImages = slide.images?.length
          ? slide.images
          : slide.image
            ? [slide.image]
            : [];

        const updatedImages = currentImages.filter(
          (_, i) => i !== imageIndex
        );

        return {
          ...slide,
          images: updatedImages,
          image: updatedImages[0] || "",
        };
      }),
    }));

    setSaved(false);
  };

  // Save lesson to PostgreSQL
  const saveContent = async () => {
    if (!lessonId) {
      alert("Lesson ID is not available.");
      return;
    }

    try {
      const response = await fetch(`/api/lessons/${lessonId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save lesson.");
      }

      setSaved(true);
      alert("Lesson saved successfully!");
    } catch (error) {
      console.error("Save lesson content error:", error);
      alert("Unable to save lesson. Please try again.");
    }
  };

  // Get current slide images
  const currentImages = currentSlide
    ? currentSlide.images?.length
      ? currentSlide.images
      : currentSlide.image
        ? [currentSlide.image]
        : []
    : [];

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-blue-700">
            PA English Platform
          </h1>
          <p className="text-sm text-gray-500">Lesson Editor</p>
        </div>

        <Link
          href="/admin/lessons"
          className="text-blue-600 hover:underline"
        >
          ← Back to Lessons
        </Link>
      </header>

      <main className="max-w-7xl mx-auto p-5 md:p-6">
        {/* Page title */}
        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold">Lesson Editor</h2>
            <p className="text-gray-500">
              Create and manage your teaching materials.
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href={lessonId ? `/learn/${lessonId}` : "#"}
              target="_blank"
              className="border border-blue-600 text-blue-600 px-4 py-2.5 rounded-lg hover:bg-blue-50"
            >
              Preview Lesson
            </Link>

            <button
              onClick={saveContent}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700"
            >
              Save Lesson
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab("slide")}
            className={`px-5 py-3 font-medium whitespace-nowrap ${
              activeTab === "slide"
                ? "border-b-2 border-blue-600 text-blue-700"
                : "text-gray-500"
            }`}
          >
            Slide
          </button>

          <button
            onClick={() => setActiveTab("plan")}
            className={`px-5 py-3 font-medium whitespace-nowrap ${
              activeTab === "plan"
                ? "border-b-2 border-blue-600 text-blue-700"
                : "text-gray-500"
            }`}
          >
            Lesson Plan
          </button>

          <button
            onClick={() => setActiveTab("answer")}
            className={`px-5 py-3 font-medium whitespace-nowrap ${
              activeTab === "answer"
                ? "border-b-2 border-blue-600 text-blue-700"
                : "text-gray-500"
            }`}
          >
            Answer
          </button>
        </div>

        {/* SLIDE EDITOR */}
        {activeTab === "slide" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {/* Slide list */}
            <aside className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold">Slides</h3>

                <button
                  onClick={addSlide}
                  className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm"
                >
                  + Add
                </button>
              </div>

              <div className="space-y-2">
                {content.slides.map((slide, index) => (
                  <div
                    key={slide.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData(
                        "text/plain",
                        String(index)
                      );
                      event.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(event) => {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                    }}
                    onDrop={(event) => {
                      event.preventDefault();

                      const fromIndex = Number(
                        event.dataTransfer.getData("text/plain")
                      );

                      moveSlide(fromIndex, index);
                    }}
                    onClick={() => setActiveSlide(index)}
                    className={`w-full text-left p-3 rounded-lg border cursor-grab active:cursor-grabbing ${
                      activeSlide === index
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <span className="text-xs text-gray-400">
                      SLIDE {index + 1} · Kéo để di chuyển
                    </span>

                    <p className="font-medium truncate">
                      {slide.title || "Untitled slide"}
                    </p>

                    {(slide.images?.length > 0 || slide.image) && (
                      <span className="text-xs text-green-600">
                        {slide.images?.length || 1} image(s) added
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </aside>

            {/* Slide editing area */}
            <section className="md:col-span-3 bg-white rounded-xl shadow-sm p-5 md:p-6">
              {currentSlide && (
                <>
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="font-bold text-lg">
                      Edit Slide {activeSlide + 1}
                    </h3>

                    <button
                      onClick={deleteSlide}
                      className="text-red-600 text-sm hover:underline"
                    >
                      Delete Slide
                    </button>
                  </div>

                  {/* Layout */}
                  <label className="block font-medium mb-2">
                    Slide Layout
                  </label>

                  <select
                    value={currentSlide.layout || "title"}
                    onChange={(event) =>
                      updateSlide(
                        "layout",
                        event.target.value as Slide["layout"]
                      )
                    }
                    className="w-full border rounded-lg p-3 mb-5 bg-white"
                  >
                    <option value="title">Title Slide</option>
                    <option value="vocabulary">Vocabulary</option>
                    <option value="grammar">Grammar</option>
                    <option value="quiz">Quiz</option>
                  </select>

                  {/* Title */}
                  <label className="block font-medium mb-2">
                    Slide Title
                  </label>

                  <input
                    value={currentSlide.title}
                    onChange={(event) =>
                      updateSlide("title", event.target.value)
                    }
                    placeholder="Enter slide title"
                    className="w-full border rounded-lg p-3 mb-5"
                  />

                  {/* Content */}
                  <label className="block font-medium mb-2">
                    Slide Content
                  </label>

                  <textarea
                    value={currentSlide.content}
                    onChange={(event) =>
                      updateSlide("content", event.target.value)
                    }
                    placeholder="Enter lesson content here..."
                    rows={8}
                    className="w-full border rounded-lg p-3"
                  />

                  {/* Image upload */}
                  <div className="mt-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Slide Images
                    </label>

                    <div className="border-2 border-dashed border-blue-300 rounded-xl p-5 bg-blue-50">
                      <p className="text-sm text-gray-600 mb-3">
                        Upload multiple images for this slide.
                      </p>

                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="block w-full text-sm text-gray-600"
                      />

                      <p className="text-xs text-gray-500 mt-2">
                        Each image must be smaller than 2 MB.
                      </p>
                    </div>

                    {/* Image gallery */}
                    <div className="mt-5 grid grid-cols-2 md:grid-cols-3 gap-4">
                      {currentImages.map((image, index) => (
                        <div
                          key={index}
                          className="relative border rounded-xl p-2 bg-white"
                        >
                          <img
                            src={image}
                            alt={`Slide image ${index + 1}`}
                            className="w-full h-36 object-contain rounded-lg bg-gray-50"
                          />

                          <p className="text-xs text-gray-500 mt-2">
                            Image {index + 1}
                          </p>

                          <button
                            type="button"
                            onClick={() => deleteImage(index)}
                            className="mt-2 w-full text-sm text-red-600 hover:bg-red-50 rounded-lg py-2"
                          >
                            Delete Image
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Preview */}
                  <div className="mt-8 border-t pt-5">
                    <h4 className="font-semibold mb-3">
                      Slide Preview
                    </h4>

                    <div
                      className={`rounded-xl p-6 md:p-10 text-white min-h-80 flex flex-col justify-center ${
                        currentSlide.layout === "title"
                          ? "bg-gradient-to-br from-blue-700 to-indigo-950 text-center items-center"
                          : currentSlide.layout === "vocabulary"
                            ? "bg-emerald-900"
                            : currentSlide.layout === "grammar"
                              ? "bg-violet-950"
                              : "bg-orange-950"
                      }`}
                    >
                      <p className="text-sm uppercase tracking-widest text-white/60 mb-4">
                        {currentSlide.layout || "title"} • PA English
                      </p>

                      <h2 className="text-2xl md:text-3xl font-bold mb-5">
                        {currentSlide.title}
                      </h2>

                      {currentSlide.layout === "quiz" ? (
                        <div className="bg-white/10 rounded-xl p-5 text-lg whitespace-pre-wrap">
                          {currentSlide.content ||
                            "Enter your quiz question here..."}
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap text-lg leading-relaxed">
                          {currentSlide.content}
                        </p>
                      )}

                      <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                        {currentImages.map((image, index) => (
                          <div
                            key={index}
                            className="bg-white/10 rounded-xl p-2"
                          >
                            <img
                              src={image}
                              alt={`Lesson image ${index + 1}`}
                              className="w-full h-40 object-contain rounded-lg"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {/* LESSON PLAN */}
        {activeTab === "plan" && (
          <section className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-bold text-lg mb-4">
              Teacher Lesson Plan
            </h3>

            <p className="text-sm text-gray-500 mb-4">
              This section is for teachers. Students cannot see this content in the presentation.
            </p>

            <textarea
              value={content.plan}
              onChange={(event) => {
                setContent((previous) => ({
                  ...previous,
                  plan: event.target.value,
                }));
                setSaved(false);
              }}
              placeholder="Enter lesson objectives, stages, teaching procedures, explanations and teaching tips..."
              rows={20}
              className="w-full border rounded-lg p-3"
            />
          </section>
        )}

        {/* ANSWER KEY */}
        {activeTab === "answer" && (
          <section className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-bold text-lg mb-4">
              Answer Key
            </h3>

            <p className="text-sm text-gray-500 mb-4">
              This section contains correct answers for teachers.
            </p>

            <textarea
              value={content.answer}
              onChange={(event) => {
                setContent((previous) => ({
                  ...previous,
                  answer: event.target.value,
                }));
                setSaved(false);
              }}
              placeholder="Enter correct answers and explanations..."
              rows={20}
              className="w-full border rounded-lg p-3"
            />
          </section>
        )}

        {/* Save status */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            {saved
              ? "✓ All changes saved"
              : "You have unsaved changes"}
          </p>

          <button
            onClick={saveContent}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Save Lesson
          </button>
        </div>
      </main>
    </div>
  );
}
