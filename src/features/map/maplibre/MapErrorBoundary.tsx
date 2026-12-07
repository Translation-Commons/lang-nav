import React from 'react';

type State = { error?: { message: string } };

// MapLibre 6 says "WebGL2 is required…"; older builds said "Failed to initialize WebGL".
const isWebGLError = (error: { message: string }) => /webgl/i.test(error.message);

class MapErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = {};

  static getDerivedStateFromError(error: { message: string }): State {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div
        role="alert"
        className="flex h-full w-full items-center justify-center p-4 text-center text-sm"
      >
        {isWebGLError(error)
          ? "This map needs WebGL, which isn't working in this browser right now. Try reloading the page or turning on hardware acceleration."
          : "The map couldn't load. Try reloading the page."}
      </div>
    );
  }
}

export default MapErrorBoundary;
