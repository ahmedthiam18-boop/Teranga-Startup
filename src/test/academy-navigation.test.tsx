import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AcademyOneCourse } from "@/components/teranga/AcademyOneCourse";
import { AcademyCourse } from "@/components/teranga/AcademyCourse";
import { AcademyThreeCourse } from "@/components/teranga/AcademyThreeCourse";
import { AcademyFourCourse } from "@/components/teranga/AcademyFourCourse";
import { AcademyFiveCourse } from "@/components/teranga/AcademyFiveCourse";
import { AcademySixCourse } from "@/components/teranga/AcademySixCourse";
import { AcademySevenCourse } from "@/components/teranga/AcademySevenCourse";
import { AcademyEightCourse } from "@/components/teranga/AcademyEightCourse";
import { AcademyNineCourse } from "@/components/teranga/AcademyNineCourse";
import { AcademyTenCourse } from "@/components/teranga/AcademyTenCourse";

const markDone = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-course-progress", () => ({
  useCourseProgress: (_slug: string, ids: string[]) => ({
    completed: ids.slice(0, 1),
    synced: true,
    loading: false,
    error: false,
    markDone,
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children: ReactNode; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

const courses = [
  AcademyOneCourse,
  AcademyCourse,
  AcademyThreeCourse,
  AcademyFourCourse,
  AcademyFiveCourse,
  AcademySixCourse,
  AcademySevenCourse,
  AcademyEightCourse,
  AcademyNineCourse,
  AcademyTenCourse,
];
const scroll = vi.fn();

beforeEach(() => {
  markDone.mockClear();
  scroll.mockClear();
  HTMLElement.prototype.scrollIntoView = scroll;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe.each([390, 820, 1023, 1024, 1440])(
  "Academy selection at %i px (simulated viewport)",
  (width) => {
    it.each(courses)("opens every lesson and preserves progress in $name", (Course) => {
      vi.stubGlobal(
        "matchMedia",
        vi.fn(() => ({ matches: width <= 1023 })),
      );
      render(<Course />);
      const programme = screen.getByRole("complementary", { name: "Programme de formation" });
      const buttons = within(programme)
        .getAllByRole("button")
        .filter((button) => button.querySelector("span"));
      const article = screen.getByRole("article", { name: "Leçon en cours" });
      for (const button of buttons) {
        fireEvent.click(button);
        expect(
          within(article).getByRole("heading", { name: button.textContent ?? "" }),
        ).toBeInTheDocument();
        if (width <= 1023) {
          expect(article).toHaveFocus();
          expect(scroll).toHaveBeenLastCalledWith({ block: "start", behavior: "instant" });
          fireEvent.click(
            within(article).getByRole("button", { name: "Retour à la liste des leçons" }),
          );
          expect(programme).toHaveFocus();
        } else {
          expect(scroll).not.toHaveBeenCalled();
        }
      }
      // Reopening the already selected lesson must reveal it again, not depend on an index change.
      const last = buttons.at(-1);
      if (!last) throw new Error("Missing lesson buttons");
      fireEvent.click(last);
      if (width <= 1023) expect(article).toHaveFocus();
      expect(markDone).not.toHaveBeenCalled();
      fireEvent.click(buttons[0] ?? last);
      expect(within(article).getByRole("button", { name: "Leçon terminée" })).toBeDisabled();
      fireEvent.click(within(article).getByRole("button", { name: "Leçon suivante" }));
      const second = buttons[1];
      if (!second) throw new Error("Missing second lesson");
      expect(
        within(article).getByRole("heading", { name: second.textContent ?? "" }),
      ).toBeInTheDocument();
    });
  },
);
