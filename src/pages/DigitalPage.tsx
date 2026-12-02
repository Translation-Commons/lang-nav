import React from 'react';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';

const DigitalSupportScorecard = React.lazy(
  () => import('@entities/tech/digitalSupport/DigitalSupportScorecard'),
);
const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

const DigitalPage: React.FC = () => {
  return (
    <ContainErrorsAndSuspense>
      <div className="flex items-start h-full">
        <div className="flex-1 w-full h-full overflow-auto">
          <main className="px-4 py-2">
            <div className="max-w-5xl mx-auto p-4 text-center">
              <DigitalSupportScorecard />
              <EntityDetailsDrawer />
            </div>
          </main>
        </div>
      </div>
    </ContainErrorsAndSuspense>
  );
};

export default DigitalPage;
