import React from 'react';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';

const DigitalSupportScorecard = React.lazy(
  () => import('@entities/tech/digitalSupport/DigitalSupportScorecard'),
);
const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

const DigitalPage: React.FC = () => {
  return (
    <ContainErrorsAndSuspense>
      <main className="flex-1 w-full h-full overflow-auto p-4 relative text-sm">
        <DigitalSupportScorecard />
        <EntityDetailsDrawer />
      </main>
    </ContainErrorsAndSuspense>
  );
};

export default DigitalPage;
