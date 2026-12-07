import * as React from "react";

/**
 * neo/ui: headings that fit the page they are placed in.
 *
 * Components title themselves with <Heading level={3} base={3}>: with no provider they render the
 * h3 they always did. Wrap a region in <HeadingLevel level={2}> and the same component starts at h2,
 * with its inner headings shifted by the same amount, so the page outline never skips a level.
 */
const HeadingLevelContext = React.createContext(null);

function HeadingLevel({
  level,
  children
}) {
  return <HeadingLevelContext.Provider value={level}>{children}</HeadingLevelContext.Provider>;
}

function Heading({
  level,
  base = level,
  ...props
}) {
  const start = React.useContext(HeadingLevelContext);
  const resolved = Math.min(6, Math.max(1, start == null ? level : start + (level - base)));
  const Tag = `h${resolved}`;
  return <Tag {...props} />;
}

export { Heading, HeadingLevel };
