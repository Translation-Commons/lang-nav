import React from 'react';

import LanguageCodeFormatSelector from '@features/transforms/filtering/selectors/LanguageCodeFormatSelector';
import SearchBySelector from '@features/transforms/search/SearchBySelector';

import LocaleSeparatorSelector from './selectors/LocaleSeparatorSelector';
import PageBrightnessSelector from './selectors/PageBrightnessSelector';
import PopulationFocusSelector from './selectors/PopulationFocusSelector';
import ProfileSelector from './selectors/ProfileSelector';
import SelectionOptions from './selectors/SelectionOptions';

const Settings = (): React.ReactNode => {
  return (
    <div className="grid grid-cols-2 gap-2 items-center">
      <PopulationFocusSelector />
      <LanguageCodeFormatSelector />
      <LocaleSeparatorSelector />
      <ProfileSelector />
      <SelectionOptions />
      <SearchBySelector />
      <PageBrightnessSelector />
    </div>
  );
};

export default Settings;
