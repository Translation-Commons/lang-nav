import React, { useMemo } from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import HoverableButton from '@features/layers/hovercard/HoverableButton';
import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import InternalLink from '@features/params/InternalLink';
import InternalLinkButton from '@features/params/InternalLinkButton';
import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';
import { getApplicableFields } from '@features/transforms/fields/FieldApplicability';
import getField from '@features/transforms/fields/getField';
import useFilteredEntities from '@features/transforms/filtering/useFilteredEntities';

import { getEntityTypeLabelPlural } from '@entities/lib/getEntityName';
import { EntityData } from '@entities/types/EntityTypes';

import BackgroundProgressBar from '@shared/ui/BackgroundProgressBar';
import CommaSeparated from '@shared/ui/CommaSeparated';
import DecimalNumber from '@shared/ui/DecimalNumber';

const ReportEntitiesMissingFields: React.FC = () => {
  const { entType } = usePageParams();
  const { filteredEntities } = useFilteredEntities({});

  const fields = getApplicableFields(undefined, entType).filter((f) => f !== Field.None);

  const countTotal = filteredEntities.length;
  const resultsByField = useMemo(
    () =>
      fields.reduce(
        (acc, field) => {
          const knownCount = filteredEntities.filter((ent) => getField(ent, field) != null).length;
          const examples = filteredEntities
            .filter((ent) => getField(ent, field) == null)
            .slice(0, 4);
          acc[field] = { knownCount, missingCount: countTotal - knownCount, examples };
          return acc;
        },
        {} as Record<Field, { knownCount: number; missingCount: number; examples: EntityData[] }>,
      ),
    [fields, filteredEntities, countTotal],
  );

  return (
    <>
      This report shows which fields have the most missing data for the currently filtered{' '}
      {getEntityTypeLabelPlural(entType)}. This can help identify gaps in the data and potential
      areas for improvement.
      <table>
        <thead>
          <tr>
            <th>Field</th>
            <th>Known Count (of {countTotal.toLocaleString()})</th>
            <th>Missing Percent</th>
            <th>Examples Missing</th>
          </tr>
        </thead>
        <tbody>
          {fields
            .sort((a, b) => resultsByField[b].missingCount - resultsByField[a].missingCount)
            .map((field) => (
              <tr key={field}>
                <td>{field}</td>
                <td>
                  <BackgroundProgressBar
                    percentage={(resultsByField[field].knownCount / countTotal) * 100}
                  >
                    {resultsByField[field].knownCount.toLocaleString()}
                  </BackgroundProgressBar>
                </td>

                <td>
                  <BackgroundProgressBar
                    percentage={(resultsByField[field].missingCount / countTotal) * 100}
                  >
                    <DecimalNumber
                      num={(resultsByField[field].missingCount * 100) / countTotal}
                      alignFraction={false}
                    />
                    %
                  </BackgroundProgressBar>
                </td>
                <td>
                  <CommaSeparated>
                    {resultsByField[field].examples.map((example, index) => (
                      <HoverableEntityName key={index} ent={example} labelSource="code" />
                    ))}
                  </CommaSeparated>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      <InternalLinkButton page={LangNavPageName.DataCoverage}>
        Go to full data coverage report
      </InternalLinkButton>
      <InternalLink page={LangNavPageName.DataCoverage}>
        <HoverableButton style={{ margin: '0.5em', width: 'fit-content', cursor: 'pointer' }}>
          Go to full data coverage report
        </HoverableButton>
      </InternalLink>
    </>
  );
};

export default ReportEntitiesMissingFields;
