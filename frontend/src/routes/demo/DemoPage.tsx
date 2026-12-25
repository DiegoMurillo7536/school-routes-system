import CrossroadsIllustration from "@/routes/demo/components/CrossroadsIllustration";
import PrimaryLink from "@/routes/demo/components/PrimaryLink";
import SimulationChoice from "@/routes/demo/components/SimulationChoice";
import { PagePaths } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The demo page, where the visitor chooses whether to try the demo as a school or as a route company. */
export default class DemoPage extends LocalizedComponent {
  /** Render the title, the intro and a box with the drawing above the two choices, which go one below the other on narrow screens. */
  render() {
    const {
      simulationHeading,
      simulationIntro,
      simulationChoices,
      schoolSimulationComingSoon,
      companySimulationLink,
    } = this.copy;
    return (
      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <h1 className="text-3xl leading-tight font-bold text-balance text-persian-blue-950 sm:text-4xl">
            {simulationHeading}
          </h1>
          <p className="mt-3 text-[17px] leading-normal text-slate-700">
            {simulationIntro}
          </p>
          <div className="mt-7.5 overflow-hidden rounded-[28px] border-[1.5px] border-slate-300">
            <CrossroadsIllustration />
            <div className="grid grid-cols-1 divide-y-[1.5px] divide-slate-300 md:grid-cols-2 md:divide-x-[1.5px] md:divide-y-0">
              <SimulationChoice {...simulationChoices.school}>
                <p className="flex min-h-12 items-center rounded-full bg-slate-100 px-5 font-semibold text-slate-700">
                  {schoolSimulationComingSoon}
                </p>
              </SimulationChoice>
              <SimulationChoice {...simulationChoices.company}>
                <PrimaryLink to={PagePaths.DEMO_COMPANY}>
                  {companySimulationLink}
                </PrimaryLink>
              </SimulationChoice>
            </div>
          </div>
        </div>
      </main>
    );
  }
}
