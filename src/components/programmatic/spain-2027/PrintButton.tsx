"use client";

/**
 * "Print this calendar" under the month-by-month grid (YearGrid). Marks the
 * page so the print stylesheet keeps only the grid (`html[data-print="grid"]`
 * in globals.css), opens the browser's print dialog and clears the mark
 * afterwards. Printing from the browser menu prints the whole page, without
 * the site chrome and the ads.
 */
export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="ci-print-button"
      onClick={() => {
        const root = document.documentElement;
        root.setAttribute("data-print", "grid");
        window.addEventListener("afterprint", () => root.removeAttribute("data-print"), { once: true });
        window.print();
      }}
    >
      {label}
    </button>
  );
}
