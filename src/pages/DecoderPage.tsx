import React from 'react';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';
import MainPageBody from '@shared/containers/MainPageBody';

const DecoderPageBody = React.lazy(() => import('@widgets/decoder/DecoderPageBody'));
const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

const DecoderPage: React.FC = () => {
  return (
    <MainPageBody title="Language Tag Decoder">
      <ContainErrorsAndSuspense>
        <DecoderPageBody />
        <EntityDetailsDrawer />
      </ContainErrorsAndSuspense>
    </MainPageBody>
  );
};

export default DecoderPage;
