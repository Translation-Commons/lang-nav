import React from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import HoverableInternalLink from '@features/params/HoverableInternalLink';
import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import { getFilterEntityID } from '@features/transforms/filtering/FilterEntityID';

import type { LocaleData } from '@entities/locale/LocaleTypes';
import { TerritoryScope } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

import CellPopulation from '@shared/containers/CellPopulation';
import { groupBy, sumBy, unique } from '@shared/lib/setUtils';
import { cn } from '@shared/lib/utils';
import CountOfPeople from '@shared/ui/CountOfPeople';

import type { LanguageData } from '../LanguageTypes';

type Props = {
  lang: LanguageData;
  speakingOrWriting: 'speaking' | 'writing';
  compact?: boolean;
};

const LanguagePopulationFromLocales: React.FC<Props> = ({ lang, speakingOrWriting, compact }) => {
  const { languageScopes } = usePageParams();

  if (!lang.pop[speakingOrWriting].fromLocales) return null;

  return (
    <HoverableInternalLink
      hoverContent={
        <LanguagePopulationBreakdownFromLocales lang={lang} speakingOrWriting={speakingOrWriting} />
      }
      className={cn('hoverableText underline underline-dotted')}
      page={LangNavPageName.Explore}
      params={{
        languageFilter: getFilterEntityID(lang),
        view: View.Table,
        entType: EntityType.Locale,
        languageScopes: unique([...languageScopes, ...(lang.scope ? [lang.scope] : [])]),
      }}
    >
      <CountOfPeople count={lang.pop[speakingOrWriting].fromLocales} compact={compact} />
    </HoverableInternalLink>
  );
};

export const LanguagePopulationBreakdownFromLocales: React.FC<Props> = ({
  lang,
  speakingOrWriting,
}) => {
  const filterFunc = (scope?: TerritoryScope) =>
    scope === TerritoryScope.Country || scope === TerritoryScope.Dependency;
  const sortFunc = (a: LocaleData, b: LocaleData) =>
    (b.pop[speakingOrWriting].adjusted || 0) - (a.pop[speakingOrWriting].adjusted || 0);

  const localesFromUniqueTerritories = Object.values(
    groupBy(
      lang.locales.filter((loc) => filterFunc(loc.territory?.scope)).sort(sortFunc),
      (locale) => locale.territoryCode || '',
    ),
  ).map((locales) => locales[0]);

  return (
    <>
      Computed by adding up the {speakingOrWriting} populations from data in countries across the
      world, linearly adjusted to 2025 numbers. Click to see the full table.
      <table>
        <tbody>
          {localesFromUniqueTerritories
            .slice(0, 10) /* limit to first 10 */
            .map((locale) => (
              <tr key={locale.ID}>
                <td>
                  <HoverableEntityName ent={locale} labelSource="territory" />
                </td>
                <CellPopulation population={locale.pop[speakingOrWriting].adjusted} />
              </tr>
            ))}
          {localesFromUniqueTerritories.length > 10 && (
            <tr>
              <td>+{localesFromUniqueTerritories.length - 10} more</td>
              <CellPopulation
                population={sumBy(
                  localesFromUniqueTerritories.slice(10),
                  (locale) => locale.pop[speakingOrWriting].adjusted || 0,
                )}
              />
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
};

export default LanguagePopulationFromLocales;
