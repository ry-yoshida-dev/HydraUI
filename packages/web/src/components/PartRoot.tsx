import { useContext, type ReactElement } from "react";

import { LabelsContext } from "@/state/LabelsContext.js";
import { PartStyles } from "@/theme/PartStyles.js";
import { InsidePartContext } from "./InsidePartContext.js";
import { RenderErrorBoundary } from "./RenderErrorBoundary.js";
import { TooltipLayer } from "./TooltipLayer.js";
import type { PartRootProps } from "./PartRootProps.js";

/**
 * Root of a part: the element carrying `hui-part` and the style sheet, the text the controls inside read, and, for a
 * part drawn on its own, the tooltips and a boundary keeping a render failure of the content inside the part so that
 * the host page keeps working. A part drawn inside another leaves those to the outer one.
 *
 * @returns The root with its content.
 */
export function PartRoot({
  root,
  partClassName,
  className,
  style,
  labels,
  resetKey,
  role,
  label,
  onKeyDown,
  children,
}: PartRootProps): ReactElement {
  const isInsidePart: boolean = useContext(InsidePartContext);
  return (
    <LabelsContext value={labels}>
      <InsidePartContext value={true}>
        <section
          ref={root}
          className={["hui-part", partClassName, className].filter(Boolean).join(" ")}
          style={style}
          role={role}
          aria-label={label}
          onKeyDown={onKeyDown}
        >
          <PartStyles />
          {isInsidePart ? (
            children
          ) : (
            <>
              <RenderErrorBoundary fallback={labels.renderFailed} resetKey={resetKey}>
                {children}
              </RenderErrorBoundary>
              <TooltipLayer scope={root} />
            </>
          )}
        </section>
      </InsidePartContext>
    </LabelsContext>
  );
}
