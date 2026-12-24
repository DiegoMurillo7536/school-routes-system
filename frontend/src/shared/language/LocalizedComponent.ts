import { Component, type ContextType } from "react";
import { LanguageContext } from "@/shared/language/LanguageContext";
import { type PageCopy } from "@/shared/language/translationConstants";

/** Base of the components that depend on the language being shown, mostly to show page copy. */
export default abstract class LocalizedComponent<
  Props = object,
  State = object,
> extends Component<Props, State> {
  static contextType = LanguageContext;
  declare context: ContextType<typeof LanguageContext>;

  /** Return the page copy in the language being shown. */
  protected get copy(): PageCopy {
    return this.context.copy;
  }
}
