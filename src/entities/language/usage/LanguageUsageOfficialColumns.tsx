import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import HoverableEnumeration from '@features/layers/hovercard/HoverableEnumeration';
import TableColumn from '@features/table/TableColumn';
import { ColorGradient } from '@features/transforms/coloring/ColorTypes';
import { getColorGradientFunction } from '@features/transforms/coloring/getColorGradientFunction';
import { sortByPopulation } from '@features/transforms/sorting/sort';

import { OfficialStatus } from '@entities/locale/LocaleTypes';

import { uniqueBy } from '@shared/lib/setUtils';
import Pie from '@shared/ui/Pie';

import { LanguageData } from '../LanguageTypes';

import { getBestOfficialStatus } from './getPredictedLanguageUsage';

const LanguageUsageOfficialColumns: TableColumn<LanguageData>[] = [
  {
    key: 'Official Status',
    render: (lang: LanguageData) => {
      const bestOfficial = getBestOfficialStatus(lang);
      const score =
        bestOfficial === OfficialStatus.Official
          ? 3
          : bestOfficial === OfficialStatus.OfficialRegionally
            ? 2
            : bestOfficial === OfficialStatus.Recognized
              ? 1
              : 0;
      const color = getColorGradientFunction(ColorGradient.StopLightSunriseOkLab)(score / 3);
      return <Pie fraction={score / 3} size={16} color={color} />;
    },
    exportValue: (lang: LanguageData) => getBestOfficialStatus(lang),
    columnGroup: 'Official Status',
  },
  {
    key: 'is Official',
    render: (lang: LanguageData) => (
      <HoverableEnumeration
        items={uniqueBy(
          lang.locales
            .filter(
              (l) =>
                l.territoryCode &&
                (l.officialStatus === OfficialStatus.Official ||
                  l.officialStatus === OfficialStatus.DeFactoOfficial),
            )
            .sort(sortByPopulation),
          (l) => l.territoryCode ?? '',
        ).map((l) => (
          <HoverableEntityName key={l.ID} ent={l} labelSource="territory" />
        ))}
      />
    ),
    isInitiallyVisible: false,
    columnGroup: 'Official Status',
  },
  {
    key: 'is Regionally Official',
    label: (
      <>
        Regionally
        <br />
        Official
      </>
    ),
    render: (lang: LanguageData) => (
      <HoverableEnumeration
        items={uniqueBy(
          lang.locales
            .filter(
              (l) => l.territoryCode && l.officialStatus === OfficialStatus.OfficialRegionally,
            )
            .sort(sortByPopulation),
          (l) => l.territoryCode ?? '',
        ).map((l) => (
          <HoverableEntityName key={l.ID} ent={l} labelSource="territory" />
        ))}
      />
    ),
    isInitiallyVisible: false,
    columnGroup: 'Official Status',
  },
  {
    key: 'is Recognized',
    description:
      'Languages that are officially recognized either nationally or regionally. Hover over to see the countries.',
    render: (lang: LanguageData) => (
      <HoverableEnumeration
        items={uniqueBy(
          lang.locales
            .filter(
              (l) =>
                l.territoryCode &&
                (l.officialStatus === OfficialStatus.Recognized ||
                  l.officialStatus === OfficialStatus.RecognizedRegionally),
            )
            .sort(sortByPopulation),
          (l) => l.territoryCode ?? '',
        ).map((l) => (
          <HoverableEntityName key={l.ID} ent={l} labelSource="territory" />
        ))}
      />
    ),
    isInitiallyVisible: false,
    columnGroup: 'Official Status',
  },
];

export default LanguageUsageOfficialColumns;
