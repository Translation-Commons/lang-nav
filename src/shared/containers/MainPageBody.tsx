import React from 'react';

type Props = {
  children: React.ReactNode;
  title: React.ReactNode;
};

/**
 * MainPageBody is a container component that wraps its children in a main element
 * with consistent styling for the main content area most pages.
 */
function MainPageBody({ children, title }: Props) {
  return (
    <main className="mx-auto max-w-[800px] p-4 text-start text-sm">
      {title && <div className="mb-4 text-3xl">{title}</div>}
      {children}
    </main>
  );
}

export default MainPageBody;
