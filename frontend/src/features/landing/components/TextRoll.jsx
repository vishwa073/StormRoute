
import { motion } from "framer-motion";

const STAGGER = 0.035;

function TextRoll({ children, className = "", center = true }) {
  const letters = children.split("");

  return (
    <motion.span
      initial="initial"
      whileHover="hovered"
      className={`relative inline-block overflow-hidden align-bottom ${className}`}
      style={{
        lineHeight: 0.85,
        whiteSpace: "pre",
      }}
      aria-label={children}
    >
      <span aria-hidden="true" className="block">
        {letters.map((letter, index) => {
          const delay = center
            ? STAGGER * Math.abs(index - (letters.length - 1) / 2)
            : STAGGER * index;

          return (
            <motion.span
              key={`first-${index}`}
              className="inline-block"
              variants={{
                initial: { y: "0%" },
                hovered: { y: "-110%" },
              }}
              transition={{ duration: 0.35, ease: "easeInOut", delay }}
            >
              {letter}
            </motion.span>
          );
        })}
      </span>

      <span aria-hidden="true" className="absolute inset-0">
        {letters.map((letter, index) => {
          const delay = center
            ? STAGGER * Math.abs(index - (letters.length - 1) / 2)
            : STAGGER * index;

          return (
            <motion.span
              key={`second-${index}`}
              className="inline-block"
              variants={{
                initial: { y: "110%" },
                hovered: { y: "0%" },
              }}
              transition={{ duration: 0.35, ease: "easeInOut", delay }}
            >
              {letter}
            </motion.span>
          );
        })}
      </span>
    </motion.span>
  );
}

export default TextRoll;
