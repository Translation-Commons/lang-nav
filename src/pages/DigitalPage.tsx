import React from 'react';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';
import MainPageBody from '@shared/containers/MainPageBody';

const DigitalSupportScorecard = React.lazy(
  () => import('@entities/tech/digitalSupport/DigitalSupportScorecard'),
);
const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

const DigitalPage: React.FC = () => {
  return (
    <MainPageBody title="Digital Support Scorecard">
      <ContainErrorsAndSuspense>
        <DigitalSupportScorecard />
        <EntityDetailsDrawer />
      </ContainErrorsAndSuspense>
    </MainPageBody>
  );
};

export default DigitalPage;
