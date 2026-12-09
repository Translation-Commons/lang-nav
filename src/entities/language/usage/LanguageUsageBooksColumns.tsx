import TableColumn from '@features/table/TableColumn';
import TableValueType from '@features/table/TableValueType';
import { ColorGradient } from '@features/transforms/coloring/ColorTypes';
import { getColorGradientFunction } from '@features/transforms/coloring/getColorGradientFunction';
import Field from '@features/transforms/fields/Field';

import { computeBooksPublishedScores } from '@entities/tech/digitalSupport/DigitalSupportBooksPublished';

import Pie from '@shared/ui/Pie';

import { LanguageData } from '../LanguageTypes';

const LanguageUsageBooksColumns: TableColumn<LanguageData>[] = [
  {
    key: 'Books Score',
    render: (lang: LanguageData) => {
      const { score } = computeBooksPublishedScores(lang.booksEst, lang.pop.overall);
      const color = getColorGradientFunction(ColorGradient.StopLightSunriseOkLab)(score / 100);
      return <Pie fraction={score / 100} size={16} color={color} />;
    },
    exportValue: (lang: LanguageData) =>
      computeBooksPublishedScores(lang.booksEst, lang.pop.overall).score,
    columnGroup: 'Books',
  },
  {
    key: 'Books Published Annually',
    render: (lang: LanguageData) => lang.booksEst,
    valueType: TableValueType.Count,
    columnGroup: 'Books',
    field: Field.BooksPublished,
    isInitiallyVisible: false,
  },
  {
    key: 'Books per million people',
    render: (lang: LanguageData) =>
      lang.booksEst ? (lang.booksEst * 1_000_000) / (lang.pop.overall || 1) : undefined,
    valueType: TableValueType.Decimal,
    columnGroup: 'Books',
    isInitiallyVisible: false,
  },
];

export default LanguageUsageBooksColumns;
