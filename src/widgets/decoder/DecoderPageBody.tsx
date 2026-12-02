import LoadingStageDisplay from '@features/data/context/LoadingStageDisplay';

import { DecoderDataProvider } from './DecoderDataContext';
import DecoderExplanation from './DecoderExplanation';
import DecoderInput from './DecoderInput';
import DecoderTable from './DecoderTable';
import DecoderOptions from './options/DecoderOptions';
import { DecoderOptionsProvider } from './options/DecoderOptionsContext';

const DecoderPageBody = () => {
  return (
    <DecoderOptionsProvider>
      <DecoderDataProvider>
        <DecoderExplanation />
        <DecoderOptions />

        <div className="flex flex-row gap-4">
          <DecoderInput />
          <DecoderTable />
        </div>
        <LoadingStageDisplay />
      </DecoderDataProvider>
    </DecoderOptionsProvider>
  );
};

export default DecoderPageBody;
