import React from 'react';

import LanguageCodeFormatSelector from '@features/transforms/filtering/selectors/LanguageCodeFormatSelector';
import SearchBySelector from '@features/transforms/search/SearchBySelector';

import ClearAllPinsButton from './selectors/ClearAllPinsButton';
import LocaleSeparatorSelector from './selectors/LocaleSeparatorSelector';
import PageBrightnessSelector from './selectors/PageBrightnessSelector';
import PopulationFocusSelector from './selectors/PopulationFocusSelector';
import ProfileSelector from './selectors/ProfileSelector';

const Settings = (): React.ReactNode => {
  return (
    <div className="grid grid-cols-2 gap-2 items-center">
      <PopulationFocusSelector />
      <LanguageCodeFormatSelector />
      <LocaleSeparatorSelector />
      <ProfileSelector />
      <ClearAllPinsButton />
      <SearchBySelector />
      <PageBrightnessSelector />
    </div>
  );
};

export default Settings;
