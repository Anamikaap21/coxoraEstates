import { Component } from "react";
import Button from "./Button";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 text-center">
          <h1 className="font-heading text-3xl font-bold text-charcoal">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-sm text-neutral-600">
            We encountered an unexpected display error. Please reload the page.
          </p>
          <Button
            className="mt-6"
            onClick={() => window.location.reload()}
          >
            Reload Application
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
