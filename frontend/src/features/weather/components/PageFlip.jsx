
import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PageFlip({
  pages = [],
  currentPage,
  onPageChange,
  className = "",
}) {
  const [internalPage, setInternalPage] = useState(0);
  const [direction, setDirection] = useState(1);

  const prefersReducedMotion = useReducedMotion();

  const isControlled = currentPage !== undefined;
  const activePage = isControlled ? currentPage : internalPage;

  const totalPages = pages.length;
  const safePage = Math.min(
    Math.max(activePage, 0),
    Math.max(totalPages - 1, 0)
  );

  const hasPrevious = safePage > 0;
  const hasNext = safePage < totalPages - 1;

  useEffect(() => {
    if (!isControlled) return;

    setInternalPage(safePage);
  }, [safePage, isControlled]);

  const changePage = (nextPage) => {
    const boundedPage = Math.min(
      Math.max(nextPage, 0),
      totalPages - 1
    );

    if (boundedPage === safePage) return;

    setDirection(boundedPage > safePage ? 1 : -1);

    if (!isControlled) {
      setInternalPage(boundedPage);
    }

    onPageChange?.(boundedPage);
  };

  const goNext = () => {
    if (hasNext) changePage(safePage + 1);
  };

  const goPrevious = () => {
    if (hasPrevious) changePage(safePage - 1);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "ArrowRight") {
        goNext();
      }

      if (event.key === "ArrowLeft") {
        goPrevious();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  });

  if (!totalPages) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-app-border bg-app-panel p-8 text-center">
        <p className="text-sm text-app-text-muted">
          No journal pages are available for this route.
        </p>
      </div>
    );
  }

  const activeContent =
    pages[safePage]?.content ?? pages[safePage];

  const pageVariants = {
    initial: (flipDirection) => ({
      rotateY: prefersReducedMotion
        ? 0
        : flipDirection > 0
          ? 75
          : -75,
      opacity: prefersReducedMotion ? 1 : 0.7,
      scale: 0.98,
    }),

    animate: {
      rotateY: 0,
      opacity: 1,
      scale: 1,
      transition: {
        rotateY: {
          duration: prefersReducedMotion ? 0 : 0.65,
          ease: [0.22, 0.68, 0, 1],
        },
        opacity: {
          duration: prefersReducedMotion ? 0 : 0.3,
        },
        scale: {
          duration: prefersReducedMotion ? 0 : 0.5,
        },
      },
    },

    exit: (flipDirection) => ({
      rotateY: prefersReducedMotion
        ? 0
        : flipDirection > 0
          ? -75
          : 75,
      opacity: prefersReducedMotion ? 1 : 0,
      scale: 0.98,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.4,
        ease: [0.4, 0, 0.8, 0.3],
      },
    }),
  };

  return (
    <section
      className={`mx-auto w-full max-w-3xl ${className}`}
      aria-label="Weather journal"
    >
      {/* Book container */}
      <div
        className="relative mx-auto w-full"
        style={{
          perspective: "1800px",
        }}
      >
        {/* Book shadow and spine */}
        <div
          className="relative overflow-hidden rounded-xl"
          style={{
            background: "#191C1E",
            boxShadow:
              "0 24px 60px rgba(0,0,0,0.24), 0 5px 16px rgba(0,0,0,0.16)",
            transformStyle: "preserve-3d",
          }}
        >
          <div
            className="pointer-events-none absolute bottom-0 left-0 top-0 z-20 w-[5px]"
            style={{
              background:
                "linear-gradient(90deg, rgba(0,0,0,0.45), rgba(255,255,255,0.08), transparent)",
            }}
          />

          {/* Current page */}
          <div
            className="relative w-full"
            style={{
              transformStyle: "preserve-3d",
            }}
          >
            <AnimatePresence
              initial={false}
              mode="wait"
              custom={direction}
            >
              <motion.div
                key={safePage}
                custom={direction}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="relative w-full"
                style={{
                  transformOrigin:
                    direction > 0
                      ? "left center"
                      : "right center",
                  backfaceVisibility: "hidden",
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Page content */}
                <div className="relative min-h-[520px] w-full sm:min-h-[600px]">
                  {activeContent}
                </div>

                {/* Page edge shading */}
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 w-5"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(0,0,0,0.08))",
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Book navigation */}
      <div className="mt-5 flex items-center justify-center gap-7">
        <button
          type="button"
          onClick={goPrevious}
          disabled={!hasPrevious}
          aria-label="Previous journal page"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-app-border bg-app-surface text-app-text transition-all duration-200 hover:border-app-accent hover:bg-app-panel disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft size={21} />
        </button>

        <div
          className="min-w-[90px] text-center"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="text-sm font-medium tabular-nums text-app-text">
            {safePage + 1} of {totalPages}
          </span>
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={!hasNext}
          aria-label="Next journal page"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-app-border bg-app-surface text-app-text transition-all duration-200 hover:border-app-accent hover:bg-app-panel disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight size={21} />
        </button>
      </div>
    </section>
  );
}
