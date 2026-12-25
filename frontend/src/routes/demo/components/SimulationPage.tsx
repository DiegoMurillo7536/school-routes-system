import { type ReactNode } from "react";
import ChangeSimulationLink from "@/routes/demo/components/ChangeSimulationLink";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page of a simulation needs: its title, the task of the visitor below it, whether to hide the notice to use made-up data, which is shown by default, and, optionally, the drawing beside the task. */
interface SimulationPageProps {
  heading: string;
  children: ReactNode;
  noticeHidden?: boolean;
  drawing?: ReactNode;
}

/** The page that every simulation shares: the link to change the simulation, the title, the notice to use made-up data and the task of the visitor, beside a drawing. */
export default class SimulationPage extends LocalizedComponent<SimulationPageProps> {
  /** Render the page inside the main landmark: in two columns on wide screens, with the drawing on the right, aligned to the top so that it stays in place when the left column changes height, and in one column with the drawing last on the others. */
  render() {
    const { heading, children, noticeHidden = false, drawing } = this.props;
    return (
      <main className="flex-1 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2">
          <div>
            <ChangeSimulationLink />
            <h1 className="text-3xl leading-tight font-bold text-balance text-brand-950 sm:text-4xl">
              {heading}
            </h1>
            {!noticeHidden && (
              <p className="mt-3 text-lg leading-normal text-slate-700">
                {this.copy.demoNotice}
              </p>
            )}
            {children}
          </div>
          {drawing}
        </div>
      </main>
    );
  }
}
