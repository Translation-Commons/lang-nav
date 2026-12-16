import React from 'react';

import DrawerDetailsField from '@widgets/details/ui/DrawerDetailsField';
import DrawerDetailsSection from '@widgets/details/ui/DrawerDetailsSection';

import { EntityCLDRCoverageLevel } from '@entities/ui/CLDRCoverageInfo';
import CLDRWarningNotes from '@entities/ui/CLDRWarningNotes';

import ExternalLink from '@shared/ui/ExternalLink';

import { getLanguageScopeLabel } from '@strings/LanguageScopeStrings';

import LanguageDrawerDigitalSupport from './digitalsupport/LanguageDrawerDigitalSupport';
import LanguageDrawerISORows from './identity/LanguageDrawerISORows';
import LanguageDrawerLinks from './LanguageDrawerLinks';
import LanguageDrawerSummary from './LanguageDrawerSummary';
import type { LanguageData } from './LanguageTypes';

type Props = {
  lang: LanguageData;
};

const LanguageDrawerContents: React.FC<Props> = ({ lang }) => {
  const { ISO } = lang;

  return (
    <div className="flex flex-col gap-3">
      <LanguageDrawerSummary lang={lang} />

      <DrawerDetailsSection title="Technical Details">
        <LanguageDrawerISORows lang={lang} />
        {lang.Glottolog.code && (
          <DrawerDetailsField
            label="Glottocode"
            actions={
              <ExternalLink
                href={`https://glottolog.org/resource/languoid/id/${lang.Glottolog.code}`}
              >
                glottolog.org
              </ExternalLink>
            }
            expandedContent={
              <>
                {lang.Glottolog.scope !== lang.scope && (
                  <div>Classified as a {getLanguageScopeLabel(lang.Glottolog.scope)}</div>
                )}
                {lang.Glottolog.name !== lang.nameDisplay && (
                  <div>Glottolog name: {lang.Glottolog.name}</div>
                )}
              </>
            }
          >
            {lang.Glottolog.code}
          </DrawerDetailsField>
        )}
        {lang.CLDR.code && (
          <DrawerDetailsField label="CLDR">
            {lang.CLDR.code != ISO.code && lang.CLDR.code}
            <CLDRWarningNotes ent={lang} /> <EntityCLDRCoverageLevel ent={lang} />
          </DrawerDetailsField>
        )}
      </DrawerDetailsSection>

      <LanguageDrawerDigitalSupport lang={lang} />

      <LanguageDrawerLinks lang={lang} />
    </div>
  );
};

export default LanguageDrawerContents;
