import React from 'react';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';

const DecoderPageBody = React.lazy(() => import('@widgets/decoder/DecoderPageBody'));
const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

const DecoderPage: React.FC = () => {
  return (
    <ContainErrorsAndSuspense>
      <div className="flex items-start h-full">
        <DecoderPageBody />
        <EntityDetailsDrawer />
      </div>
    </ContainErrorsAndSuspense>
  );
};

export default DecoderPage;
