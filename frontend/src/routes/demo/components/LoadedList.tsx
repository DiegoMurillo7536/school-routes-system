import { Component, type ReactNode } from "react";
import LoadingFailure from "@/routes/demo/components/LoadingFailure";
import { type ListResult } from "@/routes/demo/services/ListRequest";

/** What the loader needs: how to ask the server for the list, how to render it once it arrives, what to say if it cannot be loaded, optionally whom to tell about it when it arrives, and what to do when a retry has put it on the page, which is to move the keyboard focus from the retry button, by then gone. */
interface LoadedListProps<Item> {
  load: () => Promise<ListResult<Item>>;
  children: (items: Item[]) => ReactNode;
  failureMessage: string;
  onLoaded?: (items: Item[]) => void;
  onReloaded: () => void;
}

/** The state of LoadedList: the list the server sent, or undefined until it arrives, and whether it could not be loaded. */
interface LoadedListState<Item> {
  items?: Item[];
  loadingFailed: boolean;
}

/** Loads a list for the component that shows it. It asks the server for it each time it is put on the page. */
export default class LoadedList<Item> extends Component<
  LoadedListProps<Item>,
  LoadedListState<Item>
> {
  state: LoadedListState<Item> = { loadingFailed: false };

  /** Load the list as soon as the component is on the page. */
  async componentDidMount() {
    await this.loadItems();
  }

  /** Ask the server for the list and keep it and pass it on, or keep the fact that it could not be loaded. Once the page shows the list, call back. */
  private async loadItems(onShown?: () => void) {
    const result = await this.props.load();
    if (result.status === "loaded") {
      this.setState({ items: result.items }, onShown);
      this.props.onLoaded?.(result.items);
    } else {
      this.setState({ loadingFailed: true });
    }
  }

  /** Load the list again after a failure. */
  private readonly retryLoading = () => this.loadItems(this.props.onReloaded);

  /** Render the list as the parent asks. Until it arrives, render nothing or, if it could not be loaded, an offer to try again. */
  render() {
    const { items, loadingFailed } = this.state;
    const { children, failureMessage } = this.props;
    if (items) {
      return children(items);
    }
    return (
      loadingFailed && (
        <LoadingFailure
          message={failureMessage}
          onRetry={this.retryLoading}
        />
      )
    );
  }
}
