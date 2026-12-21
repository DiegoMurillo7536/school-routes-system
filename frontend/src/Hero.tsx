import { Component, type ContextType } from "react";
import { CopyContext } from "./CopyContext";
import { ProductName } from "./constants";
import HeroIllustration from "./HeroIllustration";

/** Introduction with the system name, its description and the bus stop illustration. */
export default class Hero extends Component {
  static contextType = CopyContext;
  declare context: ContextType<typeof CopyContext>;

  /** Render the hero section: centered text above the illustration in a light-blue panel. */
  render() {
    return (
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 pt-12 pb-18">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-balance text-persian-blue-950 sm:text-5xl md:text-6xl">
              {ProductName.FULL}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600 sm:text-xl">
              {this.context.description}
            </p>
          </div>
          <div className="mt-12 overflow-hidden rounded-[28px] bg-sky-100">
            <HeroIllustration />
          </div>
        </div>
      </section>
    );
  }
}
