import { createRef, type ReactNode } from "react";
import ChangeSimulationLink from "@/routes/demo/components/ChangeSimulationLink";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page of a simulation needs: its title, the task of the visitor below it, whether to hide the notice to use made-up data, which is shown by default, and, optionally, its drawing and whether that goes beside the task, as it does by default, or above it in the full width. */
interface SimulationPageProps {
  heading: string;
  children: ReactNode;
  noticeHidden?: boolean;
  drawing?: ReactNode;
  drawingPlace?: "beside" | "above";
}

/** The page that every simulation shares: the link to change the simulation, the title, the notice to use made-up data and the task of the visitor, beside or below a drawing. */
export default class SimulationPage extends LocalizedComponent<SimulationPageProps> {
  /** The title, to move the focus to it. */
  private readonly title = createRef<HTMLHeadingElement>();

  /** Move the keyboard focus to the title, for a page that replaces another one without changing the path, so that screen readers announce it and the visitor starts at its top. */
  focusTitle() {
    this.title.current?.focus();
  }

  /** Render the page inside the main landmark. A drawing beside the task makes two columns on wide screens, with the drawing on the right, aligned to the top so that it stays in place when the left column changes height, and one column with the drawing last on the others. A drawing above the task goes between the notice and the task on every screen. */
  render() {
    const {
      heading,
      children,
      noticeHidden = false,
      drawing,
      drawingPlace = "beside",
    } = this.props;
    const drawingAbove = drawingPlace === "above";
    return (
      <main className="flex-1 bg-white">
        <div
          className={`mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-4 py-10 sm:px-6 sm:py-14 ${drawingAbove ? "" : "lg:grid-cols-2"}`}
        >
          <div>
            <ChangeSimulationLink />
            <h1
              ref={this.title}
              tabIndex={-1}
              className="text-3xl leading-tight font-bold text-balance wrap-anywhere text-brand-950 sm:text-4xl"
            >
              {heading}
            </h1>
            {!noticeHidden && (
              <p className="mt-3 text-lg leading-normal text-slate-700">
                {this.copy.demoNotice}
              </p>
            )}
            {drawingAbove && <div className="mt-6">{drawing}</div>}
            {children}
          </div>
          {!drawingAbove && drawing}
        </div>
      </main>
    );
  }
}
