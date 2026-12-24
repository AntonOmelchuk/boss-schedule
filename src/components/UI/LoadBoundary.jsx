import { Component, Suspense } from "react";

import Error from "../Error/Error";
import Loader from "./Loader";

// A tab left open across deployments can request a chunk that no longer exists.
// Keep navigation usable and only reload the page on an explicit retry.
export default class LoadBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <Error onClickHandler={() => window.location.reload()} />;
    return (
      <Suspense fallback={this.props.placeholder ?? <Loader />}>
        {this.props.children}
      </Suspense>
    );
  }
}
