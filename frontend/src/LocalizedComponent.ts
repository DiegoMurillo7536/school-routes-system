import { Component, type ContextType } from "react";
import { CopyContext } from "./CopyContext";

/** Base of the components that show page copy: its context is the copy in the language being shown. */
export default abstract class LocalizedComponent<
  Props = object,
> extends Component<Props> {
  static contextType = CopyContext;
  declare context: ContextType<typeof CopyContext>;
}
