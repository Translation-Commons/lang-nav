import React from 'react';

import LinkButton from '@shared/ui/LinkButton';

import { LanguageData } from './LanguageTypes';

/**
 * A series of icon buttons to link to other language-related resources
 */
const LanguageDrawerLinks: React.FC<{ lang: LanguageData }> = ({ lang }) => {
  const {
    Glottolog: { code: glottocode },
    ISO: { code: isoCode },
  } = lang;

  return (
    <div className="flex gap-1">
      {/* Icon buttons linking to other language-related resources go here */}
      {glottocode && (
        <LinkButton
          href={`https://glottolog.org/resource/languoid/id/${glottocode}`}
          title="Glottolog"
        >
          <img src="https://glottolog.org/static/glottolog_logo.png" className="size-4 bg-black" />
        </LinkButton>
      )}
      {isoCode && (
        <LinkButton href={`https://iso639-3.sil.org/code/${isoCode}`} title="ISO catalog in SIL">
          <img
            src="https://iso639-3.sil.org/sites/iso639-3/files/sil-favicon_1.ico"
            className="size-4"
          />
        </LinkButton>
      )}
      {isoCode && (
        <LinkButton href={`https://en.wikipedia.org/wiki/ISO_639:${isoCode}`} title="Wikipedia">
          <img src="https://www.wikipedia.org/static/favicon/wikipedia.ico" className="size-4" />
        </LinkButton>
      )}
    </div>
  );
};

export default LanguageDrawerLinks;
